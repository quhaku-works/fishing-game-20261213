import {SPOT_SCHEDULE_6 as spots} from './spot-schedule.js'
export const charge=seconds=>Math.min(1,seconds/1.5)
export function castRange(g,power) {
  const distance=g.tackle.cast*(.24+.76*power)
  const bed=spots[g.spot].depth*(distance/100)**spots[g.spot].slope
  return {distance,depth:Math.max(1,Math.min(bed,g.tackle.depth*(.22+.78*power))),x:380+distance*8}
}
export function arcPoint(range,t) {
  return [360+(range.x-360)*t,220+259*t-(340+range.distance*4)*t*(1-t)]
}
export const lureDepth=g=>g.range.depth*Math.min(1,g.age/1.35)
