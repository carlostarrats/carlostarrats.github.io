import os,re
from PIL import Image,ImageDraw
d='/Users/carlostarrats/Documents/Projects/AA/public/images/thumbs'
out='/private/tmp/claude-501/s/008283370254/scratchpad/aa'
for pre in ['Catalog_2011_big','Catalog_Total']:
    fs=sorted([f for f in os.listdir(d) if f.startswith(pre+'_p')],key=lambda f:int(re.search(r'_p(\d+)',f).group(1)))
    C,W,H=12,130,130
    R=(len(fs)+C-1)//C
    s=Image.new('RGB',(C*W,R*(H+14)),'white');dr=ImageDraw.Draw(s)
    for i,f in enumerate(fs):
        im=Image.open(os.path.join(d,f));im.thumbnail((W-4,H-4))
        x=(i%C)*W;y=(i//C)*(H+14);s.paste(im,(x+(W-im.width)//2,y+(H-im.height)//2))
        dr.text((x+3,y+H),re.search(r'_p\d+',f).group(0),fill='black')
    s.save(f'{out}/{pre}.jpg',quality=80)
