"""Our own soft cloth in warm colours, as if photographed close up: for the inside of letters."""
import sys
import numpy as np
from PIL import Image, ImageFilter
W,H=1920,1080
r=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 4)
def noise(n,seed):
    g=np.random.default_rng(seed).random((n[1]+3,n[0]+3)).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((W,H),Image.BICUBIC),np.float32)-.5
y,x=np.mgrid[0:H,0:W].astype(np.float32); x/=H; y/=H
s=int(r.integers(1e6))
a=noise((5,3),s); b=noise((6,4),s+1); d=noise((9,5),s+2)
u=(x*.9+y*1.1)*.62+.55*a+.06*d; v=(x*1.1-y*.7)*.6+.5*b
h=.62*np.sin(2*np.pi*(2.3*u+.42*np.sin(2*np.pi*.6*v)))+.16*np.sin(2*np.pi*(4.3*u+1.3*v+.4*b))
gy,gx=np.gradient(h*.075*H)
n=np.stack([-gx,-gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
L=np.array([-.55,-.62,.56]); L/=np.linalg.norm(L); hv=L+[0,0,1]; hv/=np.linalg.norm(hv)
dif=np.clip((n@L),0,1); sp=np.clip(n@hv,0,1)**26; rim=(1-n[...,2])**1.6
ramp=np.array([[78,14,38],[196,38,52],[246,96,52],[255,142,66],[255,186,120]],np.float32); t=np.clip(.12+.95*dif+.10*h,0,1)*4
i=np.minimum(t.astype(int),3); f=(t-i)[...,None]; col=ramp[i]*(1-f)+ramp[i+1]*f
col=col+sp[...,None]*np.array([40,52,60])+rim[...,None]*np.array([30,-6,46])
Image.fromarray(np.clip(col,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).save(sys.argv[1],quality=92)
