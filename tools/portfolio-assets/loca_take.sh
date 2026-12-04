#!/bin/zsh
# LoCA shopping-flow take (agent-browser) on the local app (run.py --fakepay --port 8771).
# Home scroll -> Artists -> Maya Okonkwo -> Rainier Reflection -> Add to cart. Real mouse clicks,
# each logged with its time and viewport position. Usage: loca_take.sh <out.webm> [port]
set -e
OUT=$1
U=http://127.0.0.1:${2:-8771}
ab(){ agent-browser --session-name loca "$@" >/dev/null; }
T0=0
log(){ echo "$(python3 -c "import time;print(round(time.time()-$T0,2))") $*"; }
# centre of the first visible element matching a CSS selector (and optional text)
pos(){ agent-browser --session-name loca eval "(()=>{const e=[...document.querySelectorAll('$1')].find(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>=0&&r.bottom<=900&&(!'$2'||e.innerText.trim().startsWith('$2'))});const r=e.getBoundingClientRect();return Math.round(r.x+r.width/2)+' '+Math.round(r.y+r.height/2)})()" | tr -d '"'; }
click(){ local p=($(pos "$1" "$2")); ab mouse move $p[1] $p[2]; sleep 0.35; log "click $p[1] $p[2] $3"; ab mouse down; sleep 0.08; ab mouse up; }

ab set viewport 1440 900
for p in "" artists artists/maya-okonkwo artworks/maya-okonkwo--38; do ab open $U/$p; ab wait 1500; done
ab open $U/
ab wait 1500
ab mouse move 1000 600
ab record start $OUT
T0=$(python3 -c "import time;print(time.time())")
sleep 1.2
log scroll
ab eval "(()=>{let y=0;const id=setInterval(()=>{y+=7;window.scrollTo(0,y);if(y>1100)clearInterval(id)},16)})()"
sleep 3.2
ab eval "window.scrollTo({top:0,behavior:'smooth'})"
sleep 1.2
click 'nav a, header a' 'Artists' artists
sleep 2.2
log scroll2
ab eval "(()=>{let y=0;const id=setInterval(()=>{y+=14;window.scrollTo(0,y);if(y>1300)clearInterval(id)},16)})()"
sleep 2.2
click 'a[href="/artists/maya-okonkwo"]' '' maya
sleep 2.2
click 'a[href="/artworks/maya-okonkwo--38"]' '' rainier
sleep 2.4
click 'button' 'Add to cart' add-to-cart
sleep 6
ab record stop
log stop
