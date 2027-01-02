"""Blender 4.3+. From project root: blender -b -t 8 -P art/nordwald.py -- scout"""
import bpy as B, math, sys, os, random
from math import pi, sin, cos, sqrt
from mathutils import Vector
mode=sys.argv[-1]
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES';s.cycles.samples=22;s.cycles.max_bounces=3
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=B.data.worlds.new('Polar sky');s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.52,.71,1,1);bg.inputs[1].default_value=.85
def sun(d,energy,col):
 B.ops.object.light_add(type='SUN',location=d);o=B.context.object
 o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler()
 o.data.energy=energy;o.data.angle=.18;o.data.color=col
sun((-4,-5,8),3.35,(1,.84,.67));sun((3,5,4),4,(.45,.79,1))
B.ops.object.camera_add(location=(0,-60*cos(pi/6),30))
cam=B.context.object;s.camera=cam;cam.rotation_euler=(pi/3,0,0);cam.data.type='ORTHO'
def material(label,c,metal=0,e=0):
 m=B.data.materials.new(label);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 rgb=tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
 p.inputs['Base Color'].default_value=rgb;p.inputs['Roughness'].default_value=.54;p.inputs['Metallic'].default_value=metal
 if e:p.inputs['Emission Color'].default_value=rgb;p.inputs['Emission Strength'].default_value=e
 return m
ink=material('Graphite','111d2c',.36); slate=material('Titanium','3d5364',.52)
pale=material('Pale steel','8399a3',.48); snow=material('Snow','d0e1e9')
amber=material('Rescue orange','ff8b12');cream=material('Reflector','ffdb8c')
blue=material('Cold glass','088995',.6);mint=material('Cryo','44f7ff',0,3)
red=material('Oxide','784137');heat=material('Beacon','d96a3f',0,2)
light=material('Work lamp','ffb037',0,4); jet=material('Rubber','07121d')
green=material('Moss','138a61'); med=material('Medical','42ffad',0,3)
def empty(name,loc=(0,0,0),rot=0):
 o=B.data.objects.new(name,None);s.collection.objects.link(o);o.location=loc;o.rotation_euler.z=rot;return o
root=None
def finish(o,loc,d,m,b=0,rot=(0,0,0)):
 o.parent=root;o.location=loc;o.rotation_euler=rot
 for v in o.data.vertices:
  for i in range(3):v.co[i]*=d[i]
 o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Chamfer','BEVEL');mod.width=b;mod.segments=2
  mod.harden_normals=True
 return o
def box(loc,d,m,b=.025,rot=(0,0,0)):
 B.ops.mesh.primitive_cube_add(size=1)
 return finish(B.context.object,loc,d,m,b,rot)
def ball(loc,d,m,sub=2):
 B.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=.5)
 return finish(B.context.object,loc,d,m)
def pipe(loc,r,h,m,n=12,rot=(0,0,0)):
 B.ops.mesh.primitive_cylinder_add(vertices=n,radius=.5,depth=1)
 return finish(B.context.object,loc,(r*2,r*2,h),m,min(r*.15,.016),rot)
def limb(a,b,w,m):
 v=Vector(b)-Vector(a)
 return box((Vector(a)+Vector(b))/2,(w,w,v.length+.06),m,w*.22,v.to_track_quat('Z','Y').to_euler())
def render(name,w,h,span,up,samples=10):
 s.cycles.samples=samples;cam.data.ortho_scale=span;cam.location.z=30+up/cos(pi/6)
 s.render.resolution_x=w;s.render.resolution_y=h
 s.render.filepath=os.path.abspath('build/'+name+'.png')
 B.ops.render.render(write_still=True)
