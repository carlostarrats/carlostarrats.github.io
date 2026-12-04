#!/bin/zsh
# Surface Camera editor take (grain + warmth) for the homepage reel's last beat.
# Assumes: Portfolio 17 Pro sim, Surface on the photo detail screen of an IMPORTED
# photo (Darkroom > Import photo; imports open with the first film, Selenium, so the
# photo is black and white and Warmth tints it). Cancel in the editor discards edits,
# so the take can be re-run. Writes the video and a log of action times.
U=D56E5E58-3E4D-4794-A54E-B569A85C1303
OUT=${1:-editor.mp4}
LOG=${OUT:r}.log
: > $LOG
t0=0
mark() { echo "$(python3 -c "import time;print(round(time.time()-$t0,2))") $*" >> $LOG; }
tap() { mark "tap $1 $2 $3"; axe tap -x $1 -y $2 --udid $U >/dev/null 2>&1; }
drag() { mark "drag $1 $2 $3 $4 $5"; axe swipe --start-x $1 --start-y $2 --end-x $3 --end-y $4 --duration ${6:-0.9} --udid $U >/dev/null 2>&1; }

xcrun simctl io $U recordVideo --codec h264 --force $OUT &
REC=$!
sleep 1.5
t0=$(python3 -c "import time;print(time.time())")
sleep 0.8
tap 109 801 adjust;                     sleep 1.4
# each tapped tool centers itself (x 201), 60pt apart: Exposure Contrast Blacks Whites
# Saturation Warmth Tint Grain Halation Vignette ...
tap 381 698 whites;                      sleep 0.5
tap 321 698 warmth-pass;                 sleep 0.5
tap 321 698 grain;                       sleep 0.9
drag 120 790 300 790 grain-amount 1.0;   sleep 1.0
tap 81 698 warmth;                       sleep 0.9
drag 120 790 280 790 warmth-amount 1.0;  sleep 2.0
mark end
kill -INT $REC; wait $REC
echo "saved $OUT and $LOG"
