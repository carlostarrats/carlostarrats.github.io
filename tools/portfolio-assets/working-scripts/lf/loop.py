import subprocess, sys, time, os
wid, out, dur = sys.argv[1], sys.argv[2], float(sys.argv[3])
t0 = time.time()
while time.time() - t0 < dur:
    t = time.time() - t0
    subprocess.run(['screencapture', '-x', '-o', f'-l{wid}', '-t', 'jpg', os.path.join(out, f'{t:07.3f}.jpg')])
