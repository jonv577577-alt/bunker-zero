"""Original hand-tuned procedural ground materials, rendered in Blender for Bunker Zero."""
import bpy as B, os
from mathutils import Vector
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES'
s.cycles.samples=20
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=512
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=B.data.worlds.new('Overcast'); s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.65,.75,.85,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.65
B.ops.object.camera_add(location=(0,0,12)); cam=B.context.object
cam.rotation_euler=(0,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=8;s.camera=cam
B.ops.object.light_add(type='SUN',location=(-4,-6,9))
sun=B.context.object;sun.rotation_euler=(-Vector(sun.location)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=2.15;sun.data.angle=.32;sun.data.color=(.93,.97,1)
B.ops.mesh.primitive_plane_add(size=8);plane=B.context.object
def rgb(hex):
    return tuple((int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
for name,tones,rough in [
    ('north',('414e53','758287','a1adad','c6cfcb'),.87),
    ('ash',('2d2926','60574d','817565','aa9b83'),.94),
    ('rift',('293d48','54717b','839fa5','b9cfce'),.72)]:
    m=B.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    p=n['Principled BSDF'];p.inputs['Roughness'].default_value=rough
    uv=n.new('ShaderNodeTexCoord')
    def noise(scale,detail,roughness):
        q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=scale
        q.inputs['Detail'].default_value=detail;q.inputs['Roughness'].default_value=roughness
        l.new(uv.outputs['Object'],q.inputs['Vector']);return q
    macro=noise(.42,5,.68);grain=noise(19,3,.7);mid=noise(3.6,4,.74)
    mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.4
    l.new(macro.outputs['Fac'],mix.inputs[1]);l.new(mid.outputs['Fac'],mix.inputs[2])
    ramp=n.new('ShaderNodeValToRGB');rr=ramp.color_ramp
    rr.elements[0].position=.14;rr.elements[0].color=rgb(tones[0])
    rr.elements[1].position=.78;rr.elements[1].color=rgb(tones[3])
    for pos,col in zip((.34,.56),tones[1:3]):rr.elements.new(pos).color=rgb(col)
    l.new(mix.outputs[0],ramp.inputs[0]);l.new(ramp.outputs[0],p.inputs['Base Color'])
    bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.38;bump.inputs['Distance'].default_value=.075
    l.new(grain.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal'])
    plane.data.materials.clear();plane.data.materials.append(m)
    s.render.filepath=os.path.abspath('build/ground_'+name+'.png')
    B.ops.render.render(write_still=True)
