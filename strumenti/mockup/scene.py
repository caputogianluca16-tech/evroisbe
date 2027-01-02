import sys; sys.path.insert(0,'/home/claude/mk'); from base import *
import bmesh
def box(w,h,d,m,pos,rot=(0,0,0),uvf=None):
    """parallelepipedo: larghezza x, altezza z, profondita y; materiali per faccia {'+y','-y','+x','-x','+z','-z'} con uv pieni"""
    me=bpy.data.meshes.new('b'); bm=bmesh.new(); uv=bm.loops.layers.uv.new(); x,y,z=w/2,d/2,h/2
    F={'-y':[(-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z)],'+y':[(x,y,-z),(-x,y,-z),(-x,y,z),(x,y,z)],'-x':[(-x,y,-z),(-x,-y,-z),(-x,-y,z),(-x,y,z)],'+x':[(x,-y,-z),(x,y,-z),(x,y,z),(x,-y,z)],'+z':[(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],'-z':[(-x,y,-z),(x,y,-z),(x,-y,-z),(-x,-y,-z)]}
    ms=[]
    for k,v in F.items():
        q=bm.faces.new([bm.verts.new(p) for p in v]); a=m.get(k) or m['*']
        if a not in ms: ms.append(a)
        q.material_index=ms.index(a)
        for l,c in zip(q.loops,[(0,0),(1,0),(1,1),(0,1)]): l[uv].uv=c
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o); [me.materials.append(a) for a in ms]
    o.location=pos; o.rotation_euler=rot; return o
