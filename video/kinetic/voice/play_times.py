"""
The chosen take under the film "Don't read this" (run in video/kinetic): a few word times set right by the loudness of
the take, and two longer rests, for "You looked!" and for the sea of "one more second".
"""
import json
import sys

import numpy as np
import soundfile as sf

SRC = sys.argv[1]  # what finish.py made, without .wav
LEAD=.34
w=json.load(open(SRC + ".words.json"))
def put(i,a,b=None): w[i][1]=a; w[i][2]=b or w[i][2]
put(19,8.56,8.78); put(20,8.80,9.14); put(58,22.44,22.86); put(59,22.92,23.26); put(64,24.21,24.90)
x,sr=sf.read(SRC + ".wav",dtype="float32"); x=x if x.ndim==1 else x.mean(1)
for at,more in ((22.15,.28),(9.46,.52)):
    k=int(at*sr); print("level there",20*np.log10(np.abs(x[k-200:k+200]).max()+1e-7)); f=int(.01*sr)
    a,b=x[:k].copy(),x[k:].copy(); a[-f:]*=np.linspace(1,0,f); b[:f]*=np.linspace(0,1,f)
    x=np.concatenate([a,np.zeros(int(more*sr),np.float32),b]); w=[[t,p+more,q+more] if p>at else [t,p,q] for t,p,q in w]
x=np.concatenate([np.zeros(int(LEAD*sr),np.float32),x]); sf.write("voice/play.wav",x,sr,subtype="PCM_16")
json.dump([[t,round(p+LEAD,3),round(q+LEAD,3)] for t,p,q in w],open("voice/play.words.json","w"),indent=0); print(len(w),w[-1],len(x)/sr)
