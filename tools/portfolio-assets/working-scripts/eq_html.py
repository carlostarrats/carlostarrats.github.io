import os
D='/Users/carlostarrats/Documents/Projects/Carlostarrats.github.io/tools/portfolio-assets/eloquii-page/'
SH='box-shadow:#00000014 0px 0px 0px 1px, #00000047 0px 30px 60px -24px'
def img(n,w,h,r=4): return f'<img src="paper-asset://{D}{n}" style="width:{w}px;height:{h}px;border-radius:{r}px;{SH};flex-shrink:0;object-fit:cover" />'
def row(items,gap=20): return f'<div style="display:flex;gap:{gap}px;justify-content:center;align-items:flex-start;width:100%">'+''.join(items)+'</div>'
def panel(rows,name,pad='56px 40px',gap=20): return f'<div layer-name="{name}" style="display:flex;flex-direction:column;gap:{gap}px;align-items:center;background-color:#F0F0F0;border-radius:6px;padding:{pad};width:100%">'+''.join(rows)+'</div>'
def section(title,panels,name): return f'<div layer-name="{name}" style="display:flex;flex-direction:column;gap:40px;width:100%;padding-bottom:96px"><div style="font-family:\'TASA Orbiter\';font-size:25px;letter-spacing:-0.05em;line-height:30px;color:#151515">{title}</div>'+''.join(panels)+'</div>'
S={}
S['lead']=f'<div layer-name="Lead image" style="display:flex;justify-content:center;align-items:center;background-color:#F0F0F0;border-radius:6px;padding:70px 68px;width:100%;margin:0">{img("home.jpg",896,560)}</div>'
co=['checkout-3.jpg','checkout-4.jpg','checkout-6.jpg','checkout-7.jpg','checkout-8.jpg','checkout-9.jpg','checkout-10.jpg','checkout-11.jpg','order.jpg']
S['p1']=section('Shopping, start to finish',[panel([img('nav.jpg',896,560)],'Panel – navigation'),panel([row([img(c,290,266) for c in co[i:i+3]]) for i in (0,3,6)],'Panel – checkout',pad='48px 40px')],'Part – shopping')
S['p2']=section('A homepage that changes every week',[panel([row([img(f'layout-{x}.jpg',280,451) for x in 'abc'])],'Panel – layouts'),panel([row([img(f'promo-{x}.jpg',290,240) for x in 'abc'])],'Panel – promos',pad='48px 40px')],'Part – homepage')
sv=['acct','history','trackres','help','loveit','store','styling','rewards']
S['p3']=section('Account, service and stores',[panel([row([img(f'svc-{s}.jpg',212,265) for s in sv[i:i+4]]) for i in (0,4)],'Panel – service',pad='48px 40px')],'Part – service')
S['p4']=section('The iOS app',[panel([row([img('ios-signin.jpg',259,560,12),img('ios-new.jpg',259,561,12),img('mobile-web.jpg',259,560,12)],40)],'Panel – iOS')],'Part – iOS')
S['p5']=section('Email',[panel([row([img(f'email-{x}.jpg',252,560) for x in 'abc'],40)],'Panel – email')],'Part – email')
S['p6']=section('Advertising and social',[panel([row([img('ad-2.jpg',446,233),img('ad-3.jpg',446,233)]),row([img('ad-5.jpg',446,233),img('ad-6.jpg',446,233)])],'Panel – ads',pad='48px 40px'),panel([row([img('social-a.jpg',259,463,12),img('social-b.jpg',259,461,12)],40)],'Panel – social')],'Part – advertising')
cs=['02','07','09','10','11','14']
S['p7']=section('Catalogs',[panel([row([img(f'catalog-mock-{n}.jpg',446,335,0).replace(SH,'box-shadow:none') for n in p]) for p in (('3','5'),('10','13'))],'Panel – catalog mockups',pad='40px 40px',gap=0),panel([row([img('catalog-00.jpg',221,290),img('catalog-01.jpg',442,290),img('catalog-16.jpg',221,290)])]+[row([img(f'catalog-{a}.jpg',446,292),img(f'catalog-{b}.jpg',446,292)]) for a,b in zip(cs[::2],cs[1::2])],'Panel – September 2017 catalog',pad='48px 40px',gap=24)],'Part – catalogs')
import sys
print(S[sys.argv[1]])
