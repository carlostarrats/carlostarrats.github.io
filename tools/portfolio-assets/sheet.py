import sys,glob,os
from PIL import Image,ImageDraw
out=sys.argv[1]; files=sys.argv[2:]
W=300;H=200;cols=6;rows=(len(files)+cols-1)//cols
sheet=Image.new('RGB',(cols*W,rows*(H+18)),'white');d=ImageDraw.Draw(sheet)
for i,f in enumerate(files):
    try:
        im=Image.open(f).convert('RGB');im.thumbnail((W-6,H-6))
    except Exception as e: continue
    x=(i%cols)*W;y=(i//cols)*(H+18)
    sheet.paste(im,(x+3,y+3));d.text((x+3,y+H),os.path.basename(f),fill='black')
sheet.save(out,quality=80)
