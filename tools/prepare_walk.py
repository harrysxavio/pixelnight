"""Bake clean in-betweens from registered sprites. No optical flow in game."""
from pathlib import Path
import sys
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]/'web/assets'
y,x = np.mgrid[:80,:80].astype('float32')
cv2.setNumThreads(1)


# Rear paw, hip, half reach, lift and tail/wing amplitude in sprite pixels.
RIG = dict(hero=(40,55,14,6,3),rumbar=(42,63,7,3,2),
           tizara=(43,60,8,4,5),luma=(40,69,5,3,4))


def sample(im,u,v):
    return cv2.remap(im,u.astype('float32'),v.astype('float32'),cv2.INTER_NEAREST)


def pose(name,im,t):
    # Counterphase the cape/tail and planted foot. Do not morph the face.
    if name=='velaria':
        wing=np.clip((45-x)/21,0,1)*np.clip((76-y)/12,0,1)
        return sample(im,x+wing*2*np.sin(t),y+2*np.sin(t)+wing*(8*np.cos(t)-3))
    split,hip,reach,lift,amp=RIG[name]
    gait=(1-np.cos(t))/2
    hipWeight=np.clip((y-hip)/(77-hip),0,1)
    tail=np.clip((29-x)/22,0,1)*np.clip((hip-y)/7,0,1)
    bob=np.sin(t*2)*1.3*np.clip((hip-y)/8,0,1)
    out=sample(im,x+tail*amp*np.sin(t),y+tail*amp*np.cos(t)+bob)
    out[y>=hip]=0
    for side in [-1,1]:
        leg=im.copy()
        leg[((x-split)*side<0)|(y<hip)]=0
        dy=lift*max(0,side*np.sin(t))*hipWeight
        limb=sample(leg,x+side*reach*gait*hipWeight,y+dy)
        out[limb[:,:,3]>0]=limb[limb[:,:,3]>0]
    return out


def walk(name):
    source=np.asarray(Image.open(ROOT/(name+'.png')).convert('RGBA'))
    poses=np.split(source,8,axis=1)[2:6]
    key=poses[1 if name=='velaria' else 0]
    frames=[pose(name,key,k*np.pi/8) for k in range(16)]
    assert len({f.tobytes() for f in frames})==16,name
    # Include the last-to-first seam when measuring silhouette displacement.
    def jumps(seq):
        return [np.sum((a[:,:,3]>0)!=(b[:,:,3]>0)) for a,b in zip(seq,seq[1:]+seq[:1])]
    print(name,'peak silhouette change',max(jumps(poses)),'->',max(jumps(frames)), 'loop',jumps(frames)[-1])
    assert max(jumps(frames)) < max(jumps(poses))
    out=Image.fromarray(np.concatenate(frames,axis=1))
    path=ROOT/(name+'-walk.png')
    if '--check' in sys.argv:
        assert Image.open(path).tobytes()==out.tobytes()
    else:
        out.save(path)


for actor in ['hero','rumbar','tizara','velaria','luma']:walk(actor)
