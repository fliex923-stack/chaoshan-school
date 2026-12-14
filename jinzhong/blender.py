"""Generate the editable Blender project. Run with Blender --background --factory-startup --python blender.py."""
from pathlib import Path
import bpy, math, json, numpy as np
from mathutils import Vector
from collections import defaultdict
root=Path(__file__).resolve().parent
out=root/'release'
out.mkdir(exist_ok=True)
data=json.loads((root/'checks/model.json').read_text(encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='金中百年 · 东山路校园'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.use_denoising=True
scene.cycles.max_bounces=4
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.render.fps=30
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//frames/jz-'
scene.frame_start=1
scene.frame_end=2520
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('天光 · 金山')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
modes=[(1,0),(1440,0),(1441,1),(1980,1),(1981,2),(2520,2)]
def keyed(socket,values):
    for frame,mode in modes:
        socket.default_value=values[mode]
        socket.keyframe_insert(data_path='default_value',frame=frame)
keyed(bg.inputs['Color'],[(.54,.74,1.,1.),(.89,.47,.295,1.),(.077,.145,.32,1.)])
keyed(bg.inputs['Strength'],[.74,.56,.44])
def collection(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
def obj(collection,name,data):
    o=bpy.data.objects.new(name,data);collection.objects.link(o);return o
def pos(x,y,z):return Vector((x,-z,y))
def linear(rgb):return np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
def rgb(v):
    return linear(np.array([(v>>16)&255,(v>>8)&255,v&255],dtype='f')/255)
names=['结构','玻璃','亮窗','枝叶','面砖','草坪','灯具','水景','道路','跑道','旗帜','金字','石材','木作','球体','屋顶','砖红','背景','湖水','网架']
def material(k):
    m=bpy.data.materials.new('金中 · '+names[k])
    m.use_nodes=True
    nodes=m.node_tree.nodes;links=m.node_tree.links
    p=nodes.get('Principled BSDF')
    attribute=nodes.new('ShaderNodeVertexColor');attribute.layer_name='Campus';attribute.location=(-440,150)
    links.new(attribute.outputs['Color'],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value={1:.195,2:.22,7:.115,11:.28,18:.124,15:.48}.get(k,.71)
    if k in (1,2,7,18):p.inputs['Metallic'].default_value=.36
    if k==11:p.inputs['Metallic'].default_value=.43
    if k in (11,6,2,10):
        if k==2:p.inputs['Emission Color'].default_value=(1.,.57,.22,1.)
        else:links.new(attribute.outputs['Color'],p.inputs['Emission Color'])
        keyed(p.inputs['Emission Strength'],{11:[.39,.59,1.33],6:[.91,2.44,6.],2:[0,.15,2.24],10:[.12,.18,.34]}[k])
    if k in (7,18,5,8,12):
        noise=nodes.new('ShaderNodeTexNoise');noise.location=(-690,-60);noise.inputs['Scale'].default_value=6 if k in (7,18) else 42
        coord=nodes.new('ShaderNodeTexCoord');coord.location=(-940,-60)
        bump=nodes.new('ShaderNodeBump');bump.location=(-320,-50)
        bump.inputs['Strength'].default_value=.21;bump.inputs['Distance'].default_value=.053 if k in (7,18) else .009
        links.new(coord.outputs['Object'],noise.inputs['Vector']);links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m
mats=[material(k) for k in range(len(names))]
templates={}
for id,(v,ix) in data['vertices'].items():
    verts=np.asarray(v,dtype=np.float32).reshape(-1,3)
    triangles=np.asarray(ix,dtype=np.int32).reshape(-1,3)
    tri=verts[triangles]
    normal=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    if np.ptp(verts[:,1])<.0001:
        flip=normal[:,1]<0
        triangles[flip]=triangles[flip,::-1]
    valid=np.linalg.norm(normal,axis=1)>1e-9
    templates[id]=(verts,triangles[valid])

total=0
def make_object(parent,name,batch):
    global total
    points=[];indices=[];colors=[];face_material=[];matrefs=[];offset=0
    for (g,k),entries in batch.items():
        if k not in matrefs:matrefs.append(k)
        verts,tri=templates[g]
        count=len(entries)
        transforms=np.asarray([v for _,v in entries],dtype=np.float32).reshape(-1,4,4)
        coords=(verts[None,:,:]@transforms[:,:3,:3])+transforms[:,3:4,:3]
        coords=coords[:,:,[0,2,1]];coords[:,:,1]*=-1
        points.append(coords.reshape(-1,3))
        ix=tri[None,:,:]+(np.arange(count,dtype=np.int32)*len(verts)+offset)[:,None,None]
        indices.append(ix.reshape(-1,3));offset+=len(verts)*count
        c=np.array([rgb(v) for v,_ in entries],dtype=np.float32)
        colors.append(np.repeat(c,len(verts),axis=0))
        face_material.append(np.full(count*len(tri),matrefs.index(k),dtype=np.int32))
    verts=np.concatenate(points);fs=np.concatenate(indices);co=np.concatenate(colors)
    center=(verts.max(axis=0)+verts.min(axis=0))*.5
    verts-=center
    mesh=bpy.data.meshes.new(name);mesh.vertices.add(len(verts));mesh.vertices.foreach_set('co',verts.ravel())
    mesh.loops.add(fs.size);mesh.loops.foreach_set('vertex_index',fs.ravel())
    mesh.polygons.add(len(fs));mesh.polygons.foreach_set('loop_start',np.arange(0,fs.size,3,dtype=np.int32))
    for k in matrefs:mesh.materials.append(mats[k])
    mesh.polygons.foreach_set('material_index',np.concatenate(face_material))
    attr=mesh.color_attributes.new(name='Campus',type='BYTE_COLOR',domain='POINT')
    rgba=np.ones((len(verts),4),dtype=np.float32);rgba[:,:3]=co
    attr.data.foreach_set('color',rgba.ravel())
    mesh.color_attributes.active_color=attr
    mesh.update(calc_edges=True)
    ob=obj(parent,name,mesh);ob.location=center
    ob.color=tuple(np.mean(co,axis=0).tolist())+(1.,)
    ob['部件数']=int(sum(len(a) for a in batch.values()))
    total+=len(fs)
# Keep architectural shells, glazing, lamps, relief type and landscape separately selectable.
for zone,geometries in sorted(data['objects'].items()):
    parent=collection(zone)
    batches=defaultdict(lambda:defaultdict(list))
    for g,rows in geometries.items():
        for color,k,matrix in rows:
            x,y,z=matrix[12:15]
            category=names[k]
            if k in [1,2]:category='幕墙与窗格'
            if k==0: category='主体与栏杆'
            if g.startswith('字'):category='题字 '+g[1:]
            if k==10:category='旗面与星'
            if g.startswith('棕叶'):category='棕榈叶'
            if k==3 and zone.startswith('14'):category='树木'
            if zone[:2] in ('02','03','04','05','13','14') and g in ('box','bud','crown','c5','c8','c12'):
                if zone[:2]=='04':category+=(' · 主馆' if z<87 else ' · 副馆')
                elif zone[:2]=='05':category+=(' · 西' if x<0 else ' · 东'+str(1+int((z-80)//63)))
                elif zone[:2]=='02':category+=(' · 北' if z<-124 else ' · 东' if x>0 else ' · 西')
                elif zone[:2]=='03':category+=' · '+('北' if z<-69 else '中' if z<-32 else '南')
                elif k not in (5,17):category+=' '+('东' if x>25 else '西')+('南' if z>15 else '北')
            batches[category][(g,k)].append((color,matrix))
    for category,batch in sorted(batches.items()):
        make_object(parent,zone.split(' · ')[-1]+' | '+category,batch)
    print(zone,len(batches),flush=True)
rig=collection('15 · 日光与夜灯')
sun=bpy.data.lights.new('日照','SUN');sun.angle=.084
ob=obj(rig,'定向日光',sun)
for f,i in modes:
    v=pos(*[(-.64,.91,.52),(-.85,.32,.42),(.28,.59,-.82)][i]).normalized()
    ob.location=v*245;ob.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
    ob.keyframe_insert(data_path='rotation_euler',frame=f)
    sun.energy=[3.7,3.39,.44][i];sun.color=[(1.,.89,.72),(1.,.55,.23),(.48,.66,1.)][i]
    for prop in ['energy','color']:sun.keyframe_insert(data_path=prop,frame=f)
# Nearby lamps and stadium floods. Reuse data blocks, with keyframed power.
lamp_types={}
for i,(x,y,z,size,tone) in enumerate(data['lights']):
    if not (size>=1 or (-11<x<8 and -123<z<-90)):continue
    group='球场大灯' if size>3 else ('阅览室灯' if z<-91 and abs(x)<12 else '步道灯')
    if group not in lamp_types:
        lamp=bpy.data.lights.new(group,'POINT')
        lamp.color=(1.,.68,.34) if size<3 else (.86,.94,1.)
        lamp.shadow_soft_size=.85 if size<3 else 4
        for f,j in modes:
            lamp.energy={'球场大灯':[0,20,62500],'步道灯':[0,38,395],'阅览室灯':[99,124,144]}[group][j]
            lamp.keyframe_insert(data_path='energy',frame=f)
        lamp_types[group]=lamp
    lamp=obj(rig,group+' %03d'%i,lamp_types[group]);lamp.location=pos(x,y-.31,z)
views=collection('16 · 漫游镜头')
cameras=[]
for j,(label,sub,light,a,b) in enumerate(data['shots']):
    title='%02d '%(j+1)+label
    data_cam=bpy.data.cameras.new(title);data_cam.clip_start=.118;data_cam.clip_end=1600;data_cam.display_size=1.22
    data_cam.sensor_fit='VERTICAL';data_cam.sensor_height=24
    ob=obj(views,title,data_cam);ob.rotation_mode='QUATERNION'
    previous=None
    for u,pose in enumerate([a,b]):
        f=j*180+1+179*u;ob.location=pos(*pose[:3]);q=(pos(*pose[3:6])-ob.location).to_track_quat('-Z','Y')
        if previous is not None and q.dot(previous)<0:q.negate()
        previous=q.copy();ob.rotation_quaternion=q;data_cam.lens=12/math.tan(math.radians(pose[-1])*.5)
        for prop in ['location','rotation_quaternion']:ob.keyframe_insert(data_path=prop,frame=f)
        data_cam.keyframe_insert(data_path='lens',frame=f)
    marker=scene.timeline_markers.new(title,frame=j*180+1);marker.camera=ob;cameras.append(ob)
scene.camera=cameras[2]
scene.frame_set(452)
note=bpy.data.texts.new('请先阅读.txt')
note.write("""金中百年 | 潮州市金山中学 · 东山路校园
此项目以公开资料为参考，是艺术重构，尺寸及室内陈设均为估计。
在大纲视图中展开 01–14 号分区，建材、树木、题字分别成组。用编辑模式和 L 选取网格中的独立部件。
彩色属性名为 Campus。实体预览采用属性色，最终渲染采用 Cycles 材质。
第 15 组为日夜关键帧灯光。第 16 组含 14 个分镜摄影机，每段 180 帧。播放范围 1–2520。
网页版另有实时波纹、跑步者、飞鸟、配乐和片头字幕。MP4 来自 WebGL，Blender 重渲染的效果会有不同。
""")
scene['作品']='金中百年 · 潮州市金山中学';scene['几何面数']=total
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.clip_end=2200;sp.clip_start=.1
            sp.overlay.show_overlays=False
            sp.shading.type='SOLID';sp.shading.color_type='VERTEX';sp.shading.show_cavity=True
            sp.shading.cavity_type='WORLD';sp.shading.show_shadows=True
            sp.shading.background_type='WORLD'
            sp.region_3d.view_location=(0,26,7);sp.region_3d.view_distance=205
            sp.region_3d.view_rotation=cameras[0].rotation_quaternion
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=7
bpy.context.preferences.filepaths.save_version=0
file=out/'03 金中百年 · 可编辑校园.blend'
print('Saving',len(bpy.data.objects),'objects',total,'faces',flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
