# il biglietto vero, con la sagoma che balla attorno alle lettere ferme
import re
from playwright.sync_api import sync_playwright
h=open('/home/claude/evroisbe/index.html',encoding='utf8').read(); L=[re.search(rf'id="evro-l{i}" d="([^"]+)"',h).group(1) for i in range(1,9)]
import math
S=[(-20,14,-6,1),(-9,9,-4,1),(-20,24,-4,1),(-6,-2,-2,1.05),(9,17,-5,1),(12,9,3,1),(10,22,-6,1),(15,13,6,1)]
W,H=2008,1299; from PIL import Image
i=Image.open('tex/ev_big1.png').convert('RGB'); fondo='#%02x%02x%02x'%i.getpixel((30,30)); import numpy as np; a=np.asarray(i.convert('L')); ys,xs=np.where(a<120); print(fondo,xs.min(),xs.max(),ys.min(),ys.max()); nero='#%02x%02x%02x'%tuple(int(v) for v in np.asarray(i)[a<60].mean(0))
def let(k,fill,stroke,sw,p):
    o=''
    for j,d in enumerate(L):
        x,y,r,s=S[j]
        if p:
            t=p*2*math.pi/10; x,y=x*math.cos(t)-y*math.sin(t)*.9,(x*math.sin(t)*.55+y*math.cos(t)); r=r*math.cos(t)+5*math.sin(t*1+j*1.7)
        t=f'translate({x}px,{y}px) rotate({r}deg) scale({s})' if k else 'none'
        o+=f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="miter" style="transform:{t}"/>'
    return o
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_page(viewport={'width':W,'height':H})
    sc=1.23; 
    for p in range(10):
        c=f'<g transform="translate({W/2-7} {H/2-13}) scale({sc}) translate(-594 -89)">{let(1,"none",nero,5.2,p)}{let(0,fondo,fondo,11,0)}{let(0,nero,"none",0,0)}</g>'
        g.set_content(f'<body style="margin:0;background:{fondo}"><svg width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg"><style>path{{transform-box:fill-box;transform-origin:50% 50%}}</style>{c}</svg>'); g.screenshot(path=f'tex/posa{p}.png')
    b.close()
