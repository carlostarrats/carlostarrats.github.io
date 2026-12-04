import os,json,random
from PIL import Image
src='/Users/carlostarrats/Documents/Projects/AA/public/images/full'
dst='/Users/carlostarrats/Documents/Projects/Carlostarrats.github.io/tools/portfolio-assets/aa-page'
cur=[p for p,w,h in json.load(open(dst+'/_sizes.json'))]
add="""Mannheim_open Vice_Vienna Rome NJ3_p1 BERLIN-DUSSELDORF_p1 SD_Location_p1 adelaide Bristol_CS 1 3 Before_Roma_MX Bridelesmith_best_in_class Citadel_now_open Echo_aniversary_flyer Exclusive_offer3 FF_Glasgow_flyer Glasgow Glasgow_Halloween_Flyer HangTag LN1 Look_flyer MA3 Pride_Star_Flyer SA_5off Swim_Flyer TJ_FLYER Duesseldorf_moving_flyer fl1_5off here korea_5_stores_no2 mb mx3 sydney teenagers vienna_flyer Baby_Organics dc""".split()
miss=[a for a in add if not os.path.exists(f'{src}/{a}.jpg')]
print('missing',miss)
add=[a for a in add if a not in miss]
head,rest=cur[:12],cur[12:]+add
random.Random(11).shuffle(rest)
out=[]
for p in head+rest:
    o=os.path.join(dst,p+'.jpg')
    if not os.path.exists(o):
        im=Image.open(os.path.join(src,p+'.jpg')).convert('RGB'); im.thumbnail((700,1400)); im.save(o,quality=85)
    im=Image.open(o); out.append([p,im.width,im.height])
json.dump(out,open(dst+'/_sizes.json','w'))
print(len(out))
