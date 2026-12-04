#!/bin/zsh
# Surface Camera "creative controls" take for the homepage reel.
# Assumes: Portfolio 17 Pro sim, Surface launched with
#   -qaSkipAccessLock -simulatorReportsProCapabilities -simulatorSceneImage img_3804.jpg
# trial.activated = NO (hides the "N of 5 shots" pill), film = Chroma 100,
# Overlay and Blur both off. Never press the shutter (it opens the paywall).
# Writes the video and a log of action times (seconds from record start).
U=D56E5E58-3E4D-4794-A54E-B569A85C1303
OUT=${1:-take.mp4}
LOG=${OUT:r}.log
: > $LOG
t0=0
mark() { echo "$(python3 -c "import time;print(round(time.time()-$t0,2))") $*" >> $LOG; }
tap() { mark "tap $1 $2 $3"; axe tap -x $1 -y $2 --udid $U >/dev/null 2>&1; }
drag() { mark "drag $1 $2 $3 $4 $5"; axe swipe --start-x $1 --start-y $2 --end-x $3 --end-y $4 --duration ${6:-0.8} --udid $U >/dev/null 2>&1; }

xcrun simctl io $U recordVideo --codec h264 --force $OUT &
REC=$!
sleep 1.5
t0=$(python3 -c "import time;print(time.time())")
sleep 1.2
tap 68 730 overlay-on;         sleep 1.6
tap 84 638 randomize;          sleep 1.2
tap 84 638 randomize;          sleep 1.2
tap 84 638 randomize;          sleep 1.2
tap 84 638 randomize;          sleep 1.4
drag 300 640 200 640 leak-strength 0.9; sleep 1.0
tap 68 730 overlay-off;        sleep 0.9
tap 164 730 blur-on;           sleep 1.4
drag 200 442 200 520 band-bottom 0.9; sleep 0.6
drag 200 206 200 300 band-top 0.9;    sleep 0.8
drag 260 640 340 640 blur-strength 0.9; sleep 1.0
tap 39 298 mode-tilt;          sleep 1.6
tap 39 351 mode-radial;        sleep 1.6
tap 39 403 mode-plane;         sleep 2.0
tap 39 248 mode-band;          sleep 1.0
tap 68 730 overlay-on;         sleep 1.2
tap 84 638 randomize;          sleep 2.0
mark end
kill -INT $REC; wait $REC
echo "saved $OUT and $LOG"
