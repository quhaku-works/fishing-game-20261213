export function recordCatch(g,fish,kg,rate=fish.rate) {
  const entry={fish,kg,rate,value:Math.round(kg*rate),sold:false}
  g.log.push(entry)
  g.dex.add(fish.id)
  return entry
}
export const total = entries=>entries.reduce((sum,e)=>sum+e.value,0)
export function sellCatch(g) {
  g.money+=total(g.log.filter(e=>!e.sold))
  g.log.forEach(e=>e.sold=true)
}
export function closeDay(g) {
  sellCatch(g)
  g.best=Math.max(g.best,total(g.log))
  g.screen='close'
}