def agent(enemy):
 global root
 root=empty('Raider' if enemy else 'Ranger')
 group=root;group.scale=(.90,.90,1.12);coat=material('Raider worn fabric','51443d') if enemy else material('Scout winter fatigues','646957');visor=material('Dark amber optics','b67d51',.3,.15) if enemy else material('Dark optical glass','527d83',.45,.1)
 # Lift, swing and plant each boot. The torso, gun and helmet share a separate pivot.
 legs=[]
 for sign in (-1,1):
  leg=empty('Hip');leg.parent=group;leg.location=(sign*.166,0,.755)
  root=leg
  box((0,0,-.17),(.265,.29,.385),slate,.06)
  box((sign*.123,0,-.18),(.085,.235,.21),ink)
  knee=empty('Knee');knee.parent=leg;knee.location=(0,0,-.335)
  root=knee
  box((0,0,-.145),(.24,.27,.35),ink,.052)
  box((0,-.123,-.036),(.207,.091,.18),coat,.036)
  box((0,-.072,-.326),(.26,.406,.18),jet,.045)
  box((0,-.076,-.388),(.266,.421,.065),slate,.015)
  legs.append((leg,knee))
 body=empty('Harness');body.parent=group;root=body
 box((0,.01,.95),(.62,.47,.59),coat,.115)
 box((0,.035,.78),(.626,.475,.138),ink,.034)
 box((0,.29,1.04),(.557,.263,.58),ink,.069)
 box((0,.412,1.02),(.46,.08,.388),slate)
 box((0,.461,1.06),(.32,.017,.061),visor,.004)
 box((0,-.188,1.034),(.506,.167,.385),slate,.053)
 for j in [-1,0,1]:box((j*.159,-.274,.986),(.135,.085,.206),ink)
 for a in [-1,1]:
  box((a*.211,0,1.192),(.113,.506,.13),ink)
  box((a*.219,-.25,1.152),(.083,.04,.09),slate)
  box((a*.34,.29,1.08),(.125,.157,.412),pale,.05)
  pipe((a*.34,.29,1.26),.067,.076,coat)
 pipe((0,0,1.302),.295,.158,jet)
 head=empty('Helmet');head.parent=body;head.location=(0,-.079,1.485);head.scale=(.57,.67,.65);root=head
 ball((0,.01,.007),(.824,.775,.737),ink,3)
 box((0,-.264,.004),(.708,.267,.337),jet,.105)
 box((0,-.364,.038),(.579,.118,.183),slate,.056)
 box((0,-.426,.055),(.43,.03,.062),visor,.010)
 box((0,-.371,-.135),(.294,.151,.142),slate,.045)
 for j in [-1,0,1]:box((j*.066,-.448,-.139),(.028,.018,.08),jet,.004)
 ball((0,.014,.153),(.837,.797,.561),coat,3)
 box((0,-.326,.189),(.708,.244,.079),ink,.032)
 box((0,-.075,.415),(.122,.312,.041),slate if not enemy else ink)
 for a in [-1,1]:
  pipe((a*.39,0,.021),.148,.094,slate,12,(0,pi/2,0))
  pipe((a*.444,0,.021),.088,.035,coat,10,(0,pi/2,0))
 root=body
 arms=[]
 for a in (-1,1):
  arm=empty('Shoulder');arm.parent=body;arm.location=(a*.365,-.015,1.188);root=arm
  ball((0,0,0),(.285,.34,.29),coat)
  elbow=(a*.058,-.177,-.295)
  hand=(a*.026,-.413,-.432) if enemy else ((.122,-.741,-.072) if a==-1 else (-.186,-.472,-.098))
  limb((0,0,0),elbow,.195,coat);limb(elbow,hand,.155,slate)
  ball(hand,(.18,.19,.18),jet)
  if enemy:box((hand[0],hand[1]-.105,hand[2]),(.115,.05,.06),red)
  arms.append(arm)
 gun=empty('Weapon');gun.parent=body;gun.location=(.146,-.29,1.128);root=gun
 if not enemy:
  box((0,-.304,.021),(.177,.774,.18),ink)
  box((0,-.461,.037),(.191,.336,.119),slate)
  box((0,-.246,-.12),(.119,.158,.244),jet,.015,(-.18,0,0))
  box((0,-.205,.168),(.109,.189,.103),ink)
  box((0,-.304,.174),(.083,.012,.061),mint)
  pipe((0,-.766,.029),.048,.273,jet,10,(pi/2,0,0))
  pipe((0,-.942,.029),.078,.151,slate,10,(pi/2,0,0))
 if mode=='cover':
  group.location=(2.44,-2.14,0)
  group.scale=(1.74,)*3
  group.rotation_euler.z=-.63
  head.rotation_euler.z=.15
  gun.rotation_euler.x=.095
  for i,(leg,knee) in enumerate(legs):
   leg.rotation_euler.x=(i-.5)*.58
   knee.rotation_euler.x=-.12
  return
 for step in range(10):
  phase=(step-1)*pi/4;walking=1<=step<=8
  bob=-.089-.034*sin(phase)**2 if walking else -.018
  recoil=step==9
  body.location.z=bob;body.rotation_euler.x=(.122 if walking else .031)+(.12 if enemy and recoil else 0)
  body.rotation_euler.z=.083*sin(phase) if walking else 0
  head.rotation_euler.x=-.091 if recoil else -.025
  gun.location.y=-.29+(.118 if recoil else 0);gun.rotation_euler.x=-.14 if recoil else 0
  for i,(leg,knee) in enumerate(legs):
   f=phase+i*pi
   # A planted foot travels backwards at constant speed. On return, bend the knee and lift the sole.
   u=(f/(2*pi))%1
   forward=(.302*(1-4*u) if u<=.5 else -.302*cos((u-.5)*2*pi)) if walking else (i-.5)*.123
   lift=.21*max(0,-sin(f)) if walking else 0
   down=.755+bob-.098-lift
   bend=math.acos(min(1,math.hypot(down,forward)/.67))
   leg.rotation_euler.x=math.atan2(forward,down)+bend
   knee.rotation_euler.x=-2*bend
   leg.location.z=.755+bob
   arms[i].rotation_euler.x=(1.4 if recoil else -.52*sin(f) if walking else 0) if enemy else (-.089 if recoil else 0)
  B.context.view_layer.update()
  for row in range(8):
   group.rotation_euler.z=pi*row/4
   group.location=(0,0,0)
   for o in [group,body,head,gun,*arms,*sum(([l,k] for l,k in legs),[])]:
    o.keyframe_insert('location',frame=1+row*10+step);o.keyframe_insert('rotation_euler',frame=1+row*10+step)
 # Individual camera-aligned frames keep neighboring poses from casting shadows.
 group.location=(0,0,0)
 s.frame_start=1;s.frame_end=80;s.render.use_persistent_data=True
 s.render.resolution_x=160;s.render.resolution_y=160;cam.data.ortho_scale=3.36
 s.cycles.samples=18
 for frame in range(1,81):
  s.frame_set(frame)
  x,y,_=group.location
  cam.location=(x,y-60*cos(pi/6),30+.67/cos(pi/6))
  s.render.filepath=os.path.abspath('build/'+('raider' if enemy else 'scout')+('%02d'%(frame-1))+'.png')
  B.ops.render.render(write_still=True)
