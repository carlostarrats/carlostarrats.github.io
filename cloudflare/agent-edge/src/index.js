// Edge worker for tarrats.xyz (Cloudflare, in front of GitHub Pages).
// - Accept: text/markdown gets Markdown (homepage = llms.txt, other pages
//   converted from their <main>), with Vary: Accept.
// - Unknown paths return a real 404: Markdown for agents, 404.html otherwise.

const NOT_FOUND_MD = `# Page not found

Nothing lives at this address on tarrats.xyz, the portfolio of product designer Carlos Tarrats.

- Site index for agents: https://tarrats.xyz/llms.txt
- Full text of every project page: https://tarrats.xyz/llms-full.txt
- Sitemap: https://tarrats.xyz/sitemap.xml
`;

const MD_HEADERS = {
  'content-type': 'text/markdown; charset=utf-8',
  vary: 'Accept',
  'cache-control': 'public, max-age=300',
};

function wantsMarkdown(request) {
  const accept = request.headers.get('accept') || '';
  return /text\/markdown/i.test(accept);
}

function withVary(response) {
  const r = new Response(response.body, response);
  const vary = r.headers.get('vary');
  const tokens = (vary || '').split(',').map((s) => s.trim().toLowerCase());
  if (!tokens.includes('accept')) {
    r.headers.set('vary', vary ? `${vary}, Accept` : 'Accept');
  }
  return r;
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

const BLOCKS = {
  h1: '# ',
  h2: '## ',
  h3: '### ',
  p: '',
  li: '- ',
  dt: '**',
  dd: '',
  figcaption: '_',
};

async function htmlToMarkdown(response, url) {
  const blocks = [];
  const stack = [];
  let title = '';
  let rewriter = new HTMLRewriter().on('title', {
    text(t) { title += t.text; },
  });
  for (const tag of Object.keys(BLOCKS)) {
    rewriter = rewriter.on(`main ${tag}`, {
      element(el) {
        const block = { tag, text: '' };
        blocks.push(block);
        stack.push(block);
        el.onEndTag(() => { stack.pop(); });
      },
      text(t) {
        const top = stack[stack.length - 1];
        if (top && top.tag === tag) top.text += t.text;
      },
    });
  }
  await rewriter.transform(response).arrayBuffer();

  const lines = [];
  const cleanTitle = decodeEntities(title).replace(/\s+/g, ' ').trim();
  for (const b of blocks) {
    const text = decodeEntities(b.text).replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const pre = BLOCKS[b.tag];
    if (b.tag === 'dt') lines.push(`**${text}**`);
    else if (b.tag === 'figcaption') lines.push(`_${text}_`);
    else lines.push(pre + text);
  }
  if (!lines.some((l) => l.startsWith('# ')) && cleanTitle) lines.unshift(`# ${cleanTitle}`);
  lines.push(`Source: ${url.origin}${url.pathname}`);
  return lines.join('\n\n') + '\n';
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return fetch(request);

    const md = wantsMarkdown(request);
    let origin = await fetch(request);
    const type = origin.headers.get('content-type') || '';
    const isRoot = url.pathname === '/' || url.pathname === '/index.html';

    // A zone rule answers unknown paths with the homepage and a 200 (soft-404).
    // Spot it by the homepage's canonical URL on a non-root path.
    let soft404 = false;
    if (!isRoot && origin.ok && type.includes('text/html')) {
      const html = await origin.text();
      soft404 = html.includes('<link rel="canonical" href="https://tarrats.xyz/">');
      origin = new Response(html, origin);
    }

    if (origin.status === 404 || soft404) {
      if (md) return new Response(request.method === 'HEAD' ? null : NOT_FOUND_MD, { status: 404, headers: MD_HEADERS });
      const page = await fetch(new URL('/404.html', url.origin));
      return new Response(page.body, {
        status: 404,
        headers: { 'content-type': 'text/html; charset=utf-8', vary: 'Accept' },
      });
    }

    if (!type.includes('text/html')) return origin;
    if (!md || !origin.ok) return withVary(origin);

    let body;
    if (isRoot) {
      const llms = await fetch(new URL('/llms.txt', url.origin));
      body = await llms.text();
    } else {
      body = await htmlToMarkdown(origin, url);
    }
    return new Response(request.method === 'HEAD' ? null : body, { status: 200, headers: MD_HEADERS });
  },
};