def pagine(asse='Z',col='#efece4',fitto=34):
    m=mat('pg',lin(col),rug=.9); t=m.node_tree; N=t.nodes.new; L=t.links.new; co=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); n=N('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=3; n.inputs['Scale'].default_value=1
    mp.inputs['Scale'].default_value=tuple(fitto if a==asse else .12 for a in 'XYZ'); L(co.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=.35; mr.inputs[2].default_value=.65; mr.inputs[3].default_value=.68; mr.inputs[4].default_value=1; L(n.outputs[0],mr.inputs[0])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[6].default_value=(*lin(col),1); cb=N('ShaderNodeCombineColor'); [L(mr.outputs[0],cb.inputs[i]) for i in range(3)]; L(cb.outputs[0],mx.inputs[7]); L(mx.outputs[2],t.nodes['Principled BSDF'].inputs['Base Color']); return m
def libro(w,h,sp,cop,dorso,retro,pos,rz=0,rx=0):
    """libro in piedi, copertina verso -y, dorso a sinistra (-x)"""
    P=bpy.data.objects.new('L',None); bpy.context.collection.objects.link(P); pg=pagine('Y'); c=.05; bi=mat('bi',lin('#e9e6de'))
    for o in (box(w,h,c,{'-y':cop,'*':bi},(0,-sp/2+c/2,0)),box(w,h,c,{'+y':retro,'*':bi},(0,sp/2-c/2,0)),box(c,h,sp,{'-x':dorso,'*':bi},(-w/2+c/2,0,0)),box(w-.12,h-.0,sp-2*c,{'*':pg},(-.03,0,0))): o.parent=P
    P.location=(pos[0],pos[1],pos[2]); P.rotation_euler=(rx,0,math.radians(rz)); return P

def evroisbe(k=0,tex='ev_big1.png'):
    pulisci(); mondo((.92,.95,1),.42); piano(cemento('fondo',lin('#b4b0a8'),.13))
    bordo=mat('b',lin('#f2f1ee'),rug=.8); nero=mat('bn',lin('#1b1819'),rug=.8)
    A=mat('A',img=tex,rug=.62); N=mat('N',img='ev_big2.png',rug=.5); C=mat('C',img='ev_carta.png',rug=.8); sp=.05
    foglio(21,29.7,.02,C,bordo,pos=(8.2,-11.0,.0),rot=-10,curva=.25,onda=(.04,.4))
    for j in range(6): foglio(8.5,5.5,sp,N,nero,pos=(5.45+.06*math.sin(j*2.9),3.75+.05*math.cos(j*1.3),.03+j*(sp+.004)),rot=-10+1.2*math.sin(j*2.1)*(j<5),nx=2,ny=2)
    for j in range(16): foglio(8.5,5.5,sp,A,bordo,pos=(-1.9+.05*math.sin(j*2.3),-2.3+.05*math.cos(j*1.7),.06+j*(sp+.004)),rot=11+1.0*math.sin(j*1.9)*(j<15),nx=2,ny=2)
    sole((.80,-.30,-.44),3.9,1.6,(1,.96,.90)); camera((1.1,-15.2,23.2),(1.35,.1,0),56.5,0)

def genealogie(k=0):
    pulisci(); mondo((.90,.94,1),.30); m=cemento('fondo',lin('#cfc9bf'),.10,.25); piano(m,200); w=piano(m,200); w.rotation_euler=(math.radians(90),0,0); w.location=(0,10,0)
    a=mat('g1',img='g1.png',rug=.5); b=mat('g2',img='g2.png',rug=.5); d=mat('d1',img='dorso1.png',rug=.5); g=mat('gr',lin('#a6a6a6'),rug=.5); r=mat('ar',lin('#b64a2c'),rug=.5)
    H=29.7; W=20.9
    libro(W,H,2.9,a,d,g,(-10.6,1.2,H/2),rz=20)
    libro(W,H,1.0,b,r,r,(12.4,-4.6,H/2),rz=-15)
    az=math.radians(50+k); sole((math.cos(az)*.9,math.sin(az)*.9,-.46),4.3,1.4,(1,.95,.88)); camera((3,-92,25),(1.2,0,15.0),62,0)

def infrangere(k=5):
    pulisci(); mondo((.90,.94,1),.36); m=cemento('fondo',lin('#8f8e8b'),.22,.5); t=m.node_tree; pr=t.nodes['Principled BSDF']; l=pr.inputs['Base Color'].links[0].from_socket
    i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(TEX+'crepa.png'); i.extension='EXTEND'; i.image.colorspace_settings.name='Non-Color'; mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.66; t.links.new(l,mx.inputs[6]); t.links.new(i.outputs[0],mx.inputs[7]); t.links.new(mx.outputs[2],pr.inputs['Base Color'])
    bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=.5; bu.inputs['Strength'].default_value=.9; old=pr.inputs['Normal'].links[0].from_socket; t.links.new(i.outputs[0],bu.inputs['Height']); t.links.new(old,bu.inputs['Normal']); t.links.new(bu.outputs[0],pr.inputs['Normal'])
    piano(m,86)
    im=mat('pag',img='inf-%02d.jpg'%(k+1),rug=.55,spec=.35); pg=pagine('Z'); W,H,T=21,29.7,.9; cop=mat('cop',lin('#151515'),rug=.5)
    me=bpy.data.meshes.new('ap'); bm=bmesh.new(); uv=bm.loops.layers.uv.new(); n=90
    def z(u): a=abs(u); s=min(1,a/.20); s=s*s*(3-2*s); return T*(.30+.70*s**.75)+.35*math.sin(min(1,a)*math.pi)*.55
    X=[-1+2*i/(2*n) for i in range(2*n+1)]; su=[[bm.verts.new((x*W,y*H/2,z(x)+.10)) for x in X] for y in(-1,1)]; gi=[[bm.verts.new((x*W,y*H/2,.10)) for x in X] for y in(-1,1)]
    for a in range(2*n):
        q=bm.faces.new([su[0][a],su[0][a+1],su[1][a+1],su[1][a]]); q.smooth=True
        for lo,c in zip(q.loops,[(a/2/n,0),((a+1)/2/n,0),((a+1)/2/n,1),(a/2/n,1)]): lo[uv].uv=c
        bm.faces.new([gi[0][a],gi[0][a+1],su[0][a+1],su[0][a]]).material_index=1; bm.faces.new([gi[1][a+1],gi[1][a],su[1][a],su[1][a+1]]).material_index=1
    for s,e in((0,1),(-1,-1)): bm.faces.new([gi[0][s],su[0][s],su[1][s],gi[1][s]]).material_index=1
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('ap',me); bpy.context.collection.objects.link(o); me.materials.append(im); me.materials.append(pg); c=box(2*W+.5,.1,H+.5,{'*':cop},(0,0,.05))
    for x in(o,c): x.rotation_euler=(0,0,math.radians(-13))
    sole((.78,-.36,-.50),3.9,1.5,(1,.96,.90)); camera((3,-50,67),(.9,-1.0,0),54,0)

def doppia(w,h,sp,A,B,bo,ang):
    me=bpy.data.meshes.new('d'); bm=bmesh.new(); uv=bm.loops.layers.uv.new(); n=14; t=math.tan(math.radians(ang)); X=[w*(i/n-1) for i in range(2*n+1)]
    z=lambda x:.04+t*abs(x)*(.55+.45*abs(x)/w)
    V=[[[bm.verts.new((x,y,z(x)+e)) for x in X] for y in(-h/2,h/2)] for e in(0,sp)]
    for i in range(2*n):
        q=bm.faces.new([V[1][0][i],V[1][0][i+1],V[1][1][i+1],V[1][1][i]]); q.material_index=0 if i<n else 1; q.smooth=True; u=[(i%n)/n,(i%n+1)/n]
        for l,c in zip(q.loops,[(u[0],0),(u[1],0),(u[1],1),(u[0],1)]): l[uv].uv=c
        for a in([V[0][0][i],V[0][0][i+1],V[1][0][i+1],V[1][0][i]],[V[0][1][i+1],V[0][1][i],V[1][1][i],V[1][1][i+1]],[V[0][1][i],V[0][1][i+1],V[0][0][i+1],V[0][0][i]]): bm.faces.new(a).material_index=2
    for i in(0,2*n): bm.faces.new([V[0][0][i],V[1][0][i],V[1][1][i],V[0][1][i]]).material_index=2
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('d',me); bpy.context.collection.objects.link(o); [me.materials.append(m) for m in(A,B,bo)]; return o
def bassi(k=0):
    pulisci(); mondo((.92,.95,1),.40); piano(cemento('fondo',lin('#dcd8cf'),.06,.3),200); bo=mat('b',lin('#efece6'),rug=.8)
    n=lambda i:'fb/'+('copertina' if i==1 else '%03d'%i)+'.jpg'; M={i:mat('f%d'%i,img=n(i),rug=.55) for i in range(2,20)}
    sp=[(2,3),(4,5),(6,7),(8,9),(10,11),(12,13),(14,15),(16,17),(18,19)]; ordine=[0,8,3,5,7,1,6,8,3,2,4,5,5,0,8,1]; P=bpy.data.objects.new('P',None); bpy.context.collection.objects.link(P)
    for y in range(4):
        for x in range(4):
            q=sp[(ordine[y*4+x]+k)%9]; g=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(g); g.parent=P; g.location=((x-1.5)*26.6+(9 if y%2 else -4),(1.5-y)*23.6,.0); g.rotation_euler=(0,0,math.radians(((x*7+y*5+k*3)%5-2)*.35))
            f=doppia(12,21,.10,M[q[0]],M[q[1]],bo,5.5); f.parent=g
    P.rotation_euler=(0,0,math.radians(27))
    sole((.74,-.40,-.54),3.6,1.8,(1,.97,.92)); camera((0,-52,66),(0,1.0,0),62,0)

def wematter(k=0):
    pulisci(); mondo((1,.93,.93),.40); R=mat('fondo',lin('#ff2056'),rug=.75,spec=.2,bump=(3,.10)); piano(R,200); bo=mat('b',lin('#f4f3ef'),rug=.8); ro=mat('r',lin('#f01a4e'),rug=.7)
    C=mat('C',img='wm_carta.png',rug=.8); A=mat('A',img='wm_big1.png',rug=.55); B=mat('B',img='wm_big2.png',rug=.6); U=mat('U',img='wm_busta.png',rug=.8); sp=.05
    foglio(21,29.7,.02,C,bo,pos=(-6.2,-7.6,.0),rot=13,curva=.2,onda=(.04,.4))
    for j in range(10): foglio(8.5,5.5,sp,A,ro,pos=(-3.6+.05*math.sin(j*2.3),-.9+.05*math.cos(j*1.7),.06+j*(sp+.004)),rot=13+1.0*math.sin(j*1.9)*(j<9),nx=2,ny=2)
    for j in range(3): foglio(8.5,5.5,sp,B,bo,pos=(-1.9+.05*math.sin(j*2.3),-8.2+.05*math.cos(j*1.7),.06+j*(sp+.004)),rot=13,nx=2,ny=2)
    telefono(7.3,15.4,mat('sc',img=['wm_tel1.png','wm_tel2.png','wm_tel3.png'][k%3],emis=.95,rug=.15),(7.6,-2.2,.45),13)
    sole((.78,-.32,-.46),3.5,1.6,(1,.97,.93)); camera((2.2,-26,36.5),(1.7,-1.5,0),58,0)
def telefono(w,h,sch,pos,rot):
    nero=mat('tel',lin('#0c0c0e'),rug=.25,spec=.6,metal=.3); P=bpy.data.objects.new('T',None); bpy.context.collection.objects.link(P)
    def tondo(w,h,r,sp,m,z,uvp=False):
        me=bpy.data.meshes.new('t'); bm=bmesh.new(); uv=bm.loops.layers.uv.new(); pt=[]
        for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)): pt+=[(cx+r*math.cos(math.radians(a0+a)),cy+r*math.sin(math.radians(a0+a))) for a in range(0,91,9)]
        q=bm.faces.new([bm.verts.new((x,y,0)) for x,y in pt])
        for l in q.loops: l[uv].uv=(l.vert.co.x/w+.5,l.vert.co.y/h+.5)
        if sp:
            e=bmesh.ops.extrude_face_region(bm,geom=[q]); bmesh.ops.translate(bm,verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,sp)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o); me.materials.append(m); o.location=(0,0,z); o.parent=P
        if sp: b=o.modifiers.new('b','BEVEL'); b.width=.12; b.segments=4; b.limit_method='ANGLE'
    tondo(w,h,1.15,.78,nero,-.39); tondo(w-.42,h-.42,.95,0,sch,.395); P.location=pos; P.rotation_euler=(0,0,math.radians(rot))

