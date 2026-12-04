#!/bin/zsh
# RankBee walkthrough take (agent-browser). Usage: rankbee_take.sh <out.webm>
# Viewport 1440x944: the prototype's version tabs fill the top 44px, crop them after
# (crop=1440:900:0:44). Real mouse clicks, logged with their time and position (viewport px).
set -e
OUT=$1
U=https://rankbee-prototype.vercel.app
ab(){ agent-browser --session-name rankbee "$@" >/dev/null; }
T0=0
log(){ echo "$(python3 -c "import time;print(round(time.time()-$T0,2))") $*"; }
click(){ ab mouse move $1 $2; sleep 0.35; log "click $1 $2 $3"; ab mouse down; sleep 0.08; ab mouse up; }

ab set viewport 1440 944
for p in "" citations competitors content; do ab open $U/$p; ab wait 1500; done
ab open $U/
ab wait 2000
ab mouse move 900 600
ab record start $OUT
T0=$(python3 -c "import time;print(time.time())")
sleep 2.5
click 40 350 citations
sleep 2.4
click 1184 521 figma-off
sleep 1.6
click 1184 521 figma-on
sleep 1.6
click 40 480 competitors
sleep 2.4
click 382 689 avg-prompt-ranking
sleep 2.2
click 40 545 content
sleep 2.4
click 456 399 cards
sleep 2.4
click 40 155 dashboard
sleep 2.5
ab record stop
log stop
