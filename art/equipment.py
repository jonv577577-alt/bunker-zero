"""Original equipment props for the Bunker Zero inventory, rendered into a five-cell atlas."""
from pathlib import Path
exec(compile(Path('art/nordwald.py').read_text(),'art/nordwald.py','exec'))
cloth=material('Worn olive canvas','63685a')
leather=material('Weathered straps','454039')
plate=material('Ballistic ceramic','4f5751',.1)
for i in range(5):
 root=empty('Equipment',rot=.12)
 if i in (0,1):
  box((0,0,.68),(.93,.45,1.18),cloth,.12)
  for x in [-.32,.32]:
   box((x,0,1.20),(.21,.49,.25),cloth,.065)
   box((x,-.25,.83),(.12,.09,.62),leather,.025)
  box((0,-.26,.40),(.84,.10,.14),ink,.025)
  if i==0:
   for x in [-.26,.26]:
    box((x,-.27,.64),(.29,.12,.29),slate,.035)
   box((0,-.29,.8),(.038,.035,.76),ink,.009)
  else:
   box((0,-.29,.88),(.70,.14,.67),plate,.05)
   for x in [-.23,0,.23]:box((x,-.41,.48),(.18,.19,.31),cloth,.027)
   for x in [-.39,.39]:box((x,-.2,.61),(.12,.35,.54),leather,.02)
 elif i==2:
  box((0,0,.72),(.87,.60,1.32),cloth,.11)
  box((0,-.29,1.15),(.90,.16,.39),cloth,.07)
  box((0,-.38,.59),(.69,.23,.56),leather,.06)
  for x in [-.30,.30]:box((x,-.48,.80),(.095,.055,1.13),ink,.018)
  for x in [-.51,.51]:box((x,0,.65),(.23,.34,.59),cloth,.055)
 elif i==3:
  box((0,0,.44),(1.18,.36,.41),slate,.055)
  for x in [-.36,-.12,.12,.36]:box((x,-.19,.42),(.10,.06,.32),ink,.009)
  pipe((-.64,0,.44),.16,.20,ink,12,(0,pi/2,0))
  pipe((.64,0,.44),.15,.18,pale,12,(0,pi/2,0))
  box((0,0,.67),(.88,.27,.08),ink)
 else:
  box((0,0,.38),(.72,.43,.68),ink,.06)
  box((0,0,.75),(.78,.49,.12),slate,.03)
  for x in [-.21,0,.21]:
   pipe((x,0,.91),.07,.28,plate,12)
  box((0,-.24,.41),(.50,.05,.22),leather,.02)
 render('kit'+str(i),256,256,2.30,.72,16);clear_props()
