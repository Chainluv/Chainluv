import numpy as np,subprocess
from scipy.signal import butter,sosfilt
SR=48000;D=41;N=SR*D;rng=np.random.default_rng(3)
raw=subprocess.run('ffmpeg -v error -i narration.mp3 -ac 1 -ar 48000 -f f32le -'.split(),capture_output=True).stdout
v=np.frombuffer(raw,np.float32)
vo=np.zeros(N)
for a,b,o in [(0,3.2,.5),(3.25,5.0,3.85),(5.22,9.75,5.87),(10.02,13.85,11.12),(14.27,18.27,15.82),(18.27,19.5,20.29),(19.78,21.8,23.13),(21.85,24.5,25.95),(24.93,31.1,29.13),(31.45,33.85,35.9)]:
    x=v[int(a*SR):int(b*SR)].copy();f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);i=int(o*SR);vo[i:i+len(x)]+=x
fx=np.zeros((N,2))
def put(t,x,g,pan=0):
    i=int(t*SR);x=x[:N-i];fx[i:i+len(x),0]+=x*g*(1-max(0,pan));fx[i:i+len(x),1]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*SR))/SR
def whoosh(d=.5,lo=300,hi=3500):
    t=T(d);n=rng.standard_normal(len(t));o=np.zeros(len(t));K=12
    for k in range(K):
        fc=lo*(hi/lo)**(k/(K-1));b=sosfilt(butter(2,[fc*.8,min(fc*1.25,20000)],'band',fs=SR,output='sos'),n);o+=b*np.exp(-((t/d-(.15+.6*k/K))/.14)**2)
    return o/np.abs(o).max()
def tap():
    t=T(.09);return np.sin(2*np.pi*(900*t-2500*t*t))*np.exp(-t*70)+.35*rng.standard_normal(len(t))*np.exp(-t*500)
def key():
    t=T(.04);return sosfilt(butter(2,[1200,5000],'band',fs=SR,output='sos'),rng.standard_normal(len(t)))*np.exp(-t*160)*1.6
def pop(f=520):
    t=T(.14);return np.sin(2*np.pi*(f*t+f*2.2*t*t))*np.exp(-t*32)*np.minimum(1,t*600)
def bell(fs,d=1.3,s=.085):
    x=np.zeros(int((d+s*len(fs))*SR))
    for i,f in enumerate(fs):
        t=T(d);y=(np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*6))*np.exp(-t*4.5)*np.minimum(1,t*300);j=int(i*s*SR);x[j:j+len(y)]+=y
    return x
def off():
    t=T(.38);f=np.interp(t,[0,.3],[620,210]);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*np.minimum(1,t*400)
def thud():
    t=T(.5);f=45+70*np.exp(-t*22);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)
W=whoosh();put(0,thud(),.3);put(0,pop(420),.13)
for i in range(6):put(.12+i*.09,pop(480+i*60),.05,(-1)**i*.5)
put(4.25,off(),.12)
for t in (5.45,10.72,15.42,22.82,28.6,35.42):put(t,W,.085)
for t in (13.55,18.35,20.35,28.0):put(t,whoosh(.4,200,1500),.04)
put(16.8,whoosh(1.2,250,1200),.035)
for t in (6.95,12.95,14.45,20.85,24.85,36.1,36.85):put(t,tap(),.24)
for i in range(13):put(7.68+i*.0654,key(),.07+.02*rng.random(),.2*rng.uniform(-1,1))
for t in (9.5,13.75,18.65,23.7):put(t,pop(700),.06)
put(20.95,off(),.17);put(20.95,thud(),.28)
put(26.4,pop(600),.08);put(27.72,bell([659.3,880,1318.5]),.07)
put(29.1,pop(500),.06);put(31.2,off(),.08);put(32.5,pop(560),.06)
for i in range(3):put(33.5+i*.15,pop(620+i*80),.05,(i-1)*.4)
put(36.12,bell([880,1174.7],.8),.05);put(36.88,bell([987.8,1318.5],.8),.05)
put(38.35,W,.09);put(38.5,thud(),.3)
for i in range(7):put(38.45+i*.06,pop(380+i*55),.05,(i-3)*.2)
put(39.15,bell([440,659.3,880,1318.5],1.6,.07),.06)
import sys
mix=np.stack([vo,vo],1)*1.9+fx
f=int(.35*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]
np.save('mix.npy',mix)
p=subprocess.run('ffmpeg -v error -y -f f32le -ar 48000 -ac 2 -i - pre.wav'.split(),input=mix.astype(np.float32).tobytes());
