import bpy, json, sys
from pathlib import Path
root=Path(__file__).resolve().parent
checks=root/'checks';checks.mkdir(exist_ok=True)
s=bpy.context.scene
meshes=[o for o in s.objects if o.type=='MESH']
assert len(meshes)>160 and len(bpy.data.cameras)==14 and len(s.timeline_markers)==14
assert not list(bpy.utils.blend_paths(absolute=True))
assert all('Campus' in o.data.color_attributes for o in meshes)
assert all(len(o.data.materials) for o in meshes)
r={'version':bpy.app.version_string,'faces':sum(len(o.data.polygons) for o in meshes),'objects':len(s.objects),'meshes':len(meshes),'groups':len(bpy.data.collections),'cameras':len(bpy.data.cameras),'fps':s.render.fps,'frames':s.frame_end,'camera_names':[]}
for f in range(1,2521,180):
    s.frame_set(f);r['camera_names'].append(s.camera.name)
assert len(set(r['camera_names']))==14
print(r)
(checks/'blend-check.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf8')
if '--proof' in sys.argv:
    s.render.resolution_percentage=50;s.cycles.samples=4;s.cycles.use_denoising=True;s.render.threads_mode='FIXED';s.render.threads=5
    for f in [452,2070,1170]:
        s.frame_set(f)
        s.render.filepath=str(checks/('cycles-'+str(f)+'.png'))
        bpy.ops.render.render(write_still=True)
