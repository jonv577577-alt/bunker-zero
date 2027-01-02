"""Original assets for 010; shares the Nordwald art pipeline and materials."""
from pathlib import Path
exec(compile(Path('art/nordwald.py').read_text(),'art/nordwald.py','exec'))
s.cycles.samples=12
copper=material('Oxidized copper','75533b',.36)
purple=material('Ion crystal','557680',.35,.10)
yellow=material('Old industrial enamel','82775d',.25)
leaf=material('Silica fiber','586c4a')
for i in range(9):
 root=empty('Expedition prop',rot=pi/4)
 if i==0:
  random.seed(23)
  # Hardy dry grass and leaves grow directly from the ground, no collectible pedestal.
  for j in range(16):
   a=random.uniform(0,2*pi);r=random.uniform(.10,.55);x=r*cos(a);y=r*sin(a)
   h=random.uniform(.27,.73);lean=random.uniform(.09,.24)
   limb((x,y,.02),(x+lean*cos(a),y+lean*sin(a),h),.026,leaf)
   for k in range(2):
    t=.38+k*.32
    o=ball((x+lean*cos(a)*t,y+lean*sin(a)*t,h*t),(.09,.035,.24),leaf,2)
    o.rotation_euler=(.52,.22,a)
 elif i==1:
  box((0,0,.27),(1.21,.95,.54),ink,.04)
  box((0,0,.56),(1.13,.91,.08),copper)
  for j in range(5):pipe((-.4+j*.19,0,.66),.095,.7,pale,10,(pi/2,0,j*.11))
  box((-.32,-.53,.39),(.25,.06,.22),yellow)
 elif i==2:
  box((0,0,.23),(.86,.76,.46),slate,.048)
  box((0,0,.73),(.73,.65,.95),ink,.06)
  box((0,-.35,.92),(.57,.05,.35),blue,.035)
  for j in range(3):box((-.17+j*.17,-.385,.91),(.09,.025,.17),mint,.006)
  pipe((.27,.1,1.35),.04,.43,pale)
 elif i==3:
  box((0,0,.29),(1.28,.86,.56),slate,.055)
  for x in [-.42,0,.42]:
   pipe((x,0,.6),.14,.63,purple,12,(pi/2,0,0))
   box((x,-.4,.48),(.18,.05,.17),mint)
  box((0,0,.91),(1.33,.9,.13),ink)
 elif i==4:
  box((0,0,.16),(2.0,1.65,.32),slate,.09)
  box((-.45,0,.81),(.86,1.02,1.26),yellow,.08)
  box((-.45,-.55,1.15),(.62,.10,.41),ink)
  box((-.45,-.617,1.17),(.45,.018,.14),mint)
  for j in range(3):pipe((.48,.35-j*.35,.7),.20,.96,copper,12)
  pipe((.56,.54,1.7),.058,1.24,pale)
  ball((.56,.54,2.34),(.23,.23,.23),heat)
 elif i==5:
  box((0,0,.13),(1.55,1.55,.26),ink)
  pipe((0,0,.98),.65,1.7,copper,24)
  ball((0,0,1.86),(1.3,1.3,.45),yellow,2)
  for x in [-.75,.75]:pipe((x,0,.9),.09,1.76,pale)
  pipe((.44,-.38,1.9),.11,.42,pale)
 elif i==6:
  box((0,0,.12),(1.66,1.42,.24),ink)
  for y in [-.43,.43]:
   pipe((0,y,.7),.19,1.75,copper,14,(0,pi/2,0))
   for x in [-.64,.64]:pipe((x,y,.7),.25,.12,slate,14,(0,pi/2,0))
   for x in [-.52,.52]:box((x,y,.37),(.15,.16,.50),slate)
 elif i==7:
  ball((0,0,.37),(1.4,1.15,.75),slate,2)
  for j,(x,y) in enumerate([(-.35,.2),(.18,-.22),(.36,.31),(-.15,-.35)]):
   h=.75+j*.22;pipe((x,y,h/2+.24),.18,h,purple,5,(.13,-.25+j*.13,.2*j))
   ball((x,y,h+.18),(.37,.37,.48),blue,1)
 elif i==8:
  box((0,0,.12),(1.95,1.20,.18),slate,.025)
  for j in range(5):box((0,-.45+j*.22,.235),(1.91,.14,.095),material('Wet pallet wood','554c3f'),.014)
  for x,y,h in [(-.54,-.18,.32),(.35,.18,.49),(.02,-.34,.25)]:
   o=box((x,y,.28+h/2),(.63,.49,h),yellow,.035)
   for dy in [-.19,.19]:box((x,y+dy,.29+h/2),(.66,.055,h+.025),ink,.008)
  pipe((-.64,.36,.52),.19,.62,copper,12)
  box((.32,-.36,.73),(.35,.21,.06),pale,.02)
 render('exp'+str(i),256,256,3.54,.55,12);clear_props()
for i in range(5):
 root=empty('Fictional tool',rot=-.12)
 main=[slate,amber,green,blue,purple][i]
 length=[1.0,1.65,1.98,2.45,2.2][i]
 box((-.13,0,.5),(length*.63,.34,.30),main,.065)
 box((-.4,0,.39),(.18,.24,.46),ink,.045,(0,-.24,0))
 box((-.1,.02,.69),(length*.45,.29,.12),pale,.035)
 if i==0:
  box((.42,0,.51),(.46,.22,.20),ink,.04)
 elif i==1:
  for y in [-.12,.12]:pipe((.57,y,.56),.10,.92,ink,10,(0,pi/2,0))
  box((.33,0,.50),(.56,.39,.27),amber,.05)
 elif i==2:
  pipe((.77,0,.55),.09,1.05,ink,12,(0,pi/2,0))
  box((.34,0,.52),(.62,.28,.31),slate)
  box((-.10,0,.20),(.29,.21,.43),ink,.04,(0,.24,0))
 elif i==3:
  pipe((.83,0,.54),.075,1.50,slate,12,(0,pi/2,0))
  pipe((-.1,0,.79),.12,.58,ink,12,(0,pi/2,0))
  box((-1.02,0,.49),(.42,.28,.3),blue)
 else:
  for y in [-.19,.19]:box((.57,y,.56),(1.25,.13,.16),purple,.05)
  for j in range(4):box((.06+j*.24,0,.60),(.095,.30,.21),mint,.02)
  ball((1.13,0,.57),(.22,.23,.22),purple)
 if i>0:box((-.81,0,.5),(.34,.24,.26),ink,.05)
 render('weapon'+str(i),256,160,3.4,.42,12);clear_props()
