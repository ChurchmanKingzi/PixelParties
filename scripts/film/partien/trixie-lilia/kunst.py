# Gemalte Bilder der Folge (Pudding, Plakatwand, Plakat groß): Licht je Material auf einer Palettenrampe, Übergänge im Bayer-Raster. Neu malen: python3 scripts/film/partien/trixie-lilia/kunst.py
import json, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HIER=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(HIER,'../../../../')
PAL=np.array([[int(f['hex'][i:i+2],16) for i in(1,3,5)] for f in json.load(open(R+'data/palette.json',encoding='utf-8'))['farben']],float)
BAY=np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]])/64+1/128
def rampe(hexe): return np.array([[int(h[i:i+2],16) for i in(1,3,5)] for h in hexe],float)
def dither(wert, r):   # wert 0..1 (HxW) auf die Rampe r (dunkel → hell), Bayer-Übergänge
    H,W=wert.shape; b=np.tile(BAY,(H//8+1,W//8+1))[:H,:W]; v=np.clip(wert,0,1)*(len(r)-1); i=np.floor(v).astype(int); f=v-i; i=np.minimum(i+(f>b*.98+.01),len(r)-1); return r[i]
def pudding():
    W,H=112,96; X,Y=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5-10); H_=H; aus=np.zeros((H,W,4)); cx=W/2
    def setz(m,f): aus[m,:3]=f[m] if f.ndim==3 else f; aus[m,3]=255
    # Teller
    t=((X-cx)/54)**2+((Y-72)/9.5)**2; unter=((X-cx)/52)**2+((Y-75)/9)**2; m=unter<=1; setz(m,dither(.35-.3*(X-cx)/54,rampe(['#59606e','#808898','#a5b0c0','#d2d2db'])))
    m=t<=1; setz(m,dither(.75-.35*(X-cx)/54+.25*((Y-72)/9.5<-.2),rampe(['#808898','#a5b0c0','#d2d2db','#e6e6e6','#ffffff']))); m=(t<=.80); setz(m,dither(.55-.3*(X-cx)/54,rampe(['#808898','#a5b0c0','#d2d2db','#e6e6e6'])))
    s=((X-cx-5)/43)**2+((Y-71.5)/7)**2; m=s<=1; setz(m,dither(.25+.6*np.clip(s,0,1),rampe(['#535353','#7f7f7f','#a5b0c0'])))   # Schlagschatten
    # Körper: Kegelstumpf mit weichen Rillen
    yo,yu=22,70; h=np.clip((Y-yo)/(yu-yo),0,1); rad=27+13*h**.8; u=(X-cx)/rad; boden=yu+6.2*np.sqrt(np.clip(1-u**2,0,1))-1; oben=yo-0*u; m=(np.abs(u)<=1)&(Y>=yo)&(Y<=boden)
    phi=np.arcsin(np.clip(u,-1,1)); rille=.10*np.cos(phi*9); licht=.80-.42*np.sin(phi+.35)-.5*np.clip(np.abs(u)-.72,0,1)*1.6+rille-.12*h-.25*np.clip((Y-boden+7)/7,0,1); glanz=np.exp(-((u+.52)/.10)**2)*np.exp(-((h-.42)/.26)**2)*.5
    C=rampe(['#8b5b04','#a87c00','#c68206','#d1a148','#f8ca21','#fad54a','#fbe181','#fff196','#fffbd2']); setz(m,dither(licht+glanz,C))
    # Karamell: Deckel und Läufer
    d=((X-cx)/28)**2+((Y-yo)/8.2)**2; K=rampe(['#1f0f04','#3a2412','#5b0102','#7a1900','#ad6100','#cf5f00','#f29a3e'])
    lauf=np.zeros_like(m); tropf=np.zeros_like(X)
    for a,l,w in[(-24,13,3.6),(-16.5,20,3.2),(-8,12,4),(1,24,3.6),(9.5,14,4),(17,19,3),(23.5,11,3.4)]:
        mitte=cx+a+(Y-yo)*a*.012; yb=yo+6.5*np.sqrt(max(0,1-(a/29)**2)); lauf|=(np.abs(X-mitte)<=w*np.where(Y>yb+l-w,np.sqrt(np.clip(1-((Y-(yb+l-w))/w)**2,0,1)),1))&(Y>=yb-3)&(Y<=yb+l); q=np.abs(X-mitte)<=w; tropf=np.where(q&(Y>yb),-.30*(X-mitte)/w*.8+.16*np.exp(-((Y-(yb+l-w))/2.2)**2-((X-mitte+w*.3)/1.4)**2)*2,tropf)
    rand=(((X-cx)/28.5)**2+((Y-yo-3)/9.5)**2<=1)&(Y>=yo); m2=(lauf|rand)&(np.abs(X-cx)<=rad+1.5); setz(m2,dither(.60-.26*np.sin(phi+.35)+.3*np.exp(-((u+.5)/.13)**2)-.004*(Y-yo)+tropf,K))
    m=d<=1; setz(m,dither(.50-.20*(X-cx)/28-.30*(Y-yo)/8.2,K)); g=((X-cx+10)/9)**2+((Y-yo+2.6)/2.2)**2; m=(g<=1)&(d<=1); setz(m,dither(1-g*.55,rampe(['#ad6100','#f29a3e','#fbe181','#fffbd2']))); aus[int(yo-3)+10,int(cx+9):int(cx+13),:3]=[251,225,129]
    # Kirsche mit Stiel, Sahnetupfer
    for (a,b,r) in[(0,-3,9.5),(-5,-1,6),(6,-1,6.2),(0,-8,6.5)]:
        q=((X-cx-a)/r)**2+((Y-yo-b)/(r*.72))**2; m=q<=1; setz(m,dither(.82-.35*(X-cx-a)/r*.7-.45*(Y-yo-b)/(r*.72),rampe(['#a5b0c0','#ccb799','#ebdcc1','#fff8e8','#ffffff'])))
    kx,ky,r=cx+1,yo-15,5.6; q=((X-kx)/r)**2+((Y-ky)/r)**2; m=q<=1; setz(m,dither(.62-.42*(X-kx)/r-.42*(Y-ky)/r,rampe(['#3a0000','#780000','#b5171c','#e92f38','#ff6666']))); m=((X-kx+2)/1.6)**2+((Y-ky+2.2)/1.2)**2<=1; setz(m,np.array([255,255,255.]))
    # Umriss
    A=aus[...,3]>0; aus=np.pad(aus,((3,3),(3,3),(0,0))); A=np.pad(A,3); N=np.zeros_like(A)
    for dy,dx in[(0,1),(0,-1),(1,0),(-1,0)]: N|=np.roll(np.roll(A,dy,0),dx,1)
    aus[N&~A]=[31,15,4,255]
    ky+=10; im=Image.fromarray(aus.astype('uint8'),'RGBA'); dr=ImageDraw.Draw(im); dr.line([(kx+3,ky-3),(kx+5,ky-8),(kx+9,ky-11)],fill=(47,78,29,255)); dr.line([(kx+4,ky-3),(kx+6,ky-8),(kx+10,ky-11)],fill=(91,148,56,255)); return im.crop(im.getbbox())
def plakat(W=230,H=256,s_=10,oy=36,unten=196,nah=False):
    X,Y=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5); aus=np.zeros((H,W,3))
    def setz(m,f): aus[m]=f[m]
    # Papier und Bildfeld
    BL=rampe(['#14285a','#2b457e','#0351c9','#3866f0','#4580f6','#68c6fd','#b3e8f9','#e5f5fa'])
    cx,cy=W/2,oy+6.8*s_; a=np.arctan2(Y-cy,X-cx); r=np.hypot(X-cx,Y-cy); strahl=(np.sin(a*14)>0); w=np.where(strahl,.62,.40)-r/(33*s_)+.32*np.exp(-(r/(6.2*s_))**2); setz(np.ones((H,W),bool),dither(w,BL))
    # Sterne und Konfetti
    rng=np.random.default_rng(5)
    for _ in range(46):
        x,y=rng.integers(12,W-12),rng.integers(26,unten-10); 
        if abs(x-cx)<7.4*s_ and y>24: continue
        g=rng.integers(0,3)
        for d in range(-g,g+1): aus[y+d,x]=[255,255,255]; aus[y,x+d]=[255,255,255] if abs(d)<g or g==0 else [179,232,249]
    # Figur: Lilias Sprite (Gesicht „Maske“), jedes Sprite-Pixel in 11×11 Zellen aufgelöst; Licht von links oben verschiebt jede Farbe auf ihrer Materialrampe, Übergänge gedithert
    j=Image.open(R+'public/academy/assets/charsets/lilia.png').convert('RGBA').crop((0,0,12,24)); px=np.array(j).astype(int)
    for (x,y) in((5,10),(6,10),(7,9)): px[y,x,:3]=(255,255,255)
    ox=int(cx-6*s_); RA={k:rampe(v) for k,v in dict(
        haar=['#08060c','#12101f','#14285a','#223962','#2b457e','#2f539d','#4e77ca','#68c6fd','#b3e8f9'], gold=['#72541d','#a87c00','#be680e','#ff8b1a','#f9ac20','#ffdd00','#ffeb1a','#fff196','#ffffff'],
        haut=['#5a341a','#8e503a','#c7855b','#f4ae64','#f7e0b5','#ebdcc1','#fff8e8','#ffffff'], wange=['#c7855b','#ec7f79','#fe7476','#f9b3b3','#f0bfbc','#fff8e8'], rot=['#2a0404','#270d0c','#520a0c','#780000','#8f0000','#b5171c','#e92f38','#ff6666'],
        schwarz=['#000000','#08060c','#141414','#222222','#323232','#535353','#7f7f7f'], braun=['#08060c','#1f0f04','#311402','#4a2a10','#6e4421'], schlips=['#14285a','#2b457e','#2f539d','#4580f6','#68c6fd','#b3e8f9','#ffffff'], zahn=['#b4cff8','#e5edfa','#ffffff']).items()}
    def stoff(x,y,c):
        r_,g_,b_=c
        if c==(255,255,255): return 'zahn'
        if c in((242,154,62),(255,230,0),(247,247,173)): return 'gold'
        if y>=12 and x in(5,6): return 'schlips'
        if b_>r_+15 and b_>g_: return 'haar'
        if c==(255,152,153): return 'wange'
        if r_>200: return 'haut'
        if r_>g_*3+20: return 'rot'
        if r_>g_+15: return 'braun'
        return 'schwarz'
    lum=lambda c:.3*c[...,0]+.59*c[...,1]+.11*c[...,2]
    voll=np.zeros((H,W),bool); mat=np.full((24,12),'',dtype=object)
    for y in range(24):
        for x in range(12):
            if px[y,x,3]>9: mat[y,x]=stoff(x,y,tuple(px[y,x,:3])); voll[oy+y*s_:min(H,oy+(y+1)*s_),ox+x*s_:ox+(x+1)*s_]=True
    # Schein und Schlagschatten hinter ihr
    dist=nd.distance_transform_edt(~voll); m=(dist>0)&(dist<=.9*s_); setz(m,dither(1.0-.85*dist/s_,rampe(['#3866f0','#4580f6','#68c6fd','#b3e8f9','#ffffff'])))
    U=(X-cx)/(6*s_); V=(Y-oy)/(11*s_)   # Kopf in -1..1 / 0..1
    for y in range(24):
        for x in range(12):
            if not mat[y,x] or oy+y*s_>=unten: continue
            ys=slice(oy+y*s_,min(unten,oy+(y+1)*s_)); xs=slice(ox+x*s_,ox+(x+1)*s_); r=RA[mat[y,x]]; n=len(r)-1; L=lum(r); l0=lum(px[y,x,:3].astype(float)); v0=np.interp(l0,np.sort(L),np.arange(len(r)))/n if np.all(np.diff(L)>0) else np.abs(L-l0).argmin()/n
            bx,by,xx,yy,u,v=X[ys,xs],Y[ys,xs],X[ys,xs],Y[ys,xs],U[ys,xs],V[ys,xs]; k=mat[y,x]
            licht=-.13*u-.05*(v-.5)
            if k=='haar': xx,yy=(xx-ox)*10/s_+ox,(yy-oy)*10/s_+oy; licht+=.07*np.sin(xx*.85+np.sin(yy*.07)*1.6)+.05*np.sin(xx*.33)+.30*np.exp(-((v-(.44+.10*u*u))/.045)**2)*(.55+.45*np.sin(xx*.62))*(y<8)-.10*np.clip(v-.75,0,1)
            elif k=='gold': licht+=.16*np.sin((xx+yy)*.35)+.10-.12*((yy-oy)%s_)/s_
            elif k in('haut','wange'): licht+=-.16*np.exp(-((v-.66)/.05)**2)-.10*np.clip(np.abs(u)*2-.75,0,1)+(.08 if y<9 else 0)
            elif k=='rot': licht+=.06*np.sin(xx*.30+yy*.16)+.10*(((yy-oy)%s_)<3)-.10*np.clip((v-1.15)*3,0,1)
            elif k=='schlips': licht+=.10*(np.sin((xx+yy)*.9)>.2)
            elif k=='schwarz' and y<11: licht=licht*.3
            aus[ys,xs]=r[np.minimum(np.floor(np.clip(v0+licht,0,1)*n).astype(int)+((np.clip(v0+licht,0,1)*n)%1>BAY[by.astype(int)%8,bx.astype(int)%8]),n)]
    # feine Lichtkante links, Schattenkante rechts und unten
    li=voll&~np.roll(voll,1,1); re=voll&~np.roll(voll,-1,1); hell=rampe(['#68c6fd','#ffffff']); aus[li&(Y<unten)]=hell[((BAY[(Y.astype(int))%8,(X.astype(int))%8]>.45).astype(int))][li&(Y<unten)]; aus[re&(Y<unten)]=[8,6,12]
    im=Image.fromarray(aus.astype('uint8')); d=ImageDraw.Draw(im)
    for x,y,n in((ox+7.5*s_,oy+2.4*s_,7),(ox+1.6*s_,oy+4.4*s_,4)):
        d.line([(x-n,y),(x+n,y)],fill=(255,255,255)); d.line([(x,y-n),(x,y+n)],fill=(255,255,255)); d.rectangle([x-1,y-1,x+1,y+1],fill=(255,255,255))
    aus=np.array(im).astype(float)
    if not nah: fuss(aus,setz,X,Y,W,H,cx)
    f=aus.reshape(-1,3); u,inv=np.unique(f,axis=0,return_inverse=True); n=PAL[((u[:,None]-PAL[None])**2).sum(2).argmin(1)]; return Image.fromarray(n[inv.reshape(-1)].reshape(H,W,3).astype('uint8'))
