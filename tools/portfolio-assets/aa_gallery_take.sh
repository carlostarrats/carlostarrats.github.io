#!/bin/zsh
# American Apparel gallery take (agent-browser): Carlos's gallery at aa-steel-phi.vercel.app, a 3D
# canvas of posters on three lines. Clicks the view buttons 1, 3, 2 with real mouse events and
# logs each click's time and viewport position. Usage: aa_gallery_take.sh <out.webm>
set -e
OUT=$1
U=https://aa-steel-phi.vercel.app/
ab(){ agent-browser --session-name aa "$@" >/dev/null; }
T0=0
log(){ echo "$(python3 -c "import time;print(round(time.time()-$T0,2))") $*"; }
click(){ ab mouse move $1 $2; sleep 0.3; log "click $1 $2 $3"; ab mouse down; sleep 0.08; ab mouse up; }
ab set viewport 1440 900
ab open $U
ab wait 4000
ab mouse move 1100 700
ab record start $OUT
T0=$(python3 -c "import time;print(time.time())")
sleep 2
click 652 46 view-1
sleep 2.6
click 788 46 view-3
sleep 2.6
log wheel
ab mouse move 720 500
ab mouse wheel 600 0
sleep 2
click 720 46 view-2
sleep 2.6
ab record stop
log stop
