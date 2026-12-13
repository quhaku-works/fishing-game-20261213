import {c,canvas,box,oval,path,ink,paper,gold,label,local,wash} from './ink.js'
import {total} from './logbook-ledger.js'
import {SPECIES_CATALOG_48 as species} from './species-catalog.js'
import {SPOT_SCHEDULE_6 as spots,TIME_WINDOWS_4 as times,SEASONS_4 as seasons} from './spot-schedule.js'
import {TACKLE_PROFILES_12 as gear} from './tackle-profiles.js'
import {drawFish} from './render-fish.js'
export const buttons=[]
function sheet(x,y,w,h,color=paper) {
  box(x+5,y+7,w,h,'#08212a80')
  box(x,y,w,h,color)
  c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(x,y,w,h)
  c.lineWidth=1;c.strokeRect(x+6,y+6,w-12,h-12)
}
function button(key,text,x,y,w,h,active=false) {
  buttons.push({key,x,y,w,h})
  box(x,y,w,h,ink)
  box(x+2,y+2,w-4,h-5,active?gold:paper)
  label(text,x+w/2,y+h/2,21,ink,'center',w-12)
}
function dayArc(g,x,y,w){
  path('M'+(x+38)+' '+y+' q'+(w/2-38)+' -39 '+(w-76)+' 0',null,ink,2)
  times.forEach((_,i)=>{
    const cx=x+38+(w-76)*i/3,cy=y-(i===1||i===2?17:0)
    oval(cx,cy,19,19,i===g.time?gold:paper,ink)
    local(cx,cy,0,1,1,()=>{
      if(i===3)path('M4 -12 A12 12 0 1 0 11 6 Q-5 7 4 -12',ink)
      else {
        oval(0,0,7,7,ink)
        for(let j=0;j<8;j++)local(0,0,j*Math.PI/4,1,1,()=>box(-1,9,2,5,ink))
        if(i!==1){box(-14,2,28,9,i===g.time?gold:paper);box(-13,2,26,2,ink);box(-7,7,14,2,ink)}
      }
    })
  })
}
function landing(g){
  sheet(24,24,331,115)
  label(times[g.time]+' - '+spots[g.spot].name,189,55,26,ink,'center',305)
  dayArc(g,24,106,331)
  const sum=total(g.log),last=g.catch,n=g.log.length
  sheet(899,23,357,255)
  g.log.slice(-4).forEach((e,i)=>{
    const y=55+i*39
    if(e===last)box(909,y-19,337,38,gold)
    drawFish(e.fish,917,y,54,0,{stamp:true})
    label(e.fish.name,982,y,22,ink,'left',177)
    label((e===last?'+':'')+'$'+e.value,1235,y,23,ink,'right',76)
  })
  box(916,194,323,3,ink)
  label(n+' FISH - $'+sum,1078,219,32)
  label('DAY $'+(sum-last.value)+' + $'+last.value+' = $'+sum,1078,251,22,ink,'center',318)
  sheet(981,322,248,115,gold)
  label(last.kg+' kg x $'+last.rate,1105,356,35,ink,'center',225)
  label('+$'+last.value,1105,401,49)
}
const spotIcons=[
 'M-14 -6 H14 M-10 -6 V12 M9 -6 V12 M-13 2 H12',
 'M0 13 Q-7 1 1 -13 M0 7 Q-14 4 -10 -9 M0 8 Q12 1 10 -9',
 'M-15 9 L-4 -11 L6 9Z M3 2 L8 -5 L15 9 H6',
 'M-14 -6 Q-7 -12 0 -6 T14 -6 M-14 1 Q-7 -5 0 1 T14 1 M-14 8 Q-7 2 0 8 T14 8',
 'M-8 10 V-6 H8 V10Z M-12 -6 L0 -13 L12 -6 M0 0 V5',
 'M-13 -10 L-6 11 H6 L13 -10 M0 -10 V4 M-4 0 L0 4 L4 0']