def fuss(aus,setz,X,Y,W,H,cx):
    # Fußband mit Verlauf, Schrift setzt der Film
    m=Y>=196; setz(m,dither(.62-.55*(Y-196)/60+.02*np.sin(X*.09),rampe(['#12101f','#14285a','#223962','#2b457e'])));
    for y,c in((194,(18,16,31)),(195,(139,91,4)),(196,(249,172,32)),(197,(255,235,26)),(198,(249,172,32)),(199,(139,91,4))): aus[y]=c
    # Papierrand, Falten, Flecken, Klebestreifen
    rand=(X<7)|(X>W-7)|(Y<7)|(Y>H-7); setz(rand,dither(.86-.12*np.sin(X*.05+Y*.07)-.35*np.clip((np.hypot(X-cx,Y-H/2)-120)/60,0,1),rampe(['#c5b7a0','#e2d8cb','#ebdcc1','#fff8e8']))); innen=((X>=6)&(X<=7.6))|((X<=W-6)&(X>=W-7.6))|((Y>=6)&(Y<=7.6))|((Y<=H-6)&(Y>=H-7.6)); aus[innen&(X>5)&(X<W-5)&(Y>5)&(Y<H-5)]=[18,16,31]
    for fx in(W//3,): 
        q=(np.abs(X-fx-.5)<.6)&(BAY[(Y.astype(int))%8,(X.astype(int))%8]<.45); aus[q]=np.minimum(255,aus[q]+46)
    q=(np.abs(Y-128.5)<.6)&(BAY[(Y.astype(int))%8,(X.astype(int))%8]<.45); aus[q]=np.minimum(255,aus[q]+46)
def mauer(plaetze):   # Backsteinwand mit Licht von oben, Schatten der Plakate; plaetze = linke obere Ecken
    W,H=640,360; X,Y=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5); aus=dither(.42+.12*np.sin(X*.7+Y*1.3)*0-.0011*(Y-60),rampe(['#1f0f04','#27180c','#3a2412','#4a2a10'])); rng=np.random.default_rng(9); Z_=rampe(['#270d0c','#3a0000','#520a0c','#6a1c14','#7d3911','#9d342f','#b06746','#ca874e'])
    for r in range(28):
        for k in range(-1,22):
            x0=k*32+(r%2)*16+1; y0=r*14+1; b,h=30,12; g=rng.normal(.46,.075); u=(X-x0)/b; v=(Y-y0)/h; m=(u>=0)&(u<1)&(v>=0)&(v<1); 
            ecke=((u<.034)|(u>.966))&((v<.09)|(v>.91)); m&=~ecke
            if not m.any(): continue
            korn=.05*np.sin(X*2.1+Y*1.7+k)+.05*np.sin(X*.9-Y*2.3+r); l=g+korn+.17*((v<.12)|(u<.05))-.17*((v>.88)|(u>.95))-.0013*(Y-40)-.10*((X-320)/320)**2; aus[m]=dither(l,Z_)[m]
            if rng.random()<.12:
                cx=x0+rng.integers(6,24); cy=y0+rng.integers(3,9); q=((X-cx)/4)**2+((Y-cy)/2)**2<1; aus[q&m]=[39,24,12]
    for (x,y) in plaetze:
        d=np.maximum(np.maximum(x-X,X-x-230),np.maximum(y-Y,Y-y-256)); m=(d<13)&(X>x-2)&(Y>y+2); b=np.tile(BAY,(46,81))[:H,:W]; aus[m&(b<.95-np.clip(d,0,13)/15)]=[18,10,8]
    f=aus.reshape(-1,3); u,inv=np.unique(f,axis=0,return_inverse=True); n=PAL[((u[:,None]-PAL[None])**2).sum(2).argmin(1)]; return Image.fromarray(n[inv.reshape(-1)].reshape(H,W,3).astype('uint8'))
if __name__=='__main__':
    P_=[(-92,46),(205,46),(502,46)]; pudding().save(R+'scripts/film/buehne/pudding.png'); q=plakat(); m=mauer(P_)
    for o in P_: m.paste(q,o)
    m.save(HIER+'/plakatwand.png'); plakat(640,360,22,54,360,True).save(HIER+'/plakat-nah.png')
