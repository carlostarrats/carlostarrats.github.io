# Preload the Branding section's fonts on this page only (see EXTRA_SECTIONS).
_tasa = '<link rel="preload" href="../fonts/TASAOrbiter-Medium.ttf" as="font" type="font/ttf" crossorigin>'
assert _tasa in page, 'adaptiveshop.after.py: font preload anchor not found'
page = page.replace(_tasa, _tasa + '\n'
    '  <link rel="preload" href="../fonts/DepartureMono-Regular.woff2" as="font" type="font/woff2" crossorigin>\n'
    '  <link rel="preload" href="../fonts/GeistMono-Variable.woff2" as="font" type="font/woff2" crossorigin>', 1)