function fishingHUD(g){
  if(g.phase==='landed')return landing(g)
  const idle=g.phase==='idle'
  sheet(20,18,358,132)
  label(times[g.time]+' - '+spots[g.spot].name,199,47,24)
  dayArc(g,22,96,354)
  label(seasons[g.season]+'   /   DAY '+g.day+'   /   CAST '+(g.casts+1)+' OF 4',199,129,16)
  sheet(846,18,414,176)
  spotIcons.forEach((d,i)=>{
    const x=862+i*65
    if(idle)buttons.push({key:String(i+1),x,y:32,w:60,h:48})
    box(x,32,59,48,i===g.spot?gold:'#e2d4ad')
    local(x+30,56,0,1.2,1.2,()=>path(d,null,ink,3))
  })
  if(idle){
    button('l','LOGBOOK',861,89,135,39)
    button('g','GEAR',1000,89,100,39)
    button('w','WAIT',1104,89,89,39)
    button('m',g.muted?'×':'♫',1197,89,47,39)
    label('Hold to cast   /   $'+g.money+'   /   '+g.tackle.name,1053,157,21,ink,'center',376)
  }else if(g.phase==='fight'){
    const f=g.fight
    label(f.running?'RUN  /  GIVE LINE':'REST  /  HOLD TO REEL',1053,103,23)
    label('TENSION '+Math.ceil(f.tension)+' / '+g.tackle.limit+'     LINE '+Math.ceil(f.line)+'%',1053,135,18)
    box(867,155,370,18,ink)
    box(870,158,364*f.stamina/100,12,gold)
    label(f.slack>2?'REEL NOW':'STAMINA',1053,165,13,f.stamina>60?ink:paper)
  }else{
    const hint={charge:'Release to cast',flight:'Casting',sink:'Watch the float',bite:g.hook?'HOOK NOW':'Wait for green',miss:g.reason}
    label(hint[g.phase],1053,115,27)
    label(g.phase==='miss'?'Cast spent':Math.round(g.range.distance)+' m cast   /   '+g.range.depth.toFixed(1)+' m depth',1053,158,21)
  }
}
function logbook(g){
  sheet(24,23,777,754)
  label('SPECIES '+g.dex.size+'/48',53,66,38,ink,'left',550,true)
  button('escape','BACK',658,42,120,44)
  species.forEach((f,i)=>{
    const x=44+i%6*123,y=103+Math.floor(i/6)*82,seen=g.dex.has(i)
    const cutout='#dfd4b3'
    box(x,y,119,78,seen?'#ffdf99':cutout)
    if(seen)drawFish(f,x+15,y+36,89)
    else{
      const size=Math.min(102,6800/(f.height+f.fin+8))
      drawFish(f,x+(119-size)/2,y+39+f.fin*size/260,size,0,{cutout})
    }
    if(seen)label(f.name,x+60,y+67,14,ink,'center',114)
  })
  sheet(818,23,437,754)
  label('CATCH RECEIPT',1036,69,35,ink,'center',390,true)
  label(seasons[g.season]+'   /   DAY '+g.day,1036,108,19)
  box(842,132,389,3,ink)
  g.log.forEach((e,i)=>{
    const y=158+i*Math.min(61,402/g.log.length)
    label(e.fish.name,844,y,20,ink,'left',178)
    label(e.kg+' kg',1066,y,19)
    label('$'+e.value+(e.sold?' ✓':''),1224,y,21,ink,'right')
  })
  if(!g.log.length)label('No fish landed yet',1036,290,24)
  box(842,550,389,3,ink)
  label('DAY TOTAL $'+total(g.log),1036,594,36,ink,'center',383)
  if(g.log.some(e=>!e.sold))button('s','SELL',847,633,379,62,true)
  else label(g.log.length?'SOLD':'EMPTY HOLD',1036,664,24)
  label('BALANCE $'+g.money,1036,731,26)
}
function tackleIcon(type,x,y){
  local(x,y,0,1,1,()=>{
    if(!type){
      path('M-41 29 Q12 -36 43 -23 V6',null,ink,5)
      oval(-15,19,10,10,gold,ink,4);oval(43,8,5,7,'#d24122',ink)
    }else if(type===1){
      path('M-21 1 v25 q-14 9 -16 -4 M25 3 v20 q-10 10 -15 -2',null,ink,3)
      path('M-43 -5 Q-31 -32 35 -3 L49 -14 V11 L35 1 Q-30 19 -43 -5Z','#df6535',ink,3)
      oval(-27,-7,6,6,paper,ink)
    }else{
      box(-29,-18,58,40,'#328b87')
      for(let j=-17;j<21;j+=6)oval(0,j,30,8,null,ink)
      oval(0,-21,35,10,gold,ink,3);oval(0,-21,11,4,ink)
      path('M26 16 Q52 4 48 26',null,ink,3)
    }
  })
}
function tackleShop(g){
  sheet(23,23,768,754)
  label('TACKLE',53,70,44,ink,'left',400,true)
  label('$'+g.money,538,70,32)
  button('escape','BACK',643,44,122,48)
  gear.forEach((a,i)=>{
    const x=44+i%3*243,y=114+Math.floor(i/3)*159
    buttons.push({key:'pick'+i,x,y,w:234,h:149})
    box(x,y,234,149,i===g.selected?gold:'#e6d7b1')
    if(i===g.selected){c.lineWidth=4;c.strokeStyle=ink;c.strokeRect(x,y,234,149)}
    tackleIcon(a.type,x+117,y+44)
    label(a.name,x+117,y+94,25)
    label(i===g.equipped?'EQUIPPED':g.owned.has(i)?'OWNED':'$'+a.price,x+117,y+126,20)
  })
  sheet(809,23,447,754)
  const a=gear[g.selected]
  label(a.name,1032,71,36,ink,'center',393,true)
  label('SELECTED   /   CURRENT',1032,113,18)
  ;['cast','depth','limit'].forEach((k,i)=>{
    const y=154+85*i,m=[100,32,125][i]
    label(['CAST','DEPTH','TENSION'][i],841,y,21,ink,'left')
    label(a[k]+' / '+g.tackle[k],1223,y,22,ink,'right')
    box(841,y+17,382,34,'#d6c6a3')
    box(841,y+17,382*a[k]/m,20,'#de7a23')
    box(841,y+39,382*g.tackle[k]/m,12,ink)
  })
  box(841,402,382,216,wash(402,216,'#ffc066','#ffe49d'))
  for(let i=0;i<4;i++)box(841,486+i*33,382,33,['#3a9d99','#23767a','#165565',ink][i])
  const x=861+a.cast*3.4,y=486+a.depth*3.8
  path('M856 478 Q'+(860+a.cast*1.6)+' '+(450-a.cast)+' '+x+' 486',null,ink,5)
  path('M'+x+' 486 V'+y,null,paper,4);oval(x,y,8,9,gold,ink)
  label('RARITY '+a.rarity+'  /  5',1032,651,22)
  if(g.selected===g.equipped)label('EQUIPPED',1032,714,24)
  else if(g.owned.has(g.selected)||g.money>=a.price)button('buy',g.owned.has(g.selected)?'EQUIP':'BUY & EQUIP   $'+a.price,842,682,380,61,true)
  else label('NEED $'+(a.price-g.money)+' MORE',1032,713,24)
}
export function renderScreen(g){
  buttons.length=0
  if(g.screen==='play')return fishingHUD(g)
  box(0,0,1280,800,'#08243066')
  if(g.screen==='log')return logbook(g)
  if(g.screen==='gear')return tackleShop(g)
  sheet(290,151,700,482)
  if(g.screen==='help'){
    label('HOW TO PLAY',640,209,42,ink,'center',640,true)
    ;['Pick a spot (1–6). Hold Space or press the water.',
    'Release to cast. Tap when the ring turns green.',
    'Give line on runs. Hold to reel during rests.',
    'Avoid overload and 2.65 seconds of slack.',
    'Four casts per window. W waits. Night ends the day.',
    'L opens the log. G opens gear. M toggles sound.',
    'Use arrows and Enter for gear. S sells your catch.'].forEach((s,i)=>label(s,640,271+i*38,22))
    button('escape','BACK',518,547,244,54,true)
  }else if(g.screen==='close'){
    label('DAY '+g.day+' CLOSED',640,239,54,ink,'center',630,true)
    label(g.log.length+' FISH   /   $'+total(g.log)+' SOLD',640,329,36)
    label('BEST DAY $'+g.best+'     BALANCE $'+g.money,640,416,26)
    button('enter','NEXT DAY',488,498,304,68,true)
  }else{
    drawFish(species[3],564,232,150)
    label('DAWN LEDGER',640,337,76,ink,'center',640,true)
    label('Read the water at first light, land fish without snapping',640,415,23)
    label("the line, and close the day's ledger in profit.",640,449,23)
    button('enter','START DAY',352,516,276,65,true)
    button('h','HOW TO PLAY',650,516,276,65)
  }
}
