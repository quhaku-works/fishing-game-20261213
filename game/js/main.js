import {canvas} from './ink.js'
import {newGame,advanceClock,nextDay} from './day-cycle.js'
import {SPECIES_CATALOG_48 as species} from './species-catalog.js'
import {TACKLE_PROFILES_12 as gear} from './tackle-profiles.js'
import {seededRandom} from './rng.js'
import {castRange,charge} from './cast-physics.js'
import {chooseBite,hookWindow} from './bite-reading.js'
import {startFight,reelOrGive} from './tension-fight.js'
import {recordCatch,sellCatch} from './logbook-ledger.js'
import {drawHarbor} from './render-water.js'
import {drawAnglerAndLine} from './render-angler.js'
import {renderScreen,buttons} from './render-screens.js'
import {pluck} from './audio.js'

const params=new URLSearchParams(location.search)
const query=params.get('shot')
const shot=({start:'cover',play:'dusk',end:'logbook'})[query]||query
const random=seededRandom(Number(params.get('seed')??Date.now()))
let save={}
try{if(!shot)save=JSON.parse(localStorage.dawnLedger||'{}')}catch{}
const g=newGame(save)
let frozen=false,elapsed=0
function persist(){
  if(shot)return
  const {day,best,money,owned,dex,equipped}=g
  try{localStorage.dawnLedger=JSON.stringify({day,best,money,equipped,owned:[...owned],dex:[...dex]})}catch{}
}
function stageShot(){
  if(!['cover','logbook','gear','dusk'].includes(shot))return
  frozen=true
  g.screen='play'
  g.money=265
  if(shot==='gear'){
    g.screen='gear';g.selected=7
  }else if(shot==='dusk'){
    g.time=2;g.spot=2
    g.range=castRange(g,1)
    g.target=chooseBite(g,random)
    g.phase='fight';g.fight=startFight()
    g.age=.49
    reelOrGive(g.fight,g.target.fish,g.tackle.limit,true,g.age,g.age)
  }else{
    g.casts=3
    for(let i=0;i<18;i++)g.dex.add(i)
    ;[5,2,4,3].forEach((kg,i)=>g.catch=recordCatch(g,species[i],kg))
    if(shot==='logbook'){g.screen='log';g.phase='landed'}
    else g.phase='landed'
  }
}
function phase(name,hz){
  g.phase=name;g.age=0;g.held=false
  if(hz)pluck(hz,g.muted)
}
function miss(reason){
  g.reason=reason.toUpperCase()
  phase('miss',114)
}
function tick(dt){
  g.age+=dt
  const {phase:p,age}=g
  if(p==='charge')g.range=castRange(g,charge(age))
  if(p==='flight'&&age>=.72)phase('sink',262)
  if(p==='sink'&&age>=1.35){g.hook=false;phase('bite',355)}
  if(p==='bite'){
    const result=hookWindow(g.target.fish,age)
    if(result==='lost')miss('Too late')
    if(result==='hooked'&&!g.hook){g.hook=true;pluck(1020,g.muted)}
  }
  if(p==='fight'){
    const {fish,kg,rate}=g.target
    const result=reelOrGive(g.fight,fish,g.tackle.limit,g.held,age,dt)
    if(result==='landed'){
      g.catch=recordCatch(g,fish,kg,rate)
      persist();phase('landed',784)
    }else if(result)miss(result)
  }
  if((p==='landed'&&age>3.5)||(p==='miss'&&age>1.4)){
    advanceClock(g);persist()
  }
}
function castHookOrReel(){
  if(g.phase==='idle'){
    g.range=castRange(g,0)
    phase('charge',330)
  }else if(g.phase==='fight')g.held=true
  else if(g.phase==='bite'&&hookWindow(g.target.fish,g.age)==='hooked'){
    g.fight=startFight();phase('fight',490)
  }else if(['bite','sink','flight'].includes(g.phase))miss('Scared away')
}
function release(){
  g.held=false
  if(g.phase==='charge'){
    g.target=chooseBite(g,random)
    phase('flight',440)
  }
}
function input(key){
  frozen=false
  if(key==='m'){g.muted=!g.muted;pluck(660,g.muted);return}
  if(g.screen==='play'){
    if(key===' ')return castHookOrReel()
    if(g.phase!=='idle')return
    if(/^[1-6]$/.test(key))g.spot=Number(key)-1
    if(key==='w')advanceClock(g,true)
    if(key==='l')g.screen='log'
    if(key==='g'){g.selected=g.equipped;g.screen='gear'}
  }else if(g.screen==='title'){
    if(key==='enter'||key===' ')g.screen='play'
    if(key==='h')g.screen='help'
  }else if(g.screen==='close'){
    if(key==='enter')nextDay(g)
  }else if(key==='escape')g.screen=g.screen==='help'?'title':'play'
  else if(g.screen==='log'&&key==='s')sellCatch(g)
  else if(g.screen==='gear'){
    if(key.startsWith('pick'))g.selected=Number(key.slice(4))
    const delta={arrowright:1,arrowleft:-1,arrowup:-3,arrowdown:3}[key]
    if(delta)g.selected=(g.selected+delta+12)%12
    if(key==='buy'||key==='enter'){
      const cost=g.owned.has(g.selected)?0:gear[g.selected].price
      if(g.money>=cost){
        g.money-=cost;g.owned.add(g.selected);g.equipped=g.selected
      }
    }
  }
  pluck(530,g.muted);persist()
}
function hit(e){
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*1280/rect.width,y=(e.clientY-rect.top)*800/rect.height
  return buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
}
canvas.onpointermove=e=>canvas.classList.toggle('action',!!hit(e))
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  input(hit(e)?.key||' ')
}
canvas.onpointerup=canvas.onpointercancel=release
window.onkeydown=e=>{if(!e.repeat)input(e.key.toLowerCase())}
window.onkeyup=e=>{if(e.key===' ')release()}
window.onblur=release
let previous=performance.now()
function frame(now){
  const dt=Math.min(.05,(now-previous)/1000)
  previous=now
  if(!frozen){
    elapsed+=dt
    if(g.screen==='play')tick(dt)
  }
  drawHarbor(g,elapsed)
  drawAnglerAndLine(g,elapsed)
  renderScreen(g)
  requestAnimationFrame(frame)
}
stageShot()
frame(previous)
