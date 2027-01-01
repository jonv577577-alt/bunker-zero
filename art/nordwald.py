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
red=material('Oxide','bc2624');heat=material('Beacon','ff3417',0,5)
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
 group=root;coat=red if enemy else amber;visor=heat if enemy else mint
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
  box((a*.219,-.25,1.152),(.083,.04,.09),cream)
  box((a*.34,.29,1.08),(.125,.157,.412),pale,.05)
  pipe((a*.34,.29,1.26),.067,.076,coat)
 pipe((0,0,1.302),.295,.158,jet)
 head=empty('Helmet');head.parent=body;head.location=(0,-.079,1.555);root=head
 ball((0,.01,.007),(.824,.775,.737),ink,3)
 box((0,-.264,.004),(.708,.267,.337),jet,.105)
 box((0,-.364,.038),(.579,.118,.183),red if enemy else blue,.056)
 box((0,-.426,.055),(.5,.03,.092),visor,.014)
 box((0,-.371,-.135),(.294,.151,.142),slate,.045)
 for j in [-1,0,1]:box((j*.066,-.448,-.139),(.028,.018,.08),jet,.004)
 ball((0,.014,.153),(.837,.797,.561),red if enemy else amber,3)
 box((0,-.326,.189),(.708,.244,.079),ink,.032)
 box((0,-.075,.415),(.122,.312,.041),cream if not enemy else ink)
 for a in [-1,1]:
  pipe((a*.39,0,.021),.148,.094,slate,12,(0,pi/2,0))
  pipe((a*.444,0,.021),.088,.035,coat,10,(0,pi/2,0))
 root=body
 arms=[]
 for a in (-1,1):
  arm=empty('Shoulder');arm.parent=body;arm.location=(a*.365,-.015,1.188);root=arm
  ball((0,0,0),(.344,.393,.349),coat)
  elbow=(a*.058,-.177,-.295)
  hand=(a*.026,-.413,-.432) if enemy else ((.122,-.741,-.072) if a==-1 else (-.186,-.472,-.098))
  limb((0,0,0),elbow,.235,coat);limb(elbow,hand,.183,slate)
  ball(hand,(.235,.225,.216),jet)
  if enemy:box((hand[0],hand[1]-.105,hand[2]),(.165,.063,.087),heat)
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
 for frame in range(1,81):
  s.frame_set(frame)
  x,y,_=group.location
  cam.location=(x,y-60*cos(pi/6),30+.67/cos(pi/6))
  s.render.filepath=os.path.abspath('build/'+('raider' if enemy else 'scout')+('%02d'%(frame-1))+'.png')
  B.ops.render.render(write_still=True)
if mode in ('scout','raider'):agent(mode=='raider')

def station():
 global root
 root=empty('Station 07',(0,0,0),-.23)
 concrete=material('Arctic concrete','596c7b')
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
 render('station',544,544,4.8,.59,22)

def pine(index):
 global root
 root=empty('Fir');random.seed(71+index)
 bark=material('Bark','493b33');needle=material('Needle','153442');tip=material('Tip','27525c')
 pipe((0,0,.49),.099,.96,bark,8)
 for i in range(4):
  r=(.755-.123*i)*(1 if not index else .86)
  z=.719+i*.457
  for j in range(8):
   a=j*pi/4+i*2.46+random.random()*.21
   length=r*(.83+random.random()*.27)
   # Each sloped bough carries its own cap of snow.
   for k in range(2):
    dist=length*(.49-.057*k);h=z+.085*k+random.random()*.052
    o=ball((dist*cos(a),dist*sin(a),h),(length*(1.285-.217*k),r*(.709-.117*k),.29-.095*k),snow if k else (tip if j%3 else needle),1 if k==0 else 2)
    o.rotation_euler=(0,.48+.112*i,a)
  B.ops.mesh.primitive_cone_add(vertices=10,radius1=r*.824,radius2=.041,depth=.94,location=(0,0,z+.331))
  o=B.context.object;o.data.materials.append(needle);o.parent=root
 B.ops.mesh.primitive_cone_add(vertices=9,radius1=.268,radius2=.008,depth=.822,location=(0,0,2.447))
 o=B.context.object;o.data.materials.append(snow);o.parent=root
def prop(index):
 global root
 if index<2:pine(index);span=3.25;up=1.165
 elif index==2:
  root=empty('Granite');span=2;up=.341
  for x,y,z,r in [(-.339,0,.28,.899),(.29,.156,.35,1.03),(.159,-.349,.16,.671),(-.494,-.277,.159,.45)]:
   ball((x,y,z),(r,r*.916,r*.93),slate,1)
   ball((x,y,z+.267*r),(r*.931,r*.858,r*.479),snow,2)
 elif index==3:
  root=empty('Barrier',rot=-.51);span=2.12;up=.424
  box((0,0,.143),(1.57,.745,.286),ink,.044)
  box((0,0,.609),(1.415,.514,1.112),pale,.07)
  box((0,-.266,.658),(1.386,.026,.37),ink,.008)
  for i in range(5):box((i*.255-.516,-.284,.66),(.119,.022,.377),amber,.005,(0,.382,0))
  box((0,0,1.18),(1.438,.551,.141),snow,.054)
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
