import sys,os
from PIL import Image
import numpy as np
def bbox(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(int)
    h,w,_=im.shape
    left=im[:, :4].mean(axis=1,keepdims=True); right=im[:, -4:].mean(axis=1,keepdims=True)
    xs=np.linspace(0,1,w)[None,:,None]
    bg=left*(1-xs)+right*xs
    d=np.abs(im-bg).sum(axis=2)>90
    rows=np.where(d.mean(axis=1)>0.3)[0]; cols=np.where(d.mean(axis=0)>0.3)[0]
    return w,h,(cols.min(),rows.min(),cols.max()+1,rows.max()+1) if len(rows) and len(cols) else None
if __name__=="__main__":
  for p in sys.argv[1:]:
    print(os.path.basename(p), bbox(p))