def schermo(nome,img,forza):
    """chi guarda vede l'immagine com'e; la stanza riceve piu luce"""
    m=mat(nome,img=img,emis=1,rug=.35); t=m.node_tree; lp=t.nodes.new('ShaderNodeLightPath'); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=forza; mr.inputs[4].default_value=1; t.links.new(lp.outputs['Is Camera Ray'],mr.inputs[0]); t.links.new(mr.outputs[0],t.nodes['Principled BSDF'].inputs['Emission Strength']); return m
def trittico(k=0,tex=('noia.jpg','paura.jpg','pelle.jpg')):
    pulisci(); mondo((.62,.70,.86),.20); m=cemento('muro',lin('#a09da0'),.10,.10,.9); f=cemento('pav',lin('#77747a'),.22,.14,.20); piano(f,400); w=piano(m,400); w.rotation_euler=(math.radians(90),0,0); w.location=(0,40,0)
    H=36; A=27; L=[A*16/9,H*3/4,H*3/4]; g=5; x=-(sum(L)+2*g)/2; bk=mat('bk',lin('#08080a'),rug=.4)
    for t,l,fo in zip(tex,L,(5.5,3.6,2.2)):
        box(l,A if l>40 else H,2.4,{'-y':schermo(t,t,fo),'*':bk},(x+l/2,37.6,26)); x+=l+g
    camera((-62,-46,21),(-3,40,22.0),34.5,0)
