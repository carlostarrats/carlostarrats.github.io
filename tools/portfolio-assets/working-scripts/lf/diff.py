import sys, os, numpy as np
from PIL import Image
d=sys.argv[1]; fs=sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
prev=None
for f in fs:
    try: a=np.asarray(Image.open(os.path.join(d,f)).convert('L').resize((340,210)),dtype=float)
    except Exception: continue
    if prev is not None:
        m=np.abs(a-prev).mean()
        if m>float(sys.argv[2]): print(f, round(m,2))
    prev=a
