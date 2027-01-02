"""011 faction camp equipment, signal event props and two original travelers."""
from pathlib import Path
exec(compile(Path('art/nordwald.py').read_text(),'art/nordwald.py','exec'))
s.cycles.samples=10
clay=material('Ochre canvas','77634c',.6)
teal=material('Field teal','506b62',.6)
for i in range(4):
 root=empty('Living world',rot=pi/4)
 if i in (0,1):
  color=teal if i==0 else clay
  box((0,0,.12),(1.85,1.5,.24),slate,.075)
  for x in [-.73,.73]:
   for y in [-.56,.56]:box((x,y,.85),(.085,.085,1.55),ink)
  box((0,0,1.66),(1.95,1.67,.17),color,.09)
  box((0,.48,.61),(1.45,.57,.99),color,.09)
  box((0,-.44,.55),(1.5,.50,.82),slate,.07)
  for j in range(3):box((-.45+j*.45,-.42,1.02),(.34,.32,.14),pale,.03)
  pipe((.78,.53,1.72),.04,1.1,pale)
  box((.98,.52,2.1),(.4,.08,.28),mint if i==0 else amber,.025)
 elif i==2:
  box((0,0,.30),(1.35,1.10,.6),slate,.11)
  box((0,0,.65),(1.25,1.04,.16),clay,.06)
  for x in [-.52,.52]:box((x,0,.48),(.10,1.15,.84),ink,.02)
  ball((0,0,.82),(.18,.18,.18),mint)
  for x,y in [(-.6,.6),(.6,.6),(.6,-.6),(-.6,-.6)]:limb((0,0,.77),(x,y,.05),.025,pale)
 else:
  box((0,0,.14),(1.2,1.2,.28),ink,.06)
  pipe((0,0,.76),.10,1.2,slate)
  box((0,0,1.29),(.54,.44,.47),amber,.05)
  box((0,-.235,1.32),(.32,.025,.21),blue,.02)
  pipe((.16,.13,1.72),.035,.52,pale)
  ball((.16,.13,2.0),(.19,.19,.19),heat)
 render('life'+str(i),256,256,3.54,.55,10);clear_props()
for char in range(2):
 col=teal if char==0 else clay
 skin=material('Traveler skin '+str(char),'c39878' if char==0 else '9e6d4e')
 for frame in range(3):
  root=empty('Traveler',rot=-.18)
  sway=0 if frame==0 else (-1 if frame==1 else 1)
  for sign in [-1,1]:
   y=sign*sway*.16
   box((sign*.135,y,.39),(.22,.21,.65),ink,.045,(-sign*sway*.19,0,0))
   box((sign*.135,y-.065,.10),(.25,.35,.18),jet,.055)
  box((0,0,.94),(.59,.43,.54),col,.13)
  box((0,.31,1.01),(.49,.39,.66),slate,.07)
  box((0,-.235,.99),(.36,.1,.29),pale,.045)
  for sign in [-1,1]:
   limb((sign*.32,0,1.11),(sign*.37,-sign*sway*.14,.77),.17,col)
   ball((sign*.37,-sign*sway*.14,.72),(.17,.18,.20),skin)
  ball((0,-.04,1.41),(.33,.32,.40),skin,3)
  ball((0,.015,1.53),(.37,.35,.23),col,3)
  box((0,-.16,1.52),(.31,.14,.055),col,.022)
  for sign in [-1,1]:box((sign*.076,-.197,1.42),(.031,.015,.023),jet,.008)
  render('traveler'+str(char*3+frame),160,160,2.4,.63,10);clear_props()
