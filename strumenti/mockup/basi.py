# scene ferme: si calcolano una volta, poi cambia solo quello che sta sugli schermi o sul biglietto
import sys,json; from scene import *; from bpy_extras.object_utils import world_to_camera_view as proj; from PIL import Image
T='/home/claude/mk/tex/'; PC=64; W,H=int(1600*PC/100),int(1200*PC/100)
Image.new('RGB',(64,138),(0,0,0)).save(T+'nero.jpg'); Image.new('RGB',(200,130),(233,233,233)).save(T+'vuoto.png')
def angoli(o,pts):
    bpy.context.view_layer.update(); s=bpy.context.scene; return [[c[0]*W,(1-c[1])*H] for c in(proj(s,s.camera,o.matrix_world@Vector(p)) for p in pts)]
Q={}
latency(0,('nero.jpg',)*3)
w,h=7.3-.42,15.9-.42; sc=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('s') and o.data.materials[0].name[1].isdigit()]; sc.sort(key=lambda o:o.data.materials[0].name)
Q['latency']=[angoli(o,[(-w/2,h/2,0),(w/2,h/2,0),(w/2,-h/2,0),(-w/2,-h/2,0)]) for o in sc]; print(len(sc))
scatta('/home/claude/mk/base_latency.png',pc=PC,n=64)
# maschera degli schermi: bianchi, tutto il resto spento
for o in list(bpy.data.objects):
    if o.type=='LIGHT': o.hide_render=True
mondo((0,0,0),0); bi=bpy.data.materials.new('bi'); bi.use_nodes=True; p=bi.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Specular IOR Level'].default_value=0; p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=1
ne=bpy.data.materials.new('ne'); ne.use_nodes=True; p=ne.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Specular IOR Level'].default_value=0
for o in bpy.data.objects:
    if o.type=='MESH': o.data.materials[0]=bi if o in sc else ne
bpy.context.scene.cycles.use_denoising=False; scatta('/home/claude/mk/masc_latency.png',pc=PC,n=32)
evroisbe(0,'vuoto.png'); top=max((o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name=='A'),key=lambda o:o.location.z); z=.05+top.location.z*0
Q['evroisbe']=[angoli(top,[(-4.25,2.75,.05),(4.25,2.75,.05),(4.25,-2.75,.05),(-4.25,-2.75,.05)])]
scatta('/home/claude/mk/base_evroisbe.png',pc=PC,n=64); json.dump(Q,open('/home/claude/mk/quad.json','w'))