if mode in ('scout','raider'):agent(mode=='raider')

def station(level=1):
 global root
 root=empty('Station 07',(0,0,0),-.23)
 concrete=material('Arctic concrete','626968')
 nodes=concrete.node_tree.nodes;links=concrete.node_tree.links
 p=nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.90
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=28;noise.inputs['Detail'].default_value=4
 ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(.043,.048,.044,1);ramp.color_ramp.elements[1].color=(.24,.26,.24,1)
 links.new(noise.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs[0],p.inputs['Base Color'])
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=.045
 links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs[0],p.inputs['Normal'])
 box((0,0,.14),(3.58,2.58,.28),ink,.095)
 box((0,0,.78),(3.27,2.27,1.41),concrete,.14)
 box((0,0,1.43),(3.47,2.49,.22),slate,.075)
 box((0,0,1.572),(3.49,2.53,.148),snow,.067)
 for a in [-1,1]:
  box((1.49*a,-.13,.76),(.4,2.35,1.32),slate,.07)
  box((1.49*a,-1.31,.69),(.25,.055,.87),pale)
  box((1.49*a,-1.341,1.07),(.256,.056,.174),amber)
  box((1.49*a,-1.344,.45),(.256,.056,.102),ink)
  box((a*1.047,-1.16,.914),(.63,.107,.414),ink)
  for k in range(3):
   box((a*1.047+.17*(k-1),-1.224,.946),(.126,.034,.192),light,.009)
   box((a*1.047+.17*(k-1),-1.22,.49),(.097,.032,.182),slate)
  box((a*.632,-1.314,.69),(.17,.34,1.38),ink)
  box((a*.584,-1.488,.679),(.044,.036,1.195),mint,.007)
  box((a*1.72,.015,.83),(.072,1,.681),jet)
  for k in range(6):box((a*1.765,.011,.608+k*.092),(.068,.95,.054),pale,.01)
  for k in range(3):
   x=a*(1.26+k*.262)
   ball((x,-1.243,.095),(.59,.56,.36),snow)
 box((0,-1.249,.674),(1.19,.253,1.292),ink,.04)
 for a in (-1,1):
  box((.263*a,-1.399,.602),(.51,.148,1.192),slate)
  for k in range(4):box((.265*a,-1.481,.31+.176*k),(.39,.04,.055),ink)
 box((0,-1.42,1.328),(1.5,.35,.186),ink,.03)
 box((0,-1.606,1.341),(.807,.033,.07),mint,.013)
 for i in range(3):
  box((0,-1.414-i*.185,.09-i*.03),(1.36+i*.15,.222,.158-i*.036),pale)
  box((0,-1.536-i*.185,.111-i*.032),(1.318+i*.15,.021,.025),cream,.006)
 box((.42,.259,1.732),(1.239,1.042,.268),slate,.053)
 pipe((.42,.259,1.88),.466,.147,ink,24)
 for i in range(8):
  a=pi*i/4
  box((.42+.231*cos(a),.259+.231*sin(a),1.966),(.282,.103,.022),pale,.008,(0,0,a+.32))
 pipe((.42,.259,2.007),.118,.074,slate)
 for a in (-1,1):
  pipe((a*1.319,.808,1.709),.19,.197,ink)
  pipe((a*1.319,.808,1.909),.127,.237,heat)
  pipe((a*1.319,.808,2.04),.146,.033,slate)
 for j in range(2):
  x=-1.17+j*.36
  pipe((x,-.319,1.77),.129,.32,ink)
  pipe((x,-.319,2.264-j*.192),.033,1.04-j*.383,pale)
  pipe((x,-.319,2.766-j*.38),.055,.104,heat)
 for i in range(6):box((.431+i*.163,-.828,1.678),(.095,.463,.078),slate,.016)
 B.ops.object.text_add();o=B.context.object;o.parent=root;o.location=(-.187,-1.04,1.662);o.data.body='07'
 o.data.size=.54;o.data.extrude=.003;o.data.materials.append(ink)
 if level>=2:
  # Mark the drone pad with a raised, luminous landing circle.
  pipe((.42,.259,2.048),.684,.115,ink,32)
  pipe((.42,.259,2.115),.642,.035,amber,32)
  pipe((.42,.259,2.145),.51,.035,slate,32)
  for a in [-1,1]:box((.42+a*.16,.259,2.172),(.081,.517,.027),mint,.005)
  box((.42,.259,2.172),(.394,.078,.027),mint,.005)
 if level>=3:
  for a in [-1,1]:
   box((a*1.55,-.18,1.75),(.36,1.78,.416),ink,.054)
   for k in range(5):box((a*1.55,.49-k*.338,1.96),(.294,.239,.059),amber,.011)
   box((a*1.55,-1.08,1.76),(.253,.048,.126),light)
 if level>=4:
  box((-1,-1.28,.69),(.62,.25,.9),green,.06)
  for w,h in [(.41,.122),(.122,.41)]:box((-1,-1.425,.75),(w,.037,h),med,.01)
 if level>=5:
  pipe((-.68,.434,2.03),.137,.9,slate)
  dish=ball((-.68,.434,2.46),(.941,.215,.768),pale,3)
  dish.rotation_euler=(-.53,0,-.62)
  limb((-.68,.434,2.46),(-.89,.108,2.66),.058,ink)
  ball((-.89,.108,2.66),(.128,)*3,mint)
 if level>=6:
  for a in [-1,1]:
   box((a*1.45,-1.35,.766),(.431,.138,1.352),amber,.046)
   for j in range(3):box((a*1.45,-1.432,.58+j*.174),(.367,.037,.083),ink,.009)
   box((a*1.45,-1.441,1.232),(.308,.033,.082),mint,.009)
 if level>=7:
  for a in [-1,1]:
   pipe((1.33,.48*a,2.329),.147,.796,ink)
   for j in range(4):pipe((1.33,.48*a,2.09+j*.144),.155,.071,mint)
   pipe((1.33,.48*a,2.77),.17,.131,snow)
  box((0,-1.426,1.693),(2.34,.326,.263),amber)
  box((0,-1.601,1.694),(1.798,.046,.08),mint)
 if mode=='cover':return
 if level==1:render('station',544,544,4.8,.59,22)
 else:render('stage'+str(level),448,448,4.8,.59,20)

