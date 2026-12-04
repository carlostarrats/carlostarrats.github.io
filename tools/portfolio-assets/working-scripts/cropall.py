import sys,os,glob
sys.path.insert(0,os.path.dirname(__file__))
from PIL import Image
from crop import bbox
out=sys.argv[1]
for p in sys.argv[2:]:
    w,h,b=bbox(p)
    if not b: print('skip',p); continue
    x0,y0,x1,y1=b
    if (x1-x0)<700 or (x1-x0)>800: print('skip-size',p,b); continue
    im=Image.open(p).convert('RGB').crop((x0+4,y0+33,x1-4,y1-4))
    name=os.path.basename(os.path.dirname(p))+'__'+os.path.splitext(os.path.basename(p))[0].replace(' ','-')+'.jpg'
    im.save(os.path.join(out,name),quality=92); print('ok',name,im.size)
