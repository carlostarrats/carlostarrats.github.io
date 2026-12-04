import os,re,sys
from PIL import Image,ImageDraw
d='/Users/carlostarrats/Documents/Projects/AA/public/images/thumbs'
out='/private/tmp/claude-501/s/008283370254/scratchpad/aa'
fs=sorted(os.listdir(d))
seen={};picks=[]
for f in fs:
    k=re.sub(r'(_p\d+)?\.jpg$','',f)
    if k in seen: continue
    seen[k]=1; picks.append(f)
C,R,W,H=8,6,200,200
for s in range(0,len(picks),C*R):
    sheet=Image.new('RGB',(C*W,R*(H+16)),'white');dr=ImageDraw.Draw(sheet)
    for i,f in enumerate(picks[s:s+C*R]):
        im=Image.open(os.path.join(d,f));im.thumbnail((W-6,H-6))
        x=(i%C)*W;y=(i//C)*(H+16)
        sheet.paste(im,(x+(W-im.width)//2,y+(H-im.height)//2))
        dr.text((x+3,y+H+2),f[:30],fill='black')
    sheet.save(f'{out}/sheet{s//48}.jpg',quality=80)
print(len(picks))