def pine(index):
 global root
 root=empty('Fir');random.seed(71+index)
 bark=material('Bark','49423a');needle=material('Needle','23352f');tip=material('Tip','344941')
 pipe((0,0,1.10),.075,2.20,bark,9)
 # Irregular taper and alternating long, short branches. Rounded angular needles
 # with broken snow caps instead of a stack of geometric cones.
 for i in range(9):
  z=.53+i*.24;r=.80*(1-i/10)**.77*(1 if not index else .86)
  for j in range(6):
   a=j*pi/3+i*2.41+random.uniform(-.26,.26)
   length=r*random.uniform(.71,1.24);h=z+random.uniform(-.045,.07)
   limb((0,0,h+.14),(length*cos(a),length*sin(a),h-.12),.035,bark)
   for k in range(3):
    t=.28+k*.29;loc=(length*t*cos(a),length*t*sin(a),h+.075-.19*t)
    o=ball(loc,(length*.55,r*.49*(1-.17*k),.20-.023*k),tip if (j+k)%3 else needle,2)
    o.rotation_euler=(0,.21,a)
    if random.random()<.57:
     o=ball((loc[0],loc[1],loc[2]+.072),(length*.41,r*.31,.085),snow,2);o.rotation_euler=(0,.22,a)
 pipe((0,0,2.47),.025,.36,bark)
 for j in range(4):
  a=j*pi*.5;ball((.06*cos(a),.06*sin(a),2.50),(.17,.17,.38),needle,2)
