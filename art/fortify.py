"""Original Nordwald defence structures, fitted to the same camera and paving scale."""
from pathlib import Path
exec(compile(Path('art/nordwald.py').read_text(),'art/nordwald.py','exec'))
s.cycles.samples=10
steel=material('Weathered steel','58717d',.72)
danger=material('Warning paint','b48136',.66)
for i in range(6):
 root=empty('Fortification',rot=pi/4)
 if i==0:
  box((0,0,.1),(1.12,.87,.2),ink,.055)
  box((0,0,.63),(.96,.82,1.06),steel,.08)
  for x in [-.38,.38]: box((x,0,.62),(.13,.94,1.12),slate,.025)
  for x in [-.26,0,.26]: box((x,-.436,.65),(.12,.035,.72),danger,.01,(0,-.32,0))
  box((0,0,1.2),(1.1,.86,.12),pale,.035)
 elif i in (1,4):
  box((0,0,.075),(1.1,1.0,.15),slate,.05)
  for x in [-.46,.46]:box((x,0,.83),(.16,.30,1.5),steel,.035)
  box((0,0,1.58),(1.11,.35,.14),slate,.04)
  if i==1:
   box((0,0,.82),(.76,.22,1.27),steel,.035)
   for z in [.34,.60,.86,1.12]:box((0,-.132,z),(.72,.05,.075),ink,.015)
  else:
   box((0,.02,1.37),(.76,.22,.32),steel,.035)
  box((.46,-.192,.85),(.09,.03,.17),mint if i==4 else heat,.01)
 elif i==2:
  box((0,0,.1),(1.12,1.12,.20),slate,.06)
  for x in [-.36,.36]:
   for y in [-.36,.36]:
    pipe((x,y,.21),.08,.25,ink)
    ball((x,y,.36),(.16,.16,.10),blue)
  box((0,0,.23),(.5,.5,.13),steel,.035)
  box((0,0,.31),(.24,.24,.045),mint,.02)
 elif i==3:
  box((0,0,.10),(.64,.64,.2),slate,.06)
  pipe((0,0,.93),.075,1.7,steel)
  box((0,0,1.74),(.66,.48,.36),ink,.065)
  box((0,-.255,1.73),(.52,.06,.23),pale,.03)
  box((0,.18,1.96),(.6,.34,.09),danger,.025)
 else:
  for x,y,z,ang in [(-.25,.19,.18,.2),(.28,.14,.14,-.4),(-.17,-.24,.17,.85),(.16,-.18,.10,-.65)]:
   box((x,y,z),(.53,.27,.25),steel,.035,(.16,.21,ang))
 render('fort'+str(i),256,256,3.0,.53,10);clear_props()
