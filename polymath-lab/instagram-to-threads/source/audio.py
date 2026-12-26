# builds the full mix (voice + music bed + effects) for version A and B
import numpy as np,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=44.3;N=int(SR*D);rng=np.random.default_rng(5);T=lambda d:np.arange(int(d*SR))/SR
v=np.frombuffer(subprocess.run('ffmpeg -v error -i vo.mp3 -ac 1 -ar 48000 -f f32le -'.split(),capture_output=True).stdout,np.float32)
CUT={'A':[(0,4.6,.4)],'B':[(5.25,9.5,.3)]}
BODY=[(9.8,14.3,-4.15),(14.7,18.4,-3.75),(18.6,24.7,-2.7),(24.76,27.75,-2.3),(27.95,29.52,-1.7),(29.6,30.86,-.74),(30.88,32,-.03),(32.15,35.45,.6),(35.72,41.5,.75)]
def voice(k):
    o=np.zeros(N)
    for a,b,q in [(a,b,o_-a) for a,b,o_ in CUT[k]]+BODY:
        x=v[int(a*SR):int(b*SR)].copy();f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);i=int((a+q)*SR);o[i:i+len(x)]+=x
    return o
def adder(buf):
    def put(t,x,g,pan=0):
        i=int(t*SR);x=x[:N-i];buf[i:i+len(x),0]+=x*g*(1-max(0,pan));buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
    return put
def whoosh(d=.5,lo=300,hi=3500):
    t=T(d);n=rng.standard_normal(len(t));o=np.zeros(len(t))
    for k in range(12):
        fc=lo*(hi/lo)**(k/11);o+=sosfilt(butter(2,[fc*.8,fc*1.25],'band',fs=SR,output='sos'),n)*np.exp(-((t/d-(.15+.6*k/12))/.14)**2)
    return o/np.abs(o).max()
def tap():
    t=T(.09);return np.sin(2*np.pi*(900*t-2500*t*t))*np.exp(-t*70)+.35*rng.standard_normal(len(t))*np.exp(-t*500)
def pop(f=520):
    t=T(.14);return np.sin(2*np.pi*(f*t+f*2.2*t*t))*np.exp(-t*32)*np.minimum(1,t*600)
def bell(fs,d=1.3,s=.085):
    x=np.zeros(int((d+s*len(fs))*SR))
    for i,f in enumerate(fs):
        t=T(d);y=(np.sin(2*np.pi*f*t)+.25*np.sin(4.02*np.pi*f*t)*np.exp(-t*6))*np.exp(-t*4.5)*np.minimum(1,t*300);j=int(i*s*SR);x[j:j+len(y)]+=y
    return x
def thud():
    t=T(.5);f=45+70*np.exp(-t*22);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)
# ---- music: 92 bpm, soft pad / sub / pluck / hat
mu=np.zeros((N,2));mp=adder(mu);beat=60/92;bar=4*beat;hz=lambda m:440*2**((m-69)/12)
CH=[[57,64,67,71,72],[53,60,64,69,72],[48,55,64,67,71],[55,62,66,69,71]]
for b in range(int(D/bar)+1):
    c=CH[b%4];t=T(bar+1.2);env=np.minimum(1,t/.7)*np.clip((bar+1.2-t)/1.2,0,1)
    for ch in(-.5,.5):
        x=sum(sum(np.sin(2*np.pi*hz(m)*(1+ch*.003)*h*t+m*h)/h**1.7 for h in(1,2,3,4)) for m in c);mp(b*bar,x*env,.028,ch)
    mp(b*bar,np.sin(2*np.pi*hz(c[0]-12)*T(bar))*np.minimum(1,T(bar)/.03)*np.exp(-T(bar)*.7),.13)
    if b>0:
        for q in range(8):
            m=c[[1,3,2,4,3,1,4,2][q]]+12;t2=T(.6);mp(b*bar+q*beat/2,np.sin(2*np.pi*hz(m)*t2+.6*np.sin(4*np.pi*hz(m)*t2)*np.exp(-t2*14))*np.exp(-t2*8)*np.minimum(1,t2*400),.035,(-1)**q*.45)
            n=rng.standard_normal(int(.05*SR));mp(b*bar+(q+.5)*beat/2,sosfilt(butter(2,7000,'high',fs=SR,output='sos'),n)*np.exp(-T(.05)*110),.018,.2)
    for q in(0,2):mp(b*bar+q*beat,thud(),.13)
g=np.minimum(1,np.arange(N)/SR/.4)*np.clip((D-np.arange(N)/SR)/1.6,0,1);mu*=g[:,None]
def fx(k):
    b=np.zeros((N,2));p=adder(b);W=whoosh();p(0,thud(),.3)
    if k=='A':
        p(0,W,.05);p(1.55,whoosh(.8,250,4500),.1);p(1.98,thud(),.32);p(2.0,bell([659.3,987.8],1),.05);p(2.4,pop(600),.05)
    else:
        p(1.75,pop(480),.07);p(2.3,whoosh(1,250,3000),.07);p(3.1,thud(),.3);p(3.12,bell([659.3,987.8],1),.05)
        for i in range(4):p(3.35+i*.16,pop(480+i*80),.05,(i-1.5)*.3)
    for t in(5.15,10.45,14.8,25.75,32.2,36.15):p(t,W,.085)
    for t in(6.6,8.0,11.5,18.2,22.1,28.75,30.6):p(t,whoosh(.45,200,1500),.04)
    for t in(7.6,14.2,24.6,27.55,29.55,30.15,31.55,37.15):p(t,tap(),.24)
    p(14.25,whoosh(.5,200,2500),.07)
    for t in(8.75,12.3,16.1,19.1,23.3,26.5,31.05):p(t,pop(700),.06)
    p(20.97,bell([880,1174.7],.8),.05);p(29.58,pop(620),.07);p(30.18,pop(700),.07)
    p(32.3,whoosh(.9,200,4000),.08);p(33.0,thud(),.3);p(33.02,bell([659.3,880,1318.5]),.06)
    p(33.75,pop(520),.06,-.4);p(34.7,pop(620),.06,.4);p(37.18,bell([987.8,1318.5],.8),.05);p(36.9,W,.05);p(37.7,W,.05)
    for i in range(3):p(39.6+i*.18,pop(520+i*80),.05,(i-1)*.4)
    p(42.3,bell([440,659.3,880,1318.5],1.6,.07),.05);return b
for k in 'AB':
    o=voice(k)*1.95;e=np.abs(o);w=int(.12*SR);e=fftconvolve(e,np.ones(w)/w,'same');duck=1-.55*np.clip(e/.05,0,1);duck=fftconvolve(duck,np.ones(w)/w,'same')
    m=o[:,None]+fx(k)+mu*.8*duck[:,None]
    print(k,'voice/music rms gap dB',round(20*np.log10(np.sqrt((o[np.abs(o)>.01]**2).mean())/np.sqrt(((mu*.8*duck[:,None])**2).mean())),1))
    subprocess.run(f'ffmpeg -v error -y -f f32le -ar 48000 -ac 2 -i - -af acompressor=threshold=-20dB:ratio=2:attack=8:release=120,volume=4.5dB,alimiter=limit=0.8:level=0:asc=1 -ar 48000 mix{k}.wav'.split(),input=m.astype(np.float32).tobytes())
    subprocess.run(f'ffmpeg -hide_banner -i mix{k}.wav -af ebur128 -f null - 2>&1 | grep -E "^ +I:"',shell=True)
