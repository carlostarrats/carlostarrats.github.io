import os,json,random
from PIL import Image
src='/Users/carlostarrats/Documents/Projects/AA/public/images/full'
dst='/Users/carlostarrats/Documents/Projects/Carlostarrats.github.io/tools/portfolio-assets/aa-page'
old=[p for p,w,h in json.load(open(dst+'/_sizes.json'))]
drop={'Catalog_Total_p6','Catalog_Total_p13','Catalog_Total_p102','Catalog_2011_big_p27','multi_4_back_4','King','Queen'}
old=[p for p in old if p not in drop]
add="""Berlin2 Berlin_Select_p1 Brighton Dublin2_p1 Florence_p1 Friends_Family German_Swim Gay_Beach_Poster2 Giveaway Hoboken_p1 JONNY2 JP7_Jap_Rainy_p1 JP9_p1 Jap_location_p1 Japan_p1 Jonny_Library_2_p1 LA6_5_p1 Munich_Dresden_p1 NC_1_p1 NYF_p1 Nottingham_FF2 Photobooth_57_p1 RSAVC401 Rutgers_poster SC3_Discount_p1 SP101_Promo Shoreditch_p1 Signs_p1 Stugart Suppoeters_Card_p1 Swim WS2_2_p1 Zurich_Location2_p1 b_smith_3 best_in_class_Bristol ga_2_p1 guy j_10_off_p1 jp8_p1 jp92 lace_p1 large_poster_manheim london_flyer_map3 mall_party_p1 mele munich_flyer mx5_p1 outlets_p1 rest_big sidewalk sidewalk2 sidewalk4 text tj_poster xmas_party Massimo AD_Canada 401_Sample2 Berlin3_p1 Dov_Map_p1""".split()
random.Random(7).shuffle(add)
for f in os.listdir(dst):
    if f.endswith('.jpg') and f[:-4] in drop: os.remove(os.path.join(dst,f))
out=[]
for p in old+add:
    o=os.path.join(dst,p+'.jpg')
    if not os.path.exists(o):
        im=Image.open(os.path.join(src,p+'.jpg')).convert('RGB'); im.thumbnail((700,1400)); im.save(o,quality=85)
    im=Image.open(o); out.append([p,im.width,im.height])
json.dump(out,open(dst+'/_sizes.json','w'))
print(len(out))
