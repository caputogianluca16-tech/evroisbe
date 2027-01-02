import json,os,sys
from PIL import Image
R='/home/claude/evroisbe/'; C={'EVROISBE: identità visiva':('evroisbe','v_evroisbe.png'),"Genealogie dell'instabilità":('genealogie-dellinstabilita','v_genealogie.png'),'Infrangere il cemento':('infrangere-il-cemento','v_infrangere.png'),'Franco Bassi':('franco-bassi','v_bassi.png'),'We Matter':('we-matter','v_wematter.png'),'Noia, Paura, Pelle':('noia-paura-pelle','v_trittico.png'),'Legàmi':('legami','v_legami.png'),'László Moholy-Nagy: dare forma alla luce':('fotomontaggi','v_moholy.png'),'latency':('latency','v_latency.png'),'Störungsbild':('storungsbild','mano43.jpg')}
V={'EVROISBE: identità visiva':'evroisbe',"Genealogie dell'instabilità":'genealogie','Infrangere il cemento':'infrangere','Franco Bassi':'bassi','We Matter':'wematter','Noia, Paura, Pelle':'trittico','Legàmi':'legami','László Moholy-Nagy: dare forma alla luce':'moholy','latency':'latency'}
p=R+'contenuti/lavori.json'; d=json.load(open(p,encoding='utf8')); vecchi=[]
for l in d['progetti']:
    t=l['titolo']
    if t not in C: continue
    cart,f=C[t]; o=f'immagini/{cart}/copertina-oggetto.webp' if f[0]=='v' else f'immagini/{cart}/copertina-mano.webp'
    Image.open('/home/claude/mk/'+f).convert('RGB').save(R+o,quality=86,method=6); n='/'+o
    if l['copertina']!=n: vecchi.append(l['copertina']); l['copertina']=n
    if 'video' in sys.argv and t in V:
        m=f'video/anteprime/{V[t]}-oggetto.mp4'; assert os.path.exists(R+m),m
        if l.get('anteprima_video') and l['anteprima_video']!='/'+m: vecchi.append(l['anteprima_video'])
        l['anteprima_video']='/'+m
    print(t,os.path.getsize(R+o)//1024,'KB',l['copertina'],l.get('anteprima_video'))
json.dump(d,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=2); open(p,'a').write('\n'); print('non più usati:',vecchi)
