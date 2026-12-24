# python3 mix.py ton.json marken.json dauer_s aus.wav  (Aufruf durch film.js): mischt die mitgeschriebenen Klänge des Spiels und des Films mit der Spielmusik
import json,sys,os,subprocess,glob,numpy as np
SR=48000; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','public','')
snd=json.load(open(sys.argv[1],encoding='utf-8')); M=json.load(open(sys.argv[2],encoding='utf-8')); D=float(sys.argv[3]); N=int((D+1)*SR)
cache={}
def load(p):
    if p not in cache:
        r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; cache[p]=np.frombuffer(r,'f4').reshape(-1,2).copy()
    return cache[p]
def rs(a,r):
    if abs(r-1)<.01: return a
    x=np.arange(0,len(a)-1,r); i=x.astype(int); f=(x-i)[:,None]; return a[i]*(1-f)+a[i+1]*f
fx=np.zeros((N,2),'f4'); mu=np.zeros((N,2),'f4')
def add(b,a,t,g):
    i=int(t*SR)
    if i>=N or i<0: return
    n=min(len(a),N-i); b[i:i+n]+=a[:n]*g
def boom(f0=95,f1=32,d=1.3):
    t=np.arange(int(d*SR))/SR; f=f1+(f0-f1)*np.exp(-t*9); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.6); s=np.round(s*20)/20; return np.repeat(s[:,None],2,1).astype('f4')
last={}; miss=set(); k=0; B=boom(); bl=-9
for s in sorted(snd,key=lambda s:s['t']):
    if s['src']=='spiel' and s['n'] in('ui_click','ui_prompt_open','turn_start'): continue
    if s['n']=='doom_tick': s['vol']*=.4
    if s['n'] in('draw','discard') and s['src']=='spiel': s['vol']*=.7
    p=glob.glob(ROOT+'sounds/'+s['n']+'.*')
    if not p: miss.add(s['n']); continue
    t=s['t']/1000
    if t-last.get(s['n'],-9)<.045: continue
    last[s['n']]=t; g=s['vol']*(.42 if s['src']=='film' else .36); add(fx,rs(load(p[0]),max(.4,min(2.5,s['rate']))),t,g); k+=1
    if s['src']=='film' and s['n'] in('heavy_impact','critical_strike') and s['rate']<=.9 and t-bl>.5: add(fx,B,t,.42*min(1,s['vol'])); bl=t
def music(name,t0,t1,g,off=0,fi=.02,fo=.6,stufen=()):
    a=load(ROOT+f'music/{name}.ogg')[int(off*SR):]
    n=int((t1-t0)*SR)
    if len(a)<n: a=np.concatenate([a]+[load(ROOT+f'music/{name}.ogg')]*(1+n//max(1,len(a))))
    a=a[:n].copy(); e=np.ones(len(a)); q=int(fi*SR); e[:q]*=np.linspace(0,1,q); q=min(len(a),int(fo*SR)); e[-q:]*=np.linspace(1,0,q)**1.5; v=g
    for t,w,d in stufen: e*=np.interp(np.arange(len(a))/SR+t0,[t,t+d],[1,w/v]); v=w
    add(mu,a*e[:,None].astype('f4'),t0,g)
# Musik nach den Marken des Drehbuchs (`musik(name, {off, fi, fo, g, vor})`): ein Stück läuft bis zur nächsten Marke, dort blendet es über deren fo aus. `weiter: true` = dasselbe Stück läuft ohne Schnitt weiter, nur die Lautstärke wechselt (über fi Sekunden)
mm=M.get('musik',[]) or [{'t':200,'n':os.environ.get('FILM_MUSIK','bgm_battle1'),'g':.3,'fi':1}]
for i,c in enumerate(mm):
    if c.get('weiter'): continue
    st=[]; j=i+1
    while j<len(mm) and mm[j].get('weiter'): st.append((mm[j]['t']/1000,mm[j].get('g',.5),max(.05,mm[j].get('fi',.4)))); j+=1
    nx=mm[j] if j<len(mm) else None; fo=(nx or {}).get('fo',.6) if nx else c.get('fo',1.6); t0=c['t']/1000+c.get('vor',0); t1=min(D,nx['t']/1000+fo) if nx else D
    if c.get('n') and t1>t0: music(c['n'],t0,t1,c.get('g',.5),off=c.get('off',0),fi=c.get('fi',.05),fo=min(fo,t1-t0),stufen=st)
# Musik weicht lauten Effekten aus
w=1024; env=np.sqrt(np.convolve((fx**2).mean(1),np.ones(w)/w,'same')); q=480; e=env[::q]; r=np.zeros_like(e); v=0
for i,x in enumerate(e): v=max(x,v*.965); r[i]=v
duck=1/(1+np.interp(np.arange(N),np.arange(len(r))*q,r)*3.2)
mix=mu*duck[:,None]+fx; mix=np.tanh(mix*.95)
db=lambda a:round(float(20*np.log10(np.sqrt((a**2).mean())+1e-9)),1)
for c in mm: i=int(c['t']/1000*SR); print(c.get('n'),round(c['t']/1000,1),'Effekte',db(fx[i:i+SR]),'Musik',db((mu*duck[:,None])[i:i+SR]))
print('gesamt Effekte',db(fx),'Musik',db(mu*duck[:,None]))
import wave
o=(np.clip(mix[:int(D*SR)],-1,1)*32000).astype('<i2'); f=wave.open(sys.argv[4],'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(o.tobytes()); f.close(); print('Klänge',k,'fehlen',miss,'Spitze',abs(mix).max())
