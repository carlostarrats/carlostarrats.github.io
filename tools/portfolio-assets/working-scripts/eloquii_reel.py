"""Eloquii homepage reel: long pages and emails scrolling in columns on gray.

Usage: python3 eloquii_reel.py <src_dir> <out.mp4>
Pipes raw RGB frames to ffmpeg.
"""
import subprocess, sys
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1], sys.argv[2]
W, H, FPS = 1200, 750, 24
BG = (0xE3, 0xE3, 0xE3)
R = 8  # corner radius at 1200 wide (about 6px when shown at ~900)

def load(name, width):
    im = Image.open(f"{SRC}/{name}").convert("RGB")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width - 1, im.height - 1], R, fill=255)
    return im, mask

def ease(t):
    return 4 * t * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2

TOP = 56  # page top at scene start
MAXT = 560  # cap scroll per scene: fast scrolls of dense pages compress badly
# scene: (seconds, columns). column: (file, x, width, delay fraction, travel fraction)
COL3 = [50, 430, 810]
SCENES = [
    (5.5, [("home.png", COL3[0], 340, 0.00, 1.0),
           ("draper.jpg", COL3[1], 340, 0.08, 1.0),
           ("jasonwu.jpg", COL3[2], 340, 0.16, 1.0)]),
    (5.0, [("email80.jpg", COL3[0], 340, 0.00, 1.0),
           ("emailcoat.jpg", COL3[1], 340, 0.08, 1.0),
           ("email19.jpg", COL3[2], 340, 0.16, 1.0)]),
    (5.0, [("premier.jpg", 50, 530, 0.00, 1.0),
           ("cart.png", 620, 530, 0.10, 1.0)]),
]

ff = subprocess.Popen([
    "ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
    "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)

for dur, cols in SCENES:
    loaded = [(load(f, w), x, d, tr) for f, x, w, d, tr in cols]
    n = round(dur * FPS)
    for i in range(n):
        t = i / (n - 1)
        frame = Image.new("RGB", (W, H), BG)
        for (im, mask), x, d, tr in loaded:
            # leave the last 56px of the page above the bottom edge
            travel = min(MAXT, max(0, im.height - (H - 2 * TOP)) * tr)
            p = ease(min(1, max(0, (t - d) / (1 - d - 0.04))))
            y = round(TOP - travel * p)
            frame.paste(im, (x, y), mask)
        ff.stdin.write(frame.tobytes())
ff.stdin.close()
ff.wait()