def prop(index):
 global root
 if index<2:pine(index);span=3.25;up=1.165
 elif index==2:
  root=empty('Granite');span=2;up=.341
  for x,y,z,r in [(-.339,0,.28,.899),(.29,.156,.35,1.03),(.159,-.349,.16,.671),(-.494,-.277,.159,.45)]:
   o=ball((x,y,z),(r,r*.83,r*.75),material('Dark weathered stone','555d5e'),2);o.rotation_euler=(.38,.22,x+2*y)
   o=ball((x-.05,y+.03,z+.23*r),(r*.86,r*.68,r*.24),snow,2);o.rotation_euler=(.17,.24,x+2*y)
 elif index==3:
  root=empty('Barrier',rot=-.51);span=2.12;up=.424
  box((0,0,.143),(1.57,.745,.286),ink,.044)
  box((0,0,.585),(1.415,.56,.99),material('Old concrete','62696a'),.025)
  box((0,-.291,.66),(1.386,.018,.29),ink,.006)
  for i in range(5):box((i*.255-.516,-.284,.66),(.119,.022,.25),material('Faded hazard paint','8b7856'),.005,(0,.382,0))
  box((0,0,1.09),(1.438,.551,.075),snow,.018)
  for x in [-.557,.557]:pipe((x,.054,1.274),.046,.123,slate)
 else:
  root=empty('Resupply',rot=(-.435 if index==4 else .37));span=1.65;up=.251
  gold=index==4;color=amber if gold else green;l=light if gold else med
  box((0,0,.313),(1.125,.751,.588),ink,.068)
  box((0,0,.329),(1.163,.778,.332),color,.049)
  box((0,0,.604),(1.192,.823,.171),color,.031)
  for x in [-.421,.421]:
   box((x,0,.355),(.103,.863,.708),slate)
   box((x,-.445,.496),(.119,.045,.144),jet)
  box((0,-.411,.372),(.426,.067,.127),ink)
  box((0,-.449,.378),(.323,.027,.059),l,.006)
  for sign in [-1,1]:
   box((sign*.585,0,.44),(.056,.325,.073),jet)
  if gold:
   for j in range(3):box((0,.161*j-.161,.702),(.45,.092,.027),cream,.006)
  else:
   box((0,0,.71),(.449,.148,.03),med)
   box((0,0,.705),(.148,.449,.031),med)
 render('prop'+str(index),256,256,span,up,16)
