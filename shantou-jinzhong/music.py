"""Original 28-bar score. No sound fonts, recordings, or downloaded samples."""
from pathlib import Path
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io.wavfile import write
import subprocess, shutil
from functools import lru_cache
rate=44100
length=84
rng=np.random.default_rng(1877)
tape=np.zeros((int((length+7)*rate),2),np.float32)
tau=2*np.pi
def hz(note): return 440*2**((note-69-2)/12)
def panadd(start,wave,level,p):
    loc=round(start*rate)
    if loc<0:wave=wave[-loc:];loc=0
    n=min(len(tape)-loc,len(wave))
    for ch,pan in enumerate([.5-.44*p,.5+.44*p]):tape[loc:loc+n,ch]+=wave[:n]*(level*pan**.5)
@lru_cache(None)
def piano(note,soft):
    t=np.arange(0,4.3,1/rate)
    f=hz(note)
    y=np.zeros_like(t)
    for k,a in enumerate([1,.49,.268,.134,.083,.047,.025,.016,.009],1):
        d=tau*k*f*(1+.000093*k*k)*t
        fade=np.exp(-t*(.68+.145*k+f*.00074))*(.66+.34*np.exp(-8*t))
        y+=a*(.74 if soft and k>1 else 1)*fade*(np.sin(d)+.27*np.sin(d*1.0029+.07))
    y+=.036*np.exp(-t*21)*rng.normal(size=len(t))
    y*=np.minimum(t/.013,1)*np.minimum((t[-1]-t)/.22,1)
    return y.astype('f')
def key(at,n,d,vol=.45,pan=0,soft=False):
    clip=piano(n,soft)[:int((d+.64)*rate)].copy()
    r=min(int(.6*rate),len(clip))
    clip[-r:]*=.5+.5*np.cos(np.linspace(0,np.pi,r))
    panadd(at,clip,vol,pan)
def pad(at,notes,gain):
    t=np.arange(0,4.91,1/rate)
    env=np.clip(np.minimum(t/1.47,(4.9-t)/2.38),0,1)**1.47
    for j,n in enumerate(notes):
        f=hz(n);phase=tau*f*t+.084*np.sin(tau*4.72*t)
        snd=(np.sin(phase)+.45*np.sin(phase*.997+.4)+.43*np.sin(phase*1.004+.68)+.21*np.sin(2*phase)+.125*np.sin(3*phase))
        panadd(at,snd*env,gain,-.61 if j%2 else .64)
def bell(at,n,level):
    t=np.arange(0,5,1/rate)
    s=sum(a*np.sin(tau*hz(n)*k*t)*np.exp(-t*(.53+.32*k)) for k,a in [(1,.88),(2.003,.45),(2.799,.29),(4.154,.16),(5.448,.13)])
    panadd(at,s*np.clip(t/.009,0,1),level,.27)
# Two bars per shot, at 80 beats per minute.
chords={
 'G':(43,50,55,59,62,69),'D':(42,50,57,62,66,69),'Em':(40,47,55,59,62,67),
 'C':(36,43,52,55,62,67),'Am':(45,52,57,60,64,69),'Bm':(47,54,59,62,66,71),
 'Ds':(38,45,52,57,62,67),'G6':(43,50,55,59,64,69)}
seq='G C G D Em C G D Am Em C Ds G Bm C D Em Bm C D Am Ds G6 Em C D G G'.split()
lead=[
 [(2,74),(3,71)],[(0,69),(1.5,67),(2.5,62)],
 [(0,67),(1.5,69),(2,71),(3,74)],[(0,69),(2,66),(3,69)],
 [(0,71),(1.5,74),(2,76),(3,71)],[(0,67),(2.5,64),(3,67)],
 [(0,62),(1,67),(2,71),(2.5,69)],[(0,69),(2.5,66),(3,62)],
 [(0,64),(1.5,67),(2,69),(3,72)],[(0,71),(1.5,67),(2,64)],
 [(0,67),(1.5,69),(2.5,72),(3,76)],[(0,74),(2.5,69),(3,71)],
 [(0,74),(1.5,79),(2.5,78),(3,74)],[(0,71),(2,69),(3,66)],
 [(0,67),(1,71),(1.5,72),(2,76),(3.5,74)],[(0,69),(1,66),(2,62),(3,69)],
 [(0,71),(1.5,74),(2,76),(3,79)],[(0,78),(1,74),(2.5,71),(3,69)],
 [(0,67),(1,72),(2,76),(2.5,79),(3.5,81)],[(0,78),(1.5,74),(2,69),(3,74)],
 [(0,76),(1.5,72),(2,69),(3,67)],[(0,69),(1.5,74),(2,76),(3,78)],
 [(0,79),(1.5,74),(2,71),(3,69)],[(0,71),(2,67),(3,64)],
 [(0,67),(1.5,72),(2,71),(3,67)],[(0,66),(1,69),(2.5,74),(3,69)],
 [(0,67),(2,62),(3,59)],[(0,55)]]
