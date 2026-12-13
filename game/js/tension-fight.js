export function startFight() {
  return {tension:20,stamina:100,line:100,slack:0,running:true,direction:1}
}
export function reelOrGive(f,fish,limit,held,age,dt) {
  const cycle=age%(3.4+fish.bite*.25)
  f.running=cycle<1.1+fish.pull/100
  f.direction=Math.floor(age/(3.4+fish.bite*.25))%2?-1:1
  const pull=f.running?fish.pull*1.55:fish.pull*.15
  const reelLoad=held?27:0
  const slack=held?14:85
  f.tension=Math.max(0,f.tension+(pull+reelLoad-slack)*dt)
  f.slack=held?0:f.slack+dt
  f.line=Math.max(0,Math.min(100,f.line+dt*(held?(f.running?-6:-29):6)))
  if(held&&!f.running) f.stamina=Math.max(0,f.stamina-dt*32)
  if(f.tension>limit)return 'snapped'
  if(f.slack>2.65)return 'escaped'
  if(!f.stamina&&!f.line)return 'landed'
}
