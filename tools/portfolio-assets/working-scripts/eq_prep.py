import os,json
from PIL import Image
A=os.path.expanduser('~/Desktop/ELOQUII-1/'); B=os.path.expanduser('~/Desktop/ELOQUII/')
R='/Users/carlostarrats/Documents/Projects/Carlostarrats.github.io/'
O=R+'tools/portfolio-assets/eloquii-page/'
P='/private/tmp/claude-501/s/008283370254/scratchpad/eq/pdf/'
sizes={}
def top(src,name,aspect,w=1200,xbox=None):
    im=Image.open(src).convert('RGB')
    if xbox: im=im.crop(xbox)
    if aspect and int(im.width/aspect)<im.height:
        h=int(im.width/aspect); im=im.crop((0,0,im.width,h))
    if im.width>w: im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+name,quality=86); sizes[name]=im.size
top(A+'desktop.png','home.jpg',1.6,1600)
top(A+'rollover.png','nav.jpg',1.6,1600)
top(A+'8.png','category.jpg',0.75,900)
top(A+'12.png','product.jpg',0.75,900)
top(A+'18.png','bag.jpg',0.75,900)
top(A+'Screenshot_2020-02-07 Sites-eloquii-Site(3).png','order.jpg',1.6/1.0*0+1.2,1000)
top(A+'Screenshot_2020-02-07 Customer Service Eloquii.png','track.jpg',1.2,1000)
for i in (2,3,4,6,7,8,9,10,11):
    top(R+f'images/eloquii-checkout-draft/checkout-{i}.jpg',f'checkout-{i}.jpg',None,1200,(282,108,918,692))
top(A+'( 992px ) - Layout 2 Copy 4.jpg','layout-a.jpg',0.62,900)
top(A+'1( 992px ) - Layout 2 Copy 3.jpg','layout-b.jpg',0.62,900)
top(B+'1( 992px ) - Layout 5.jpg','layout-c.jpg',0.62,900)
for n,s in (('1 3','promo-a'),('1 3b','promo-b'),('1 3c','promo-c')):
    top(A+f'Promos/{n}.png',s+'.jpg',None,1000)
for n,s in (('Acct InfoA','acct'),('Acct Info - Order HistoryA','history'),('Orders - Track an Order - ResultsA','trackres'),('HelpA','help'),('Sign InA','signin'),('Acct Info - Love it LIstA','loveit'),('Stores - Locations - StoreA','store'),('Stores - Locations - PSP BookingA','styling')):
    top(B+f'( 992px ) {n}.jpg','svc-'+s+'.jpg',0.8,700)
top(B+'L( 992px ) Help Copy.jpg','svc-rewards.jpg',0.8,700)
top(A+'690x0w.jpg','ios-signin.jpg',None,700)
top(A+'900x0w-1.jpg','ios-new.jpg',None,700)
top(A+'Plus_Size_Clothing,_Dresses,_Skirts,_Suits,_Tops,_Jeans_and_Pants_for_Women_Trendy_Plus_Size_Apparel_ELOQUII_-_2018-08-12_19.30.58.png','mobile-web.jpg',670/1450,670)
top(A+'10_8_AM_PANT-SKIRT-OFFER_A.jpg','email-a.jpg',0.45,640)
top(A+'9_16_AM_COATS.jpg','email-b.jpg',0.45,640)
top(A+'email.jpg','email-c.jpg',0.45,640)
for n in (2,3,5,6): top(A+f'FB_{n}.jpg',f'ad-{n}.jpg',None,1200)
for n in (3,5,10,13): top(A+f'EQ_1 {n}.jpg',f'catalog-mock-{n}.jpg',None,1400)
for n in (0,1,2,7,9,10,11,14,15,16): top(P+f'pg-{n:02d}.jpg',f'catalog-{n:02d}.jpg',None,1400)
top(A+'ELOQUII_Page_6.jpg','social.jpg',None,1600)
json.dump(sizes,open(O+'_sizes.json','w'),indent=0)
for k,v in sizes.items(): print(k,v)