seq[:12]=['G','C','G','D','Em','C','G','D','C','G','D','G']
motif=[(74, 79, 76), (74, 72, 69), (71, 74, 79), (76, 69, 66), (67, 71, 74, 76), (79, 74, 72), (71, 67, 62), (69, 74, 78), (79, 76, 72), (71, 74, 69), (66, 69, 74), (71, 67)]
for j,notes in enumerate(motif):
    beats=([0,1.5,2.5] if j%2==0 else [0,1,3]) if len(notes)==3 else [0,1,2,3] if len(notes)==4 else [0,1.5]
    lead[j]=list(zip(beats,notes))
for i,c in enumerate(seq):
    at=i*3+.035;notes=chords[c]
    power=.69 if i<2 else .85 if i<12 else 1 if i<24 else .75
    pad(at-.65,[notes[0],notes[2],notes[3],notes[4]],.052*power)
    key(at,notes[0],2.64,.27*power,-.26,True)
    rhythm=([1,2,3,4,5,4,3] if i%2==0 else [1,3,2,4,3,2,1])
    for k,b in enumerate(rhythm):
        if i in [11,27] or (i<2 and k%2) or (i in [8,9,24,25,26] and k in [3,6]): continue
        key(at+.375*(k+1)+rng.uniform(-.016,.016),notes[b],.82,.126*power*rng.uniform(.77,1.1),-.5 if k%2 else .37,True)
    for j,(beat,pitch) in enumerate(lead[i]):
        d=((lead[i][j+1][0] if j+1<len(lead[i]) else 4.33)-beat)*.75
        key(at+beat*.75+.025,pitch,d,.34*power*rng.uniform(.9,1.06),.14)
        if i>=12 and i<=24 and j==0:key(at+beat*.75+.05,pitch-12,d,.106,-.25,True)
for a,n in [(0.03,74),(1.54,74),(2.32,83),(18.07,86),(36.03,79),(48.07,83),(60.05,81),(66.05,86),(72.09,79),(78.07,74),(79.56,71),(81,67)]:bell(a,n,.114)
# Surrounding air and a few synthetic morning chirps.
for a in [2.76,3.11,7.32,13.53,15.01,35.94,36.28,38.17]:
    t=np.arange(0,.24,1/rate);f=1900+620*np.sin(t*15)+220*np.sin(t*33)
    panadd(a,np.sin(tau*np.cumsum(f)/rate)*np.sin(np.pi*t/.24)**3,.017,rng.uniform(-.83,.77))
# Low, slowly modulated air and surf. Local synthesis only.
for direction,offset in [(-.66,0),(.68,1.75)]:
    t=np.arange(0,length,1/rate)
    noise=rng.standard_normal(len(t)).astype('f')
    wash=sosfilt(butter(2,(165,1950),fs=rate,btype='bandpass',output='sos'),noise)
    envelope=np.clip((np.cos(t*.79+offset)*.25+.55+np.sin(t*.211)*.14),0,1)
    panadd(0,wash*envelope*np.minimum(1,t/.5),0.029,direction)
for k in range(2):
    dry=tape[:,k]
    t=np.arange(0,2.8,1/rate)
    ir=rng.standard_normal(len(t))*np.exp(-3.05*t)*np.minimum(1,t/.028)
    ir=sosfilt(butter(2,5200,fs=rate,output='sos'),ir);ir=ir/(np.linalg.norm(ir)+1e-9)
    wet=fftconvolve(dry,ir.astype('f'))[:len(dry)]
    dry+=.287*wet
    dry[int(rate*.38):]+=tape[:-int(rate*.38),1-k]*.092
tape=tape[:rate*length]
tape[-rate*3:]*=(np.cos(np.linspace(0,np.pi,rate*3))[:,None]+1)*.5
tape=np.tanh(tape*1.04)
tape=tape/np.max(abs(tape))*.88
root=Path(__file__).resolve().parent
out=root/'checks';out.mkdir(exist_ok=True)
write(out/'score.wav',rate,(tape*32767).astype('int16'))
print('duration',len(tape)/rate,'RMS',20*np.log10(np.std(tape)))
if not shutil.which('ffmpeg'):
    import imageio_ffmpeg
    ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
else:ffmpeg='ffmpeg'
subprocess.run([ffmpeg,'-y','-loglevel','error','-i',str(out/'score.wav'),'-codec:a','libmp3lame','-b:a','144k',str(out/'score.mp3')],check=True)
