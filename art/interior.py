"""Interior module atlas. Reuses Nordwald materials, camera and geometry.
Run from repo root: bash art/interior.sh.
"""
from pathlib import Path
exec(compile(Path('art/nordwald.py').read_text(),'art/nordwald.py','exec'))
s.cycles.use_denoising=False
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.48,.57,.65,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.65
# Six independent units on matching beveled steel mounting plates.
for kind in range(6):
 root=empty('Interior module',rot=pi/4)
 box((0,0,.065),(2.05,1.76,.13),ink,.06)
 for sign in (-1,1):
  box((sign*.93,0,.145),(.085,1.62,.038),amber,.012)
 if kind==0: # diesel generator
  box((0,0,.48),(1.72,1.14,.65),slate,.11)
  box((0,0,.87),(1.49,1.05,.22),amber,.055)
  for i in range(7):box((-.63+i*.21,-.59,.48),(.055,.058,.42),ink,.01)
  box((.52,-.65,.81),(.45,.1,.29),ink)
  box((.52,-.705,.83),(.25,.02,.08),mint,.006)
  for x in [-.63,-.43]:
   pipe((x,.26,1.08),.09,.31,pale)
   pipe((x,.26,1.22),.12,.06,jet)
 elif kind==1: # hydroponics
  for x in [-.5,.5]:
   box((x,0,.55),(.78,1.47,.31),slate,.045)
   box((x,0,.76),(.69,1.34,.115),ink,.03)
   for y in [-.47,0,.47]:
    pipe((x,y,.85),.17,.12,pale)
    for k in range(6):
     a=k*pi/3
     ball((x+.10*cos(a),y+.10*sin(a),.99),(.22,.15,.23),green,2).rotation_euler.z=a
  for x in [-.87,.87]:
   for y in [-.67,.67]:box((x,y,1.02),(.075,.075,1.65),pale)
  box((0,0,1.8),(1.94,.26,.12),slate)
  box((0,0,1.72),(1.7,.15,.035),med)
 elif kind==2: # workbench
  for x in [-.72,.72]:
   for y in [-.5,.5]:box((x,y,.49),(.13,.14,.82),slate)
  box((0,0,.91),(1.82,1.2,.18),pale,.035)
  box((-.48,.08,1.09),(.67,.54,.27),amber,.04)
  box((-.47,.08,1.26),(.49,.43,.09),ink)
  pipe((.45,.17,1.15),.17,.24,slate,12,(0,pi/2,0))
  for i in range(4):box((.4+i*.12,-.39,1.04),(.07,.34,.055),ink,.02,(0,0,i*.17))
  box((0,.56,1.33),(1.8,.08,.75),slate)
  for i in range(6):box((-.65+i*.23,.49,1.43),(.105,.066,.32),pale,.015)
 elif kind==3: # medical station
  box((-.2,0,.57),(.78,1.47,.13),pale,.055)
  for x in [-.52,.12]:
   for y in [-.53,.53]:box((x,y,.32),(.10,.10,.53),slate)
  box((-.2,0,.73),(.73,1.36,.2),snow,.10)
  box((-.2,.43,.90),(.63,.39,.15),mint,.06)
  box((.61,.3,.72),(.48,.54,1.15),slate,.07)
  box((.61,.01,.98),(.41,.026,.32),ink)
  box((.61,-.024,1.01),(.28,.025,.11),med)
  for w,h in [(.22,.07),(.07,.22)]:box((.61,-.027,.61),(w,.024,h),snow)
 elif kind==4: # dorm
  for x in [-.46,.46]:
   box((x,0,.48),(.78,1.52,.13),slate)
   for y in [-.68,.68]:box((x,y,.29),(.64,.1,.40),ink)
   box((x,0,.63),(.73,1.44,.19),pale,.06)
   box((x,-.18,.76),(.70,.95,.12),blue,.03)
   box((x,.49,.79),(.62,.34,.13),snow,.06)
  box((0,.79,1.06),(1.7,.1,.65),slate)
 else: # access hatch
  box((0,0,.17),(1.72,1.35,.1),pale)
  for y in [-.54,-.27,0,.27,.54]:box((0,y,.255),(1.42,.19,.075),ink,.012)
  for x in [-.67,.67]:
   box((x,0,.33),(.095,1.6,.15),amber)
   for y in [-.61,.61]:box((x,y,.65),(.08,.08,.73),slate)
   box((x,0,1.02),(.1,1.58,.1),pale)
 render('interior'+str(kind),256,256,3.54,.55,12);clear_props()
# Distinct civil outfits without firearms, two gait frames plus rest.
for char in range(2):
 col=blue if char==0 else green
 skin=material('Face '+str(char),'c79875' if char==0 else 'a77a57')
 for frame in range(3):
  root=empty('Resident',rot=-.18)
  sway=0 if frame==0 else (-1 if frame==1 else 1)
  for sign in [-1,1]:
   y=sign*sway*.16
   box((sign*.135,y,.39),(.22,.21,.65),ink,.045,(-sign*sway*.19,0,0))
   box((sign*.135,y-.065,.10),(.25,.35,.18),jet,.055)
  box((0,0,.94),(.59,.43,.54),col,.13)
  box((0,-.23,.99),(.36,.1,.29),slate,.045)
  box((0,-.285,1.035),(.24,.02,.055),cream)
  for sign in [-1,1]:
   limb((sign*.32,0,1.11),(sign*.37,-sign*sway*.14,.77),.17,col)
   ball((sign*.37,-sign*sway*.14,.72),(.17,.18,.20),skin)
  ball((0,-.04,1.40),(.49,.45,.53),skin,3)
  ball((0,.015,1.55),(.53,.48,.30),ink,3)
  box((0,-.21,1.54),(.45,.2,.08),ink,.03)
  for sign in [-1,1]:box((sign*.108,-.254,1.42),(.055,.02,.03),jet,.008)
  render('resident'+str(char*3+frame),160,160,2.4,.63,12);clear_props()
