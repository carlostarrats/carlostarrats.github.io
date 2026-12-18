#!/bin/bash
# Render one homepage reel at 2x and make its two web files.
#   tools/portfolio-assets/reel_hd.sh <composition> <images-dir> <file-name>
#   e.g. reel_hd.sh loca loca loca  ->  images/loca/loca-home-hd.av1.mp4 + loca-home-hd.mp4
# Photo-heavy reels: AV1_CRF=52 H264_CRF=35 (same sharpness, about 30% smaller).
# The 2x master (2752 wide) stays local in tools/portfolio-assets/masters/.
# Encode settings and why: docs/portfolio-asset-pipeline.md, "Sharp reels".
set -euo pipefail
comp=$1; dir=$2; name=$3
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
master="$here/masters/$comp-2x.mp4"
out="$root/images/$dir/$name-home-hd"
mkdir -p "$here/masters"
(cd "$here/remotion" && npx remotion render src/index.ts "$comp" "$master" --scale=2 --crf=10 --log=error)
vf="scale=2192:-2:flags=lanczos,format=yuv420p"
ffmpeg -v error -y -i "$master" -vf "$vf" -c:v libsvtav1 -preset 4 -crf "${AV1_CRF:-44}" -g 240 -movflags +faststart -an "$out.av1.mp4"
ffmpeg -v error -y -i "$master" -vf "$vf" -c:v libx264 -preset veryslow -tune animation -crf "${H264_CRF:-30}" -movflags +faststart -an "$out.mp4"
ls -l "$out.av1.mp4" "$out.mp4" | awk '{print $5, $9}'
