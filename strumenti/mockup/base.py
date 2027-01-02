# oggetti, luce e camera per i mockup delle copertine: materiali veri, una luce di taglio, ombre morbide
import bpy,math,os,sys,time
from mathutils import Vector
TEX='/home/claude/mk/tex/'
def pulisci():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=5; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=2; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.caustics_reflective=c.caustics_refractive=False
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('m'); s.world=w; w.use_nodes=True; return s
def mondo(col,f):
    n=bpy.context.scene.world.node_tree.nodes['Background']; n.inputs[0].default_value=(*col,1); n.inputs[1].default_value=f
def lin(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
def mat(nome,col=None,img=None,rug=.7,spec=.3,bump=None,emis=0,metal=0,vernice=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Roughness'].default_value=rug; p.inputs['Specular IOR Level'].default_value=spec; p.inputs['Metallic'].default_value=metal
    if vernice: p.inputs['Coat Weight'].default_value=vernice; p.inputs['Coat Roughness'].default_value=.12
    if col is not None: p.inputs['Base Color'].default_value=(*col,1)
    if img:
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(img if img.startswith('/') else TEX+img,check_existing=True); i.interpolation='Cubic'; i.extension='EXTEND'
        if emis: t.links.new(i.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emis; p.inputs['Base Color'].default_value=(0.01,0.01,0.01,1)
        else: t.links.new(i.outputs[0],p.inputs['Base Color'])
    if bump:
        sc,fo=bump; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=6; co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],n.inputs['Vector'])
        b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=fo; b.inputs['Distance'].default_value=.02; t.links.new(n.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal'])
    return m
def cemento(nome,col,contrasto=.18,scala=1.0,rug=.85):
    """superficie minerale: macchie larghe, grana fine, qualche poro"""
    m=mat(nome,col,rug=rug,spec=.2); t=m.node_tree; p=t.nodes['Principled BSDF']; N=t.nodes.new; L=t.links.new
    co=N('ShaderNodeTexCoord'); a=N('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=.55*scala; a.inputs['Detail'].default_value=9; a.inputs['Roughness'].default_value=.62; b=N('ShaderNodeTexNoise'); b.inputs['Scale'].default_value=26*scala; b.inputs['Detail'].default_value=5
    for x in(a,b): L(co.outputs['Object'],x.inputs['Vector'])
    mi=N('ShaderNodeMix'); mi.data_type='FLOAT'; mi.inputs[0].default_value=.28; L(a.outputs[0],mi.inputs[2]); L(b.outputs[0],mi.inputs[3])
    mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=.32; mr.inputs[2].default_value=.68; mr.inputs[3].default_value=1-contrasto; mr.inputs[4].default_value=1+contrasto*.55; L(mi.outputs[0],mr.inputs[0])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[6].default_value=(*col,1); cb=N('ShaderNodeCombineColor'); [L(mr.outputs[0],cb.inputs[i]) for i in range(3)]; L(cb.outputs[0],mx.inputs[7]); L(mx.outputs[2],p.inputs['Base Color'])
    bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.22; bu.inputs['Distance'].default_value=.02; L(b.outputs[0],bu.inputs['Height']); L(bu.outputs[0],p.inputs['Normal']); return m
def piano(m,dim=60,z=0):
    bpy.ops.mesh.primitive_plane_add(size=dim,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(m); return o
def foglio(w,h,sp,fronte,lato,retro=None,pos=(0,0,0),rot=0,curva=0,nx=24,ny=24,raggio=0,onda=(0,0)):
    """un foglio con spessore: il fronte in alto (+z). curva = quanto si alza agli angoli"""
    import bmesh
    me=bpy.data.meshes.new('f'); bm=bmesh.new(); uv=bm.loops.layers.uv.new()
    def z(x,y): u=x/w*2; v=y/h*2; return curva*(abs(u)**3*.5+abs(v)**3*.5)+onda[0]*math.sin(u*2.1+onda[1])*math.cos(v*1.3+onda[1]*.7)+abs(onda[0])
    G=[[[bm.verts.new((w*(i/nx-.5),h*(j/ny-.5),z(w*(i/nx-.5),h*(j/ny-.5))+k*sp)) for i in range(nx+1)] for j in range(ny+1)] for k in(0,1)]
    def f(vs,mi,uvs):
        q=bm.faces.new(vs); q.material_index=mi; q.smooth=mi!=1
        for l,c in zip(q.loops,uvs): l[uv].uv=c
    for j in range(ny):
        for i in range(nx):
            c=[(i/nx,j/ny),((i+1)/nx,j/ny),((i+1)/nx,(j+1)/ny),(i/nx,(j+1)/ny)]
            f([G[1][j][i],G[1][j][i+1],G[1][j+1][i+1],G[1][j+1][i]],0,c); f([G[0][j+1][i],G[0][j+1][i+1],G[0][j][i+1],G[0][j][i]],2,[(1-c[3][0],c[3][1]),(1-c[2][0],c[2][1]),(1-c[1][0],c[1][1]),(1-c[0][0],c[0][1])])
    for i in range(nx):
        f([G[0][0][i],G[0][0][i+1],G[1][0][i+1],G[1][0][i]],1,[(0,0)]*4); f([G[0][ny][i+1],G[0][ny][i],G[1][ny][i],G[1][ny][i+1]],1,[(0,0)]*4)
    for j in range(ny):
        f([G[0][j+1][0],G[0][j][0],G[1][j][0],G[1][j+1][0]],1,[(0,0)]*4); f([G[0][j][nx],G[0][j+1][nx],G[1][j+1][nx],G[1][j][nx]],1,[(0,0)]*4)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('f',me); bpy.context.collection.objects.link(o)
    for m in(fronte,lato,retro or lato): me.materials.append(m)
    o.location=pos; o.rotation_euler=(0,0,math.radians(rot)); return o
def sole(dirz,f,morb=3,col=(1,1,1)):
    l=bpy.data.lights.new('s','SUN'); l.energy=f; l.angle=math.radians(morb); l.color=col; o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o); o.rotation_euler=Vector(dirz).to_track_quat('-Z','Y').to_euler(); return o
def area(pos,verso,dim,f,col=(1,1,1),forma=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=f; l.size=dim; l.color=col
    if forma: l.shape='RECTANGLE'; l.size_y=forma
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=pos; o.rotation_euler=(Vector(verso)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); return o
def camera(pos,verso,mm=70,giro=0,fuoco=None,f=5.6):
    c=bpy.data.cameras.new('c'); c.lens=mm; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=pos; q=(Vector(verso)-Vector(pos)).to_track_quat('-Z','Y'); o.rotation_euler=q.to_euler(); o.rotation_euler.rotate_axis('Z',math.radians(giro)); bpy.context.scene.camera=o
    if fuoco is not None: c.dof.use_dof=True; c.dof.focus_distance=fuoco; c.dof.aperture_fstop=f
    return o
def scatta(f,w=1600,h=1200,n=96,pc=100):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=pc; s.cycles.samples=n; s.render.filepath=f; t=time.time(); bpy.ops.render.render(write_still=True); print('FATTO',f,round(time.time()-t,1),'s',flush=True)
