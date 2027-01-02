"""BUNKER ZERO original inventory items & salvage machine, orthographic renders."""
from pathlib import Path
exec(compile(Path('art/nordwald.py').read_text(),'art/nordwald.py','exec'))
s.cycles.use_denoising=False
steel=material('Brushed dark steel','7b837d',.75)
rust=material('Oxidized metal','805942',.48)
brass=material('Cartridge brass','998152',.65)
olive=material('Canvas','7e8067')
label=material('Worn kraft label','b5a88c')
rubber=material('Black rubber','343a36')
board=material('Circuit substrate','315b46')
seal=material('Medical red','a84236')
items=['metal','food','fiber','parts','data','cell','extraShield','extraSpeed','extraAmmo','extraKit','recycler']
for i,name in enumerate(items):
 root=empty(name,rot=.68)
 if i==0:
  for j in range(4):
   box((-.16+j*.10,.02-j*.08,.12+j*.15),(1.12,.72,.115),steel if j%2 else rust,.018,(0,0,j*.24))
  for x,y in [(-.42,-.27),(.48,.23)]:
   pipe((x,y,.68),.095,.18,ink,6)
 elif i==1:
  for x,y,z in [(-.33,0,.41),(.30,.15,.32)]:
   pipe((x,y,z),.29,.64,steel,32)
   pipe((x,y,z),.294,.39,olive,32)
   pipe((x,y,z+.325),.29,.055,pale,32)
   box((x,y-.296,z),(.26,.025,.19),label,.007)
  box((.20,-.37,.18),(.50,.42,.22),label,.04)
 elif i==2:
  for z in [.24,.49,.74]:
   for j in range(6):
    box((0,0,z+j*.014),(1.14,.81,.034),olive,.014,(0,0,(j%3-1)*.08))
  for x in [-.39,.39]:box((x,0,.50),(.10,.86,.62),rubber,.027)
 elif i==3:
  for x,y,h in [(-.36,.05,.39),(.36,.24,.52),(.3,-.35,.20)]:
   pipe((x,y,h),.27,.21,steel,12)
   for j in range(8):
    a=j*pi/4
    box((x+.28*cos(a),y+.28*sin(a),h),(.19,.14,.20),rust,.018,(0,0,a))
   pipe((x,y,h+.13),.12,.08,ink,12)
  box((-.1,0,.13),(1.25,.87,.15),rubber,.03)
 elif i==4:
  box((0,0,.14),(1.18,.85,.16),board,.025)
  for x in [-.35,-.06,.27]:
   box((x,.05,.28),(.22,.32,.14),ink,.016)
   for j in range(4):
    for dy in [-.20,.20]:box((x-.08+j*.054,.05+dy,.24),(.023,.105,.026),brass,.003)
  for j in range(6):
   box((-.49+j*.16,-.34,.24),(.095,.19,.045),brass,.003)
  for x in [-.49,.49]:pipe((x,.34,.22),.045,.06,steel,12)
 elif i==5:
  box((0,0,.53),(.78,.60,1.0),rubber,.07)
  for z in [.12,.91]:box((0,0,z),(.83,.64,.19),steel,.027)
  for x in [-.22,.22]:pipe((x,0,1.08),.09,.14,brass,12)
  box((0,-.31,.56),(.51,.055,.47),blue,.04)
  for j in range(3):box((-.16+j*.16,-.35,.56),(.08,.025,.30),mint,.007)
 elif i==6:
  box((0,0,.50),(.90,.24,1.15),steel,.09,(.18,0,0))
  box((0,-.15,.50),(.77,.06,.94),rubber,.06,(.18,0,0))
  for x in [-.31,.31]:box((x,-.19,.5),(.085,.04,.78),olive,.013)
 elif i==7:
  box((0,0,.46),(1.0,.4,.55),steel,.06)
  box((0,-.19,.44),(.77,.15,.24),rubber,.022)
  pipe((.51,0,.46),.18,.28,steel,12,(0,pi/2,0))
  pipe((-.51,0,.46),.14,.32,brass,12,(0,pi/2,0))
  for x in [-.3,0,.3]:box((x,0,.76),(.12,.34,.06),ink,.013)
 elif i==8:
  box((0,0,.23),(1.15,.72,.34),olive,.04)
  box((0,0,.42),(1.18,.75,.08),steel,.02)
  for x in [-.36,-.12,.12,.36]:
   pipe((x,0,.62),.073,.40,brass,16,(pi/2,0,0))
   pipe((x,-.26,.62),.056,.15,steel,16,(pi/2,0,0))
 elif i==9:
  box((0,0,.46),(1.15,.73,.78),olive,.11)
  box((0,-.39,.46),(.72,.055,.54),label,.045)
  box((0,-.425,.46),(.14,.025,.43),seal,.004)
  box((0,-.425,.46),(.43,.025,.14),seal,.004)
  for x in [-.48,.48]:box((x,-.05,.47),(.12,.76,.84),rubber,.025)
 else:
  box((0,0,.11),(1.67,1.18,.22),steel,.06)
  for x in [-.60,.60]:box((x,0,.36),(.18,.88,.53),rubber,.04)
  box((0,0,.77),(1.42,1.03,.84),rust,.06)
  box((0,-.56,.87),(.94,.12,.30),ink,.025)
  for x in [-.32,-.10,.12,.34]:pipe((x,-.64,.87),.055,.055,steel,8,(pi/2,0,0))
  box((0,0,1.28),(1.53,1.12,.26),steel,.05)
  box((0,0,1.43),(1.08,.67,.065),ink,.02)
  box((.55,-.48,1.14),(.19,.08,.27),olive,.02)
  ball((.55,-.54,1.17),(.10,.06,.10),mint)
 render('item-'+name,192 if i<10 else 256,192 if i<10 else 256,1.95 if i<10 else 2.6,.5 if i<10 else .75,16);clear_props()
