import sys,os
from PIL import Image,ImageDraw
d=sys.argv[1]; fs=sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
W=260;H=420;cols=9
rows=(len(fs)+cols-1)//cols
sheet=Image.new('RGB',(cols*W,rows*(H+30)),'white');dr=ImageDraw.Draw(sheet)
for i,f in enumerate(fs):
    im=Image.open(os.path.join(d,f)).convert('RGB'); r=W/im.width
    im=im.resize((W-10,int(im.height*(W-10)/im.width)))
    im=im.crop((0,0,W-10,min(H,im.height)))
    x=(i%cols)*W;y=(i//cols)*(H+30)
    sheet.paste(im,(x+5,y)); dr.text((x+5,y+H+5),f"{i} "+f.replace('( 992px ) ','')[:34],fill='black')
sheet.save(sys.argv[2],quality=80)
for i,f in enumerate(fs):
    im=Image.open(os.path.join(d,f)); print(i,f,im.size)
