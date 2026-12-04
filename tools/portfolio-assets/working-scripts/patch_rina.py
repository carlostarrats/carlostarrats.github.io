import json, re, sys
src, prod, meta = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src).read()
p = json.load(open(prod)); m = {x['h']: x for x in json.load(open(meta))}
s = s.replace("Ruby ‘RubyanaDraws’ Boualayan", "Rina Patel")
s = s.replace("'bio': 'Seattle-based painter exploring the interplay of light and urban texture.'",
              "'bio': 'I paint colorful and bright joyful paintings.'")
start = s.index("ARTIST_OWN_ARTWORKS")
lst = s.index("'artist@loca.test': [", start) + len("'artist@loca.test': [")
end = s.index("\n    ],", lst)
rows = []
for i, x in enumerate(p, 1):
    mt = m[x['h']]
    medium = (mt['medium'] or '').split('No Frame')[-1].strip() or 'Acrylic on canvas'
    medium = medium[0].upper() + medium[1:]
    dims = mt['dim'] or ''
    desc = (x['b'] or '').strip() or medium + '.'
    img = x['img'] + '&width=900'
    rows.append("        {'id': %d, 'title': %r, 'description': %r, 'medium': %r, 'dimensions': %r, 'artwork_type': 'original', 'price': %s, 'image_url': %r, 'on_display': False, 'venue_name': '', 'featured_on_card': %s, 'status': 'approved'},"
                % (i, x['t'].replace('  ', ' ').strip(), desc, medium, dims, float(x['p']), img, 'True' if i == 1 else 'False'))
s = s[:lst] + "\n" + "\n".join(rows) + s[end:]
open(src, 'w').write(s)
print('ok', len(rows))
