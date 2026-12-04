import os,json
from PIL import Image
src='/Users/carlostarrats/Documents/Projects/AA/public/images/full'
dst='/Users/carlostarrats/Documents/Projects/Carlostarrats.github.io/tools/portfolio-assets/aa-page'
picks="""Bay_breakers_2436 Catalog_Total_p1 Amsterdam Now_Open Dusseldorf_moving Join_us3 King Rotterdam_poster Look_tabloid Catalog_Total_p6 AIX Before_Roma_poster Glasgow_Halloween Paris_Map_A6_2_p1 Photobooth_poster UK5_U_Poster valentines_day Catalog_Total_p13 Hoboken2_2_p1 Jap_yokohama Guerilla_Poster_AM2 Now_Open_2 GiftCard_Front Berlin_small Dusseldorf Poster_Work Manheim1_p1 Catalog_Total_p102 Swin_is_in_2.1 LA6_p1 mx3_poster_blue FF_liverpool_poster Queen Anniv_flyer hh_koln germany_hiring_now Westside_map2_p1 Rottendam_regulaer MZ1_p1 Work_For_us_46_p1 multi_4 orlando2 2456H_Stuffer German_Flyer Catalog_2011_big_p27 Aus multi_4_back_4 france_hiring_now""".split()
out=[]
for p in picks:
    f=os.path.join(src,p+'.jpg')
    if not os.path.exists(f): print('MISSING',p); continue
    im=Image.open(f).convert('RGB'); im.thumbnail((700,1400)); im.save(os.path.join(dst,p+'.jpg'),quality=85)
    out.append([p,im.width,im.height])
json.dump(out,open(os.path.join(dst,'_sizes.json'),'w'))
print(len(out))
