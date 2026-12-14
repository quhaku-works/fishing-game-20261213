import {c,path,oval,label,ink,gold,paper,box} from './ink.js'
import {drawFish,swimmer} from './render-fish.js'
import {coverShot,ripples,splash} from './render-water.js'
import {arcPoint,lureDepth} from './cast-physics.js'
import {telegraphDuration,hookWindow} from './bite-reading.js'
import {SPOT_SCHEDULE_6 as spots} from './spot-schedule.js'
function coverTension(load,limit){
  const x=401,y=299,r=77
  c.save()
  c.lineCap='butt'
  function band(from,to,width,color){
    c.beginPath()
    c.arc(x,y,r,Math.PI*(1+from),Math.PI*(1+to))
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  path('M312 301 A89 89 0 0 1 490 301 V347 H312Z',paper,ink,4)
  band(0,1,24,ink)
  band(0,load,15,gold)
  band(.9,1,15,'#ed4026')
  const angle=Math.PI*load
  path('M401 299 l'+(-67*Math.cos(angle))+' '+(-67*Math.sin(angle)),null,ink,6)
  oval(x,y,8,8,gold,ink,4)
  label('TENSION',x,268,22,ink,'center',98)
  label(Math.ceil(load*limit)+' / '+limit,x,327,32)
  c.restore()
}
export function drawAnglerAndLine(g,t) {
  const {phase:p,range:r,age,fight:f}=g
  const landed=p==='landed',fight=p==='fight'
  const load=landed?.87:fight?f.tension/g.tackle.limit:0
  const tx=360+137*load,ty=220-155*load+112*load*load
  const rod='M205 335 Q'+(307+load*15)+' '+(253-load*188)+' '+tx+' '+ty
  path(rod,null,ink,6)
  path(rod,null,'#d08439',2)
  for(const u of [.27,.49,.7,.88]){
    const v=1-u
    oval(205*v*v+2*v*u*(307+load*15)+tx*u*u,335*v*v+2*v*u*(253-load*188)+ty*u*u,4,4,ink)
  }
  oval(tx,ty,5,5,ink)
  path('M132 307 L208 302 L242 379 L265 390 L265 401 L222 401 L183 349 L150 393 L168 402 L91 402 L117 375Z',ink,ink,4)
  path('M137 322 L160 336 L125 383 L116 380Z M192 328 L215 338 L232 374Z','#38505a')
  path('M114 370 L145 380 M213 376 L242 373',null,'#bb6936',5)
  path('M146 224 L171 241 L189 263 L214 310 L177 326 L107 308 Q109 259 146 224Z','#de7328',ink,6)
  path('M144 227 L183 244 L165 265 L153 246 L122 276Z',gold)
  path('M127 254 Q138 276 122 307 L181 326 L200 309 L161 289 L156 255Z','#813e28')
  path('M148 200 L192 199 L195 216 L205 223 L196 227 L191 244 L161 235Z','#ffc377',ink,4)
  path('M145 204 L189 205 L181 221 L168 218 L164 228 L145 223Z M179 227 L198 226 L192 250 L176 239Z',ink)
  path('M104 209 Q111 199 134 197 L142 170 Q165 156 183 173 L192 193 L224 201 Q203 211 104 209Z',gold,ink,5)
  path('M134 196 L138 186 L190 184 L193 194Z',ink)
  path('M154 226 Q148 246 178 252 L179 240Z M151 231 Q96 206 61 235 L99 231 L82 245 Q104 244 151 231Z','#ca3921',ink,3)
  path('M150 261 Q164 282 185 308 L225 293 L235 309 L184 337 Q151 326 132 288',gold,ink,5)
  path('M149 289 L179 318 L210 309 M123 298 L112 302 M147 179 L156 174',null,'#fff1a8',3)
  path('M218 296 L237 281 L250 287 L242 302 L227 309Z','#ffbd71',ink,4)
  oval(240,318,14,14,ink);oval(240,318,9,9,gold);oval(240,318,5,5,ink)
  if(landed||fight){
    const color=load>.9?'#ff4e31':load>.68?'#ffe15e':'#a8ffde'
    if(coverShot)coverTension(load,g.tackle.limit)
    else {
      c.beginPath();c.arc(345,272,42,Math.PI,2*Math.PI)
      c.strokeStyle=ink;c.lineWidth=15;c.stroke()
      c.beginPath();c.arc(345,272,42,Math.PI,Math.PI*(1+load))
      c.lineWidth=8;c.strokeStyle=color;c.stroke()
      path('M345 273 l'+(-32*Math.cos(Math.PI*load))+' '+(-32*Math.sin(Math.PI*load)),null,ink,4)
      oval(345,273,6,6,ink)
    }
    const x=landed?606:445+f.line*4.5+f.direction*32*Math.sin(age*3)
    const y=landed?288:552+Math.cos(age*4)*18
    const length=landed?344:202
    if(landed)splash(892,487,length,t)
    else if(f.running)splash(x+length*.32,484,length,t)
    const line='M'+tx+' '+ty+' L'+x+' '+y
    path(line,null,ink,4+load*2)
    path(line,null,landed?'#fffa99':color,1.3+load*1.8)
    if(landed)drawFish(g.catch.fish,x,y,length,.42)
    else {
      drawFish(g.target.fish,x,y,length,.18)
      oval(x+74,y-89,42,24,ink)
      label(f.running?(f.direction>0?'→':'←'):'• • •',x+74,y-91,38,gold)
    }
  }else if(p==='charge'){
    c.setLineDash([9,8])
    const points=Array.from({length:33},(_,i)=>arcPoint(r,i/32).join(' '))
    path('M'+points.join(' L'),null,ink,5)
    path('M'+points.join(' L'),null,paper,2)
    c.setLineDash([])
    oval(r.x,479,10,10,gold,ink)
  }else if(['flight','sink','bite'].includes(p)){
    const bite=p==='bite',fish=g.target.fish
    const progress=bite?age/telegraphDuration(fish):0
    const hook=bite&&hookWindow(fish,age)==='hooked'
    const dip=hook?20:fish.bite===2?Math.sin(progress*Math.PI*2)**8*13:progress**(fish.bite===0?6:2)*12
    const [x,y]=p==='flight'?arcPoint(r,age/.72):[r.x,479+dip]
    const depth=bite?g.target.depth:Math.min(g.target.depth,lureDepth(g))
    const bottom=p==='flight'?y:y+260*depth/spots[g.spot].depth
    path('M360 220 L'+x+' '+y+' V'+bottom,null,ink,4)
    path('M360 220 L'+x+' '+y+' V'+bottom,null,paper,2)
    if(p!=='flight'){
      ripples(x,484,31+progress*24)
      const side=x>895?-1:1
      swimmer(fish,x+side*(bite?Math.max(0,1-progress)*106:106+100*(1-age/1.35)),bottom,136,side*Math.sin(age*4)*.25,side<0)
      oval(x,bottom,6,6,gold)
    }
    oval(x,y,9,15,'#ff5035',ink,3)
    box(x-8,y,16,6,paper)
    if(bite){
      const radius=22+65*Math.max(0,1-progress)
      oval(x,y,radius,radius,null,ink,9)
      oval(x,y,radius,radius,null,hook?'#70ffab':gold,6)
    }
  }
}
