// Markdown for agents (Cloudflare Pages middleware, same pattern as the
// Lineform, Surface Camera and AdaptiveShop sites).
// A request that asks for text/markdown gets:
//   - the homepage as llms.txt,
//   - any other page converted from its <main>,
//   - a missing page as 404.md with a real 404 status.
// Everyone else gets the static site unchanged, with Vary: Accept on HTML.

function wantsMarkdown(request) {
  const accept = request.headers.get('Accept') || '';
  return /text\/(x-)?markdown/i.test(accept);
}

function markdownResponse(request, body, status) {
  return new Response(request.method === 'HEAD' ? null : body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

async function asset(env, request, path) {
  const response = await env.ASSETS.fetch(new Request(new URL(path, request.url), { headers: { Accept: '*/*' } }));
  return response.ok ? response.text() : null;
}

function withVary(response) {
  const type = response.headers.get('Content-Type') || '';
  if (!type.includes('text/html')) return response;
  const copy = new Response(response.body, response);
  copy.headers.append('Vary', 'Accept');
  return copy;
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

const BLOCKS = { h1: '# ', h2: '## ', h3: '### ', p: '', li: '- ', dt: '', dd: '', figcaption: '' };

async function htmlToMarkdown(response, url) {
  const blocks = [];
  const stack = [];
  let title = '';
  let rewriter = new HTMLRewriter().on('title', { text(t) { title += t.text; } });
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
  for (const b of blocks) {
    const text = decodeEntities(b.text).replace(/\s+/g, ' ').trim();
    if (!text) continue;
    if (b.tag === 'dt') lines.push(`**${text}**`);
    else if (b.tag === 'figcaption') lines.push(`_${text}_`);
    else lines.push(BLOCKS[b.tag] + text);
  }
  const cleanTitle = decodeEntities(title).replace(/\s+/g, ' ').trim();
  if (!lines.some((l) => l.startsWith('# ')) && cleanTitle) lines.unshift(`# ${cleanTitle}`);
  lines.push(`Source: https://tarrats.xyz${url.pathname}`);
  return lines.join('\n\n') + '\n';
}

export async function onRequest({ request, env, next }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  if (!wantsMarkdown(request)) return withVary(await next());

  const url = new URL(request.url);
  if (url.pathname === '/' || url.pathname === '/index' || url.pathname === '/index.html') {
    const body = await asset(env, request, '/llms.txt');
    if (body) return markdownResponse(request, body, 200);
  }

  const response = await next();
  if (response.status === 404) {
    const body = (await asset(env, request, '/404.md')) || '# Page not found\n\nSee https://tarrats.xyz/llms.txt\n';
    return markdownResponse(request, body, 404);
  }
  const type = response.headers.get('Content-Type') || '';
  if (response.ok && type.includes('text/html')) {
    return markdownResponse(request, await htmlToMarkdown(response, url), 200);
  }
  return withVary(response);
}