def clear_props():
 for o in list(s.objects):
  if o.type not in ('LIGHT','CAMERA'):B.data.objects.remove(o,do_unlink=True)
if mode=='landscape':
 station()
 for i in range(6):
  clear_props();prop(i)

def drone():
 global root
 root=empty('Mika',rot=-.29)
 box((0,0,0),(.78,.644,.469),amber,.132)
 box((0,-.275,.012),(.664,.224,.354),ink,.085)
 box((0,.067,.204),(.379,.394,.135),snow,.04)
 for sign in (-1,1):
  box((sign*.136,-.395,.032),(.093,.055,.154),mint,.023)
  limb((sign*.245,.077,-.118),(sign*.348,.066,-.371),.086,slate)
  box((sign*.349,.027,-.376),(.095,.48,.068),jet)
  limb((sign*.248,0,.003),(sign*.644,0,.125),.121,ink)
  pipe((sign*.677,0,.109),.16,.243,slate)
  pipe((sign*.677,0,.252),.116,.115,mint)
  pipe((sign*.677,0,.343),.07,.079,ink)
  for j in range(2):
   blade=box((sign*.677,0,.349),(.83,.069,.03),jet,.012)
   for frame in range(8):
    blade.rotation_euler.z=pi*j*.5+sign*frame*pi/16
    blade.keyframe_insert('rotation_euler',frame=frame+1)
 for frame in range(8):
  s.frame_set(frame+1);render('mica'+str(frame),192,192,2.38,0,18)
if mode=='modules':
 for level in range(2,8):
  station(level);clear_props()
 drone()

if mode=='cover':
 # Lower the lens for the main menu. The sky and drifting snow are drawn at runtime.
 random.seed(802)
 cam.rotation_euler=(math.radians(77),0,0)
 cam.location=(0,-60*cos(math.radians(13)),60*sin(math.radians(13))+1.79)
 cam.data.ortho_scale=10.8
 s.render.resolution_x=1920;s.render.resolution_y=1080
 for o in list(s.objects):
  if o.type=='LIGHT':
   o.data.energy*=.28
 bg.inputs[0].default_value=(.27,.51,1,1);bg.inputs[1].default_value=.605
 sun((-4,4,3),6.5,(1,.46,.143));sun((5,-2,2.3),1.3,(.48,.76,1))
 agent(False)
 station(3);root.location=(.023,2.79,0);root.scale=(.926,)*3
 root.rotation_euler.z=.34
 root=None
 box((0,1,-.335),(22,13,.625),snow)
 for j in range(62):
  x=random.uniform(-7,7);y=random.uniform(-5.4,7.6)
  if x>1.12 and x<3.8 and y<-1.1:continue
  ball((x,y,-.045),(random.uniform(.42,2.5),random.uniform(.38,1.6),random.uniform(.12,.35)),snow,2)
 for i,(x,y,h) in enumerate([(-4.5,1,1.88),(-2.84,3,1.45),(-1.93,4.37,1.26),(2.27,4.27,1.03),(3.52,3.47,1.34),(4.75,1.17,2.12),(5.08,-2.9,1.32),(-4.57,-3,1.62)]):
  pine(i%2);root.location=(x,y,0);root.scale=(h,)*3;root.rotation_euler.z=i*.876
 root=None
 for i in range(19):
  x=random.uniform(-6,6);y=random.uniform(-3.83,-2.12)
  if .7<x<3.81:continue
  r=random.uniform(.121,.57)
  ball((x,y,.029),(r*1.68,r*1.38,r),slate,1)
  ball((x,y,.228*r),(r*1.43,r*1.34,r*.724),snow,2)
 for x,y,col,E in [(-.46,1.1,(1,.29,.045),84),(1.2,-3.46,(1,.5,.22),42),(3,-1,(.12,.75,1),65)]:
  B.ops.object.light_add(type='POINT',location=(x,y,1.1))
  l=B.context.object;l.data.color=col;l.data.energy=E;l.data.shadow_soft_size=.61
 s.cycles.samples=28;s.cycles.use_denoising=False
 s.render.filepath=os.path.abspath('build/cover.png')
 B.ops.render.render(write_still=True)

