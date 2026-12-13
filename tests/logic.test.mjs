import assert from 'node:assert/strict'
import {SPECIES_CATALOG_48 as species} from '../game/js/species-catalog.js'
import {SPOT_SCHEDULE_6 as spots,TIME_WINDOWS_4 as windows,SEASONS_4 as seasons} from '../game/js/spot-schedule.js'
import {TACKLE_PROFILES_12 as gear} from '../game/js/tackle-profiles.js'
import {candidatePool,chooseBite,hookWindow} from '../game/js/bite-reading.js'
import {reelOrGive,startFight} from '../game/js/tension-fight.js'
import {total,recordCatch,sellCatch} from '../game/js/logbook-ledger.js'
import {seededRandom} from '../game/js/rng.js'
import {newGame,nextDay,advanceClock} from '../game/js/day-cycle.js'
import {castRange} from '../game/js/cast-physics.js'
assert.deepEqual([species.length,spots.length,gear.length,windows.length,seasons.length],[48,6,12,4,4])
console.log('PASS content counts')
const g=newGame()
const entries=[5,2,4,3].map((kg,i)=>recordCatch(g,species[i],kg))
assert.deepEqual(entries.map(e=>e.value),[70,50,60,60])
assert.equal(entries[3].rate,20)
assert.equal(total(g.log),240)
assert.equal(g.log.length,4)
sellCatch(g);sellCatch(g)
assert.equal(g.money,240)
for(let i=0;i<16;i++)advanceClock(g)
assert.equal(g.screen,'close')
assert.equal(g.best,240)
nextDay(g)
assert.equal(g.season,1)
console.log('PASS 3 kg x $20 = $60, 4 fish $240, sell once and rotate season')
const f=startFight(),moon=species[3]
assert.equal(reelOrGive(f,moon,gear[0].limit,true,1,1),'snapped')
const peak=f.tension
reelOrGive(f,moon,gear[0].limit,false,1.1,.1)
assert.ok(f.tension<peak)
assert.equal(hookWindow(moon,1.7),'hooked')
assert.equal(hookWindow(moon,.3),'scared')
assert.equal(hookWindow(moon,3),'lost')
console.log('PASS snap, give line, hook timing')
const a=seededRandom(7),b=seededRandom(7)
for(let i=0;i<100;i++)assert.equal(a(),b())
const dawn=candidatePool(newGame(),4)
assert.notDeepEqual(dawn,candidatePool({...newGame(),spot:2},4))
assert.notDeepEqual(dawn,candidatePool({...newGame(),time:1},4))
const seen=new Set()
for(g.spot=0;g.spot<6;g.spot++)for(g.time=0;g.time<4;g.time++)for(g.day=1;g.day<=4;g.day++)
 for(g.equipped=0;g.equipped<12;g.equipped++)for(let i=0;i<=10;i++){
  g.range=castRange(g,i/10)
  seen.add(chooseBite(g,a).fish.id)
 }
assert.equal(seen.size,48)
console.log('PASS seeded RNG, pools vary by spot and time, all 48 reachable')
