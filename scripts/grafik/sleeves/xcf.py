# -*- coding: utf-8 -*-
"""Kleiner XCF-Leser: Ebenen (mit Gruppenpfad) als RGBA-Arrays."""
import struct,zlib,numpy as np
class L: pass
class Xcf:
    def __init__(s,path):
        s.b=b=open(path,'rb').read(); assert b[:9]==b'gimp xcf '
        v=b[9:13]; s.ver=0 if v==b'file' else int(v[1:]); p=14
        s.w,s.h,s.base=struct.unpack('>III',b[p:p+12]);p+=12
        s.prec=150
        if s.ver>=4: s.prec=struct.unpack('>I',b[p:p+4])[0];p+=4
        s.ps=8 if s.ver>=11 else 4
        s.comp=0;s.cmap=None
        props,p=s.props(p)
        s.comp=props.get(17,b'\0')[0]
        if 1 in props: n=struct.unpack('>I',props[1][:4])[0]; s.cmap=np.frombuffer(props[1][4:4+3*n],np.uint8).reshape(-1,3)
        s.layers=[]
        while True:
            o=s.ptr(p);p+=s.ps
            if not o:break
            s.layers.append(s.layer(o))
        # Gruppennamen aus itemPath
        gp={l.path:l.name for l in s.layers if l.path}
        top=-1
        for l in s.layers:
            if not l.path: l.path=None
            l.groups=[gp.get(l.path[:k],'?') for k in range(1,len(l.path))] if l.path else []
        # echte Sichtbarkeit (samt Gruppen)
        vis={l.path:l.visible for l in s.layers if l.path}
        for l in s.layers:
            l.shown=l.visible and all(vis.get(l.path[:k],True) for k in range(1,len(l.path)) ) if l.path else l.visible
    def ptr(s,p): return struct.unpack('>Q' if s.ps==8 else '>I',s.b[p:p+s.ps])[0]
    def props(s,p):
        d={}
        while True:
            t,n=struct.unpack('>II',s.b[p:p+8]);p+=8
            if t==0:return d,p+n
            if t==1 and s.ver==0: n=4+3*struct.unpack('>I',s.b[p:p+4])[0]
            d[t]=s.b[p:p+n];p+=n
    def layer(s,o):
        b=s.b;l=L();l.w,l.h,l.type=struct.unpack('>III',b[o:o+12]);o+=12
        n=struct.unpack('>I',b[o:o+4])[0];o+=4;l.name=b[o:o+max(n-1,0)].decode('utf-8','replace');o+=n
        pr,o=s.props(o)
        u=lambda k,f:struct.unpack(f,pr[k])
        l.x,l.y=u(15,'>ii') if 15 in pr else (0,0)
        l.visible=bool(u(8,'>I')[0]) if 8 in pr else True
        l.opacity=u(6,'>I')[0] if 6 in pr else 255
        l.mode=u(7,'>I')[0] if 7 in pr else 0
        l.group=29 in pr; l.path=tuple(struct.unpack('>%dI'%(len(pr[30])//4),pr[30])) if 30 in pr else None
        l.hier=s.ptr(o);l.mask=s.ptr(o+s.ps);return l
    def hierarchy(s,o):
        w,h,bpp=struct.unpack('>III',s.b[o:o+12]);lv=s.ptr(o+12);p=lv+8
        out=np.zeros((h,w,bpp),np.uint8);bps=bpp
        for ty in range(0,h,64):
            for tx in range(0,w,64):
                q=s.ptr(p);p+=s.ps
                if not q:continue
                tw,th=min(64,w-tx),min(64,h-ty);n=tw*th
                if s.comp==1:
                    t=np.empty((bpp,n),np.uint8)
                    for c in range(bpp):
                        i=0
                        while i<n:
                            k=s.b[q];q+=1
                            if k<127: t[c,i:i+k+1]=s.b[q];q+=1;i+=k+1
                            elif k==127: m=s.b[q]*256+s.b[q+1];t[c,i:i+m]=s.b[q+2];q+=3;i+=m
                            elif k==128: m=s.b[q]*256+s.b[q+1];q+=2;t[c,i:i+m]=np.frombuffer(s.b,np.uint8,m,q);q+=m;i+=m
                            else: m=256-k;t[c,i:i+m]=np.frombuffer(s.b,np.uint8,m,q);q+=m;i+=m
                    t=t.T.reshape(th,tw,bpp)
                elif s.comp==2: t=np.frombuffer(zlib.decompressobj().decompress(s.b[q:q+n*bpp+4096]),np.uint8)[:n*bpp].reshape(th,tw,bpp)
                else: t=np.frombuffer(s.b,np.uint8,n*bpp,q).reshape(th,tw,bpp)
                out[ty:ty+th,tx:tx+tw]=t
        return out
    def rgba(s,l):
        a=s.hierarchy(l.hier);h,w,c=a.shape
        if l.type in(4,5): # indiziert
            r=np.zeros((h,w,4),np.uint8);r[...,:3]=s.cmap[a[...,0]];r[...,3]=a[...,1] if c==2 else 255
        elif c==4:r=a.copy()
        elif c==3:r=np.dstack([a,np.full((h,w),255,np.uint8)])
        elif c==2:r=np.dstack([a[...,0]]*3+[a[...,1]])
        else:r=np.dstack([a[...,0]]*3+[np.full((h,w),255,np.uint8)])
        if l.mask:
            m=s.hierarchy(s.maskhier(l.mask))
            r[...,3]=(r[...,3].astype(int)*m[...,0]//255)
        return r
    def maskhier(s,o):
        n=struct.unpack('>I',s.b[o+8:o+12])[0];_,p=s.props(o+12+n);return s.ptr(p)