if mode=='supply':
 violet=material('Iris','9924de'); azure=material('Marine','1263c9')
 pink=material('Plasma','da6dff',0,4); brass=material('Brass','ffae15',.36)
 for i,col in enumerate([pale,azure,violet,brass]):
  root=empty('Supply',rot=-.38)
  led=[snow,mint,pink,light][i]
  box((0,0,.323),(1.196,.84,.615),ink,.065)
  box((0,0,.343),(1.225,.872,.349),col,.048)
  box((0,0,.641),(1.264,.895,.206),col,.046)
  box((0,0,.536),(1.27,.912,.034),led,.009)
  for side in (-1,1):
   box((side*.481,0,.402),(.134,.939,.801),ink,.038)
   box((side*.481,-.48,.487),(.091,.035,.198),led,.012)
   box((side*.636,0,.297),(.052,.383,.118),slate,.014)
   if i>=2:box((side*.58,-.005,.784),(.144,.548,.132),col)
  box((0,-.462,.458),(.334,.092,.277),jet)
  box((0,-.515,.483),(.14,.041,.086),led)
  box((0,0,.75),(.688,.654,.026),slate if not i else ink,.014)
  for j in range(i+1):
   box(((j-i/2)*.132,0,.78),(.069,.439,.049),led,.009,(0,0,-.27))
  if i==3:
   for x in [-.388,.388]:box((x,-.044,.814),(.061,.92,.116),light)
  render('stash'+str(i),256,256,1.96,.31,18);clear_props()
 root=empty('Pack',rot=.44)
 box((0,0,.375),(.828,.588,.722),slate,.14)
 box((0,-.267,.347),(.684,.276,.471),ink,.08)
 box((0,-.372,.322),(.563,.135,.308),red,.051)
 box((0,-.082,.649),(.81,.629,.244),red,.097)
 for x in (-.24,.24):
  box((x,-.044,.731),(.095,.588,.13),jet)
  box((x,-.374,.582),(.095,.077,.292),ink)
  box((x,-.419,.554),(.103,.037,.071),cream)
  pipe((x*1.79,.039,.302),.098,.419,pale)
 box((0,-.455,.335),(.262,.055,.077),light)
 render('stash4',256,256,1.59,.298,16);clear_props()
 root=empty('Relay',rot=-.256)
 box((0,0,.192),(1.64,1.221,.379),ink,.065)
 box((0,0,.632),(1.223,.98,.916),amber,.069)
 box((0,0,1.108),(1.442,1.067,.172),snow,.034)
 box((0,-.492,.748),(.977,.128,.531),ink)
 for i in range(5):box((-.329+i*.16,-.574,.736),(.087,.04,.26),mint)
 pipe((0,0,1.505),.14,.754,slate)
 for sign in [-1,1]:
  limb((sign*.53,.09,1.18),(0,0,1.66),.095,pale)
  pipe((sign*.61,-.478,.478),.076,.511,ink)
  pipe((sign*.61,-.478,.754),.065,.093,light)
 o=ball((0,0,1.992),(1.321,.308,1.137),snow,3);o.rotation_euler=(-.678,0,-.318)
 limb((0,-.052,1.95),(-.215,-.447,2.346),.064,ink)
 ball((-.215,-.447,2.346),(.182,)*3,heat)
 render('stash5',256,256,3.15,.969,18)
