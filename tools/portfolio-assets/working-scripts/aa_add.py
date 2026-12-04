import os
from PIL import Image,ImageDraw
d='/Users/carlostarrats/Documents/Projects/AA/public/images/thumbs'
add="""Berlin2 Berlin_Select_p1 Brighton Dublin2_p1 Florence_p1 Friends_Family German_Flyer2 German_Swim Gay_Beach_Poster Gay_Beach_Poster2 Giveaway Hoboken_p1 JONNY2 JP7_Jap_Rainy_p1 JP9_p1 Jap_location_p1 Jap_yokohama_11x172 Japan_p1 Jonny_Library_2_p1 LA6_5_p1 Munich_Dresden_p1 NC_1_p1 NYF_p1 Nottingham_FF2 Photobooth_57_p1 RSAVC401 Rutgers_poster SC3_Discount_p1 SP101_Promo Shoreditch_p1 Signs_p1 Stugart Suppoeters_Card_p1 Swim Swin_is_in3 WS2_2_p1 Zurich_Location2_p1 adelaide automat_inside automat_outside b_smith_3 baby best_in_class_Bristol best_in_class_uk ga_2_p1 guy j_10_off_p1 jp8_p1 jp92 kid lace_p1 large_poster_manheim london_flyer_map3 mall_party_p1 mele munich_flyer mx5_p1 olivia outlets_p1 poster_small_stugart rest_big sidewalk sidewalk2 sidewalk4 text tj_poster xmas_party Fashion_week_p1 Flex_Fleece_p1 Massimo AD_Canada 401_Sample2 Berlin3_p1 Business_Card Dov_Map_p1 Paris_Map_A6_2_p1 Coming_soon BERLIN-DUSSELDORF_p1 SD_Location_p1 Model_Spotted Massimo hh_koln""".split()
add=list(dict.fromkeys(add))
ok=[a for a in add if os.path.exists(f'{d}/{a}.jpg')]
print('missing',[a for a in add if a not in ok])
C,W,H=10,170,190
R=(len(ok)+C-1)//C
s=Image.new('RGB',(C*W,R*(H+14)),'white');dr=ImageDraw.Draw(s)
for i,f in enumerate(ok):
    im=Image.open(f'{d}/{f}.jpg');im.thumbnail((W-4,H-4))
    x=(i%C)*W;y=(i//C)*(H+14);s.paste(im,(x+(W-im.width)//2,y+(H-im.height)//2));dr.text((x+3,y+H),f[:26],fill='black')
s.save('/private/tmp/claude-501/s/008283370254/scratchpad/aa/add.jpg',quality=85)
