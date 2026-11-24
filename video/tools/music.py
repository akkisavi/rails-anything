# Synthesizes the background bed + sfx (click, whoosh, chime). Usage: python music.py <assets dir> <seconds>
import numpy as np, soundfile as sf, sys
out=sys.argv[1]; SR=48000; DUR=float(sys.argv[2]); rng=np.random.default_rng(7)
import os; os.makedirs(out+'/sfx', exist_ok=True)
def midi(n): return 440*2**((n-69)/12)
def pluck(f,dur=1.6,amp=.3):
    N=int(SR/f); buf=rng.uniform(-1,1,N); n=int(dur*SR); y=np.zeros(n)
    for i in range(n):
        y[i]=buf[i%N]; buf[i%N]=.5*(buf[i%N]+buf[(i+1)%N])*.996
    return y*amp*np.exp(-np.arange(n)/SR*2.2)
cache={}
def P(n):
    if n not in cache: cache[n]=pluck(midi(n))
    return cache[n]
L=int(DUR*SR); mix=np.zeros(L); pad=np.zeros(L)
bpm=96; beat=60/bpm; e=beat/2
chords=[[48,55,59,64,67],[45,52,57,60,64],[41,48,53,57,64],[43,50,55,59,62]]  # Cmaj7 Am7 Fmaj7 G
t=0.0; bar=0
while t<DUR-2:
    ch=chords[bar%4]; pat=[1,2,3,4,3,2,4,3]
    for k,idx in enumerate(pat):
        s=int((t+k*e)*SR); y=P(ch[idx]+12)*(.55 if k%2 else .8)
        m=min(len(y),L-s); 
        if m>0: mix[s:s+m]+=y[:m]
    # pad
    s=int(t*SR); n=min(int(4*beat*SR),L-s); tt=np.arange(n)/SR
    env=np.minimum(1,tt/0.8)*np.minimum(1,(4*beat-tt)/0.8)
    for nn in ch[:3]: pad[s:s+n]+=.05*np.sin(2*np.pi*midi(nn)*tt)*env
    # soft kick-ish on beat 1
    kn=int(.25*SR); kt=np.arange(kn)/SR
    if s+kn<L: mix[s:s+kn]+=.25*np.sin(2*np.pi*(55+60*np.exp(-kt*30))*kt)*np.exp(-kt*14)
    t+=4*beat; bar+=1
y=mix+pad
fade=np.ones(L); fi=int(1.5*SR); fo=int(3*SR); fade[:fi]=np.linspace(0,1,fi); fade[-fo:]=np.linspace(1,0,fo)
y=y*fade; y=y/np.max(np.abs(y))*.6
sf.write(out+'/music.wav',y.astype(np.float32),SR)
# sfx
n=int(.06*SR); tt=np.arange(n)/SR
click=(rng.uniform(-1,1,n)*np.exp(-tt*120)*.5+np.sin(2*np.pi*2200*tt)*np.exp(-tt*90)*.4)
sf.write(out+'/sfx/click.wav',(click*.8).astype(np.float32),SR)
n=int(.7*SR); tt=np.arange(n)/SR; nz=rng.uniform(-1,1,n)
# simple moving-average lowpass sweep
w=np.convolve(nz,np.ones(24)/24,'same'); env=np.sin(np.pi*tt/.7)**2
sf.write(out+'/sfx/whoosh.wav',(w*env*1.2).astype(np.float32),SR)
n=int(1.4*SR); tt=np.arange(n)/SR
ch=np.sin(2*np.pi*midi(84)*tt)*np.exp(-tt*4)*.4
d=int(.12*SR); ch2=np.zeros(n); ch2[d:]=np.sin(2*np.pi*midi(88)*tt[:n-d])*np.exp(-tt[:n-d]*3.5)*.4
sf.write(out+'/sfx/chime.wav',((ch+ch2)*.8).astype(np.float32),SR)
print('ok')
