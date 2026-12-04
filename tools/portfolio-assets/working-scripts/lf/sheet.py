import sys, os
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; ts=[float(x) for x in sys.argv[3:]]
fs=sorted(f for f in os.listdir(d) if f.endswith('.jpg')); tv=[float(f[:-4]) for f in fs]
W,H=544,336; cols=4; rows=(len(ts)+cols-1)//cols
S=Image.new('RGB',(W*cols,(H+20)*rows),'white'); dr=ImageDraw.Draw(S)
for i,t in enumerate(ts):
    j=min(range(len(tv)),key=lambda k:abs(tv[k]-t)); im=Image.open(os.path.join(d,fs[j])).resize((W,H))
    x,y=(i%cols)*W,(i//cols)*(H+20); S.paste(im,(x,y+20)); dr.text((x+4,y+4),fs[j],fill='red')
S.save(out,quality=85)
