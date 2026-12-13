import {closeDay} from './logbook-ledger.js'
import {TACKLE_PROFILES_12 as gear} from './tackle-profiles.js'
export function newGame(save={}) {
  return {screen:'title',phase:'idle',spot:0,time:0,casts:0,day:save.day||1,
    get season(){return (this.day-1)%4},get tackle(){return gear[this.equipped]},
    equipped:save.equipped||0,selected:save.equipped||0,owned:new Set(save.owned||[0]),
    money:save.money||0,best:save.best||0,dex:new Set(save.dex),log:[],age:0,held:false}
}
export function advanceClock(g,wait=false) {
  g.phase='idle'
  g.held=false
  if(wait||++g.casts>=4) {
    g.casts=0
    if(g.time===3) closeDay(g)
    else g.time++
  }
}
export function nextDay(g) {
  g.day++
  g.time=0
  g.log=[]
  g.screen='play'
}
