import {SPECIES_CATALOG_48 as species} from './species-catalog.js'
export function candidatePool(g,depth) {
  const local=species.filter(f=>f.spots.includes(g.spot)&&f.low<=depth&&depth<=f.high)
  const active=local.filter(f=>f.times.includes(g.time)&&f.seasons.includes(g.season))
  return active.length?active:local.length?local:species.filter(f=>f.spots.includes(g.spot)&&f.low<=depth)
}
export function chooseBite(g,random) {
  const depth=g.range.depth
  const pool=candidatePool(g,depth)
  const score=f=>1/(1+Math.abs(g.tackle.rarity-f.rarity)*2)
  let roll=random()*pool.reduce((n,f)=>n+score(f),0)
  const fish=pool.find(f=>(roll-=score(f))<=0)||pool[0]
  const boost=(g.spot%3+g.time+g.season)/8
  const kg=fish.min+Math.round((fish.max-fish.min)*(.7*random()+.3*boost))
  return {fish,kg,rate:fish.rate+g.spot+g.time+g.season,depth:Math.min(depth,fish.high)}
}
export const telegraphDuration=fish=>[.78,1.65,1.22][fish.bite]
export function hookWindow(fish,elapsed) {
  const delta=elapsed-telegraphDuration(fish)
  return delta<0?'scared':delta<[.53,.88,.65][fish.bite]?'hooked':'lost'
}
