# À lancer après preparer_bonnet.py (python du système) : laine blanc crème au lieu de bleutée, et pelote grise que js/tricot.js colorie.
from PIL import Image; import numpy as np, sys
import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/'; D=R+'images/tricot/'
def creme(n):
    im=Image.open(D+n).convert('RGBA'); a=np.asarray(im).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.clip((b-r+6)/14,0,1)[...,None]; L=(a[...,:3]@[.3,.59,.11])[...,None]; L=np.clip((L-40)*1.22+40,0,255); c=L*np.array([1.03,.985,.89]); a[...,:3]=np.clip(a[...,:3]*(1-m)+c*m,0,255)
    Image.fromarray(a.astype('uint8')).save(D+n,quality=88)
for n in ['laine-brute.webp','bobine-1.webp','bobine-2.webp','bobine-3.webp']: creme(n)
im=Image.open(R+'images/icones/pelote.png').convert('RGBA'); a=np.asarray(im).astype(float); L=a[...,:3]@[.3,.59,.11]; v=L[a[...,3]>200]; lo,hi=np.percentile(v,2),np.percentile(v,98); L=np.clip((L-lo)/(hi-lo),0,1)*150+105
a[...,:3]=L[...,None]; 
# la pelote seule, sans le fil qui dépasse : les colonnes hautes, puis un disque
A=a[...,3]>120; h=A.sum(0); k=np.where(h>h.max()*.25)[0]; x0,x1=k[0],k[-1]; ys=np.where(A[:,x0:(x0+x1)//2].any(1))[0]; y0,y1=ys[0],ys[-1]; r=max(x1-x0,y1-y0)/2+3; cx,cy=(x0+x1)/2,(y0+y1)/2; Y,X=np.mgrid[:a.shape[0],:a.shape[1]]
a[...,3]*=np.clip(r-np.hypot(X-cx,Y-cy),0,1); o=Image.fromarray(a.astype('uint8')).crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((180,180),Image.LANCZOS); o.save(D+'pelote.webp',quality=86)
