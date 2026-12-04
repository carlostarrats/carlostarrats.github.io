#!/bin/zsh
# Surface light-leak take: Overlay on, then 12 Randomizer taps 1.3s apart (the
# Randomizer deals through 12 sources). Some sources read weakly on a dark photo, so
# the reel keeps only the strongest results and cuts between them.
# Start state: camera screen, Overlay and Blur off.
U=D56E5E58-3E4D-4794-A54E-B569A85C1303
OUT=${1:-leak.mp4}
LOG=${OUT:r}.log
: > $LOG
t0=0
mark() { echo "$(python3 -c "import time;print(round(time.time()-$t0,2))") $*" >> $LOG; }
tap() { mark "tap $1 $2 $3"; axe tap -x $1 -y $2 --udid $U >/dev/null 2>&1; }
xcrun simctl io $U recordVideo --codec h264 --force $OUT &
REC=$!
sleep 1.5
t0=$(python3 -c "import time;print(time.time())")
sleep 1.0
tap 68 730 overlay-on; sleep 1.6
for i in {1..12}; do tap 84 638 randomize-$i; sleep 1.3; done
tap 68 730 overlay-off; sleep 1.0
mark end
kill -INT $REC; wait $REC