def latency(k=0,tex=('lat0.jpg','lat1.jpg','lat2.jpg')):
    pulisci(); mondo((.80,.88,1),.30); piano(cemento('fondo',lin('#8a8783'),.18,.35,.6),200)
    for j,t in enumerate(tex):
        telefono(7.3,15.9,schermo('s%d'%j,t,1.6),(.0+j*1.6,6.6-j*7.9,.45),90-8)
    sole((.78,-.34,-.42),2.2,1.6,(1,.96,.90)); camera((3.2,-24.6,38),(1.6,-2.1,0),56,0)
def cornice(img,w,h,pos,rot,marg=3.2,leg='#121212',pp='#f1efe9'):
    P=bpy.data.objects.new('C',None); bpy.context.collection.objects.link(P); L=mat('le',lin(leg),rug=.45); pas=mat('pp',lin(pp),rug=.9); W,H=w+2*marg,h+2*marg; s=.75; d=2.2
    for o in(box(W,H,.3,{'*':pas},(0,-.4,0)),box(w,h,.12,{'-y':mat(img,img=img,rug=.45,spec=.35),'*':pas},(0,-.52,0)),box(W+2*s,s,d,{'*':L},(0,-d/2+.3,H/2+s/2)),box(W+2*s,s,d,{'*':L},(0,-d/2+.3,-H/2-s/2)),box(s,H,d,{'*':L},(-W/2-s/2,-d/2+.3,0)),box(s,H,d,{'*':L},(W/2+s/2,-d/2+.3,0))): o.parent=P
    P.location=pos; P.rotation_euler=rot; return P
