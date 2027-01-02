import cv2,json,numpy as np,os
Q=json.load(open('quad.json')); W,H=1024,768
li=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); sr=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,1e-6,None)**(1/2.4)-.055)
rd=lambda f:cv2.imread(f)[...,:3].astype(np.float64)/255
def tira(im,q,ss=2):
    h,w=im.shape[:2]; M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(q)*ss)
    f=max(1,w/(np.hypot(*(np.subtract(q[1],q[0])))*ss)); im=cv2.GaussianBlur(im,(0,0),max(.01,.45*f)) if f>1.1 else im
    return cv2.resize(cv2.warpPerspective(im,M,(W*ss,H*ss),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),(W,H),interpolation=cv2.INTER_AREA)
B=li(rd('base_latency.png')); M=li(rd('masc_latency.png')).mean(2); n,lab=cv2.connectedComponents((M>.02).astype(np.uint8)); 
cen=[np.mean(q,0) for q in Q['latency']]; ms=[]
for c in cen:
    l=lab[int(np.clip(c[1],0,H-1)),int(np.clip(c[0],0,W-1))]; ms.append(M*(lab==l))
for i in range(48):
    o=B.copy()
    for j in range(3):
        t=li(np.clip(tira(rd(f'tex/an/la{max(0,i-j*6)}.jpg'),Q['latency'][j]),0,1)); o+=t*ms[j][...,None]
        g=(t*ms[j][...,None]).mean((0,1))*3; o+=g*cv2.GaussianBlur(ms[j],(0,0),34)[...,None]*(1-sum(ms))[...,None]*B*1.2
    cv2.imwrite(f'an/latency_{i:03d}.png',(255*np.clip(sr(o),0,1)+.5).astype(np.uint8))
B=li(rd('base_evroisbe.png')); q=Q['evroisbe'][0]; f=li(np.array([233/255]*3))
for i in range(10):
    a=rd(f'tex/posa{i}.png'); mk=np.zeros(a.shape[:2]); mk[300:1000,120:1880]=1; k=tira(mk,q)[...,None]; t=li(np.clip(tira(a,q),0,1)); t=np.where(k>.5,t,f); m=cv2.fillConvexPoly(np.zeros((H*4,W*4),np.float32),(np.float32(q)*4).astype(np.int32),1); m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)[...,None]
    o=B*(1-m)+m*B*np.clip(t/f,0,1); cv2.imwrite(f'an/evroisbe_{i:03d}.png',(255*np.clip(sr(o),0,1)+.5).astype(np.uint8))
