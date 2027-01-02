"""Render four fictional armaments with the original scout character and gait."""
from pathlib import Path
import sys
weapon=sys.argv[-1]
source=Path('art/nordwald.py').read_text()
start=source.index(" if not enemy:\n  box((0,-.304")
end=source.index(" if mode=='cover':",start)
variants={
 'spread':""" if not enemy:
  box((0,-.31,.04),(.29,.83,.25),amber,.05)
  box((0,-.25,-.11),(.16,.18,.27),ink)
  for a in [-1,1]:
   pipe((a*.11,-.77,.04),.084,.52,ink,12,(pi/2,0,0))
   pipe((a*.11,-1.035,.04),.10,.07,pale,12,(pi/2,0,0))
  box((0,-.51,.19),(.31,.38,.08),slate)
 """,
 'carbine':""" if not enemy:
  box((0,-.36,.03),(.20,.83,.20),green,.045)
  box((0,-.27,-.17),(.13,.25,.35),ink,.03,(-.2,0,0))
  box((0,-.61,.05),(.23,.36,.19),slate)
  pipe((0,-.94,.035),.055,.56,ink,12,(pi/2,0,0))
  box((0,-.28,.19),(.14,.28,.10),pale)
 """,
 'needle':""" if not enemy:
  box((0,-.35,.025),(.18,.83,.20),blue,.035)
  box((0,-.24,-.11),(.11,.18,.24),ink)
  pipe((0,-.95,.035),.047,.79,pale,12,(pi/2,0,0))
  pipe((0,-.29,.21),.09,.46,ink,12,(pi/2,0,0))
  pipe((0,-.54,.21),.105,.075,blue,12,(pi/2,0,0))
 """,
 'ion':""" if not enemy:
  box((0,-.33,.035),(.34,.8,.26),slate,.045)
  box((0,-.21,-.13),(.15,.16,.28),ink)
  for a in [-1,1]:box((a*.14,-.83,.04),(.11,.64,.16),blue,.026)
  for j in range(4):box((0,-.40-j*.15,.18),(.21,.068,.07),mint,.012)
  ball((0,-1.14,.04),(.25,.25,.25),mint,2)
 """
}
assert weapon in variants
source=source[:start]+variants[weapon].rstrip()+"\n"+source[end:]
source=source.replace("s.cycles.samples=22","s.cycles.samples=11").replace("('raider' if enemy else 'scout')+('%02d'%(frame-1))",repr('loadout_'+weapon+'_')+"+('%02d'%(frame-1))")
exec(compile(source,'art/nordwald.py','exec'))
agent(False)
