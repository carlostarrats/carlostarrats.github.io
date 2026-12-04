#!/bin/zsh
# Surface Camera opener + slow-shutter take. Camera screen, Chroma 100, Overlay and
# Blur off, slow shutter off. Taps the viewfinder (focus/exposure), then arms Slow
# Shutter. The long-exposure result itself is drawn in Remotion: the Simulator's
# scene is a still image and the shutter opens the paywall, so it cannot be filmed.
U=D56E5E58-3E4D-4794-A54E-B569A85C1303
OUT=${1:-slow.mp4}
LOG=${OUT:r}.log
: > $LOG
t0=0
mark() { echo "$(python3 -c "import time;print(round(time.time()-$t0,2))") $*" >> $LOG; }
tap() { mark "tap $1 $2 $3"; axe tap -x $1 -y $2 --udid $U >/dev/null 2>&1; }

xcrun simctl io $U recordVideo --codec h264 --force $OUT &
REC=$!
sleep 1.5
t0=$(python3 -c "import time;print(time.time())")
sleep 1.5
tap 250 330 focus;            sleep 2.0
tap 230 811 slow-shutter-on;  sleep 3.0
mark end
kill -INT $REC; wait $REC