def finestra(): pass
def legami(k=0):
    pulisci(); mondo((.90,.94,1),.34); m=cemento('muro',lin('#cbc6bd'),.06,.10,.95); w=piano(m,500); w.rotation_euler=(math.radians(90),0,0)
    I=['le3.jpg','le1.jpg','le5.jpg','le4.jpg','le6.jpg','le2.jpg']; h=40; L=h*784/1327
    for j in range(5): cornice(I[(j+k-1)%6],L,h,((j-2)*39-4,0,0),(0,0,0))
    sole((.62,.50,-.42),4.3,1.3,(1,.95,.88)); camera((-44,-96,2),(1.5,0,-.3),50,0)

def moholy(k=0):
    pulisci(); mondo((.90,.94,1),.30); m=cemento('muro',lin('#c9c6c0'),.06,.12,.95); p=cemento('pav',lin('#8d8984'),.16,.2,.7); piano(p,400); w=piano(m,400); w.rotation_euler=(math.radians(90),0,0); w.location=(0,12,0)
    I=['fm5.jpg','fm4.jpg','fm3.jpg','fm1.jpg']; R={'fm5.jpg':1333/2000,'fm4.jpg':1605/2000,'fm3.jpg':.8,'fm1.jpg':1526/1907}
    a=I[k%4]; b=I[(k+1)%4]; h1=50; h2=40; an=math.radians(-9)
    cornice(a,h1*R[a],h1,(-20,6.6,29.0*math.cos(an)),(an,0,0),3.5); cornice(b,h2*R[b],h2,(22.5,2.2,23.9*math.cos(an)),(math.radians(-14),0,math.radians(-3)),3.2)
    sole((.70,.42,-.50),4.3,1.4,(1,.95,.88)); camera((-6,-150,34),(1.5,0,25.0),57,0)
if __name__=='__main__':
    a=sys.argv; pc,n=int(a[1]),int(a[2])
    for s in a[3:]: nome,_,k=s.partition(':'); globals()[nome](*( [int(k)] if k else [])); scatta(f'/home/claude/mk/v_{nome}{k}.png',pc=pc,n=n)
