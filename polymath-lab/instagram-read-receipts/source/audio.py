# builds the full mix (voice + music bed + effects) for the video
import numpy as np,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=39.5;N=int(SR*D);rng=np.random.default_rng(5);T=lambda d:np.arange(int(d*SR))/SR
v=np.frombuffer(subprocess.run('ffmpeg -v error -i vo.mp3 -ac 1 -ar 48000 -f f32le -'.split(),capture_output=True).stdout,np.float32)
# (from, to) in vo.mp3 and shift onto the video timeline
SEG=[(0,4.2,.25),(5.2,7.5,-.5),(8.35,13.1,-1.1),(13.75,16.85,-1.55),(17.38,19.85,-1.35),(20.17,22.25,-1.15),(22.68,29.3,-.15),(29.65,33.6,-.2),(33.88,36.75,-.1)]
def voice():
    o=np.zeros(N)
    for a,b,q in SEG:
        x=v[int(a*SR):int(b*SR)].copy();f=int(.012*SR)
        if a:x[:f]*=np.linspace(0,1,f)
        x[-f:]*=np.linspace(1,0,f);i=int((a+q)*SR);o[i:i+len(x)]+=x
    return o
def adder(buf):
    def put(t,x,g,pan=0):
        i=int(t*SR)
        if i>=N:return
        x=x[:N-i];buf[i:i+len(x),0]+=x*g*(1-max(0,pan));buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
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
def fx():
    b=np.zeros((N,2));p=adder(b);W=whoosh();p(0,thud(),.3);p(0,W,.05)
    p(2.95,whoosh(.5,400,5000),.1);p(3.3,thud(),.3);p(3.32,bell([987.8,659.3],1),.05)
    for t in(4.45,7.0,12.0,15.75,18.75,22.35,29.2,33.5):p(t,W,.08)
    for t in(5.4,7.6,13.6,16.45,19.1):p(t,whoosh(.45,200,1500),.035)
    for t in(6.22,9.3,14.88,18.08,20.38,35.0,36.75,37.35):p(t,tap(),.24)
    for t in(9.36,14.96,18.14):p(t,whoosh(.35,250,2500),.05)
    for t in(7.95,10.25,13.75,16.75,19.35):p(t,pop(700),.055)
    p(20.55,thud(),.25);p(21.0,bell([659.3,880,1318.5]),.06)
    for i in range(3):p(22.62+i*.12,pop(480+i*70),.045,(i-1)*.3)
    p(23.55,pop(640),.05);p(26.1,bell([880,1174.7],.8),.05);p(27.85,pop(560),.045)
    p(30.2,pop(520),.06);p(31.4,whoosh(.4,400,4000),.06);p(31.7,bell([659.3,987.8],1),.05)
    p(34.0,W,.04);p(34.5,W,.04);p(35.5,pop(520),.045,-.3);p(35.68,pop(600),.045,.3)
    p(36.78,bell([880],.7),.045);p(37.38,bell([987.8,1318.5],1),.055);return b
o=voice()*1.95;e=np.abs(o);w=int(.12*SR);e=fftconvolve(e,np.ones(w)/w,'same');duck=1-.55*np.clip(e/.05,0,1);duck=fftconvolve(duck,np.ones(w)/w,'same')
bed=mu*.8*duck[:,None];m=o[:,None]+fx()+bed
print('voice/music gap dB',round(20*np.log10(np.sqrt((o[np.abs(o)>.01]**2).mean())/np.sqrt((bed**2).mean())),1))
subprocess.run('ffmpeg -v error -y -f f32le -ar 48000 -ac 2 -i - -af acompressor=threshold=-20dB:ratio=2:attack=8:release=120,volume=4.5dB,alimiter=limit=0.8:level=0:asc=1 -ar 48000 mix.wav'.split(),input=m.astype(np.float32).tobytes())
