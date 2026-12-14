import {c,ink,paper,gold,box,oval,path,local,wash,label} from './ink.js'
import {seededRandom} from './rng.js'
import {SPECIES_CATALOG_48 as fish} from './species-catalog.js'
import {swimmer} from './render-fish.js'
import {candidatePool} from './bite-reading.js'
export const coverShot=['cover','start'].includes(new URLSearchParams(location.search).get('shot'))
const skies=[
 ['#e97249','#ffb852','#ffe59b','#ba634b','#60464a','#258f8f'],
 ['#449abb','#95dce1','#fff1bc','#588e95','#305963','#20a49e'],
 ['#302455','#975486','#ff9461','#683960','#362746','#435784'],
 ['#101a36','#25406a','#667aad','#353e64','#1b2948','#274662']
]
let backdrop,key
export function drawHarbor(g,t) {
  if(key!==g.time*10+g.spot){
    key=g.time*10+g.spot
    paintSkyAndSea(g)
    backdrop=document.createElement('canvas')
    backdrop.width=1280;backdrop.height=800
    backdrop.getContext('2d').drawImage(c.canvas,0,0)
  }else c.drawImage(backdrop,0,0)
  // Two shoals drift at different depths between the pilings and reeds.
  for(const [cx,cy,scale] of [[370,566,.86],[825,717,.77]]){
    local(cx+23*Math.sin(t*.6+cy),cy,-.16,scale,scale,()=>{
      for(let j=0;j<11;j++){
        const x=j*13,y=Math.sin(j*4.1)*(18+j%3*5)+4*Math.sin(t*3+j)
        local(x,y,0,.72+j%4*.11,1,()=>{
          path('M0 0 Q7 -7 19 0 L25 -4 L23 0 L25 4 L19 1 Q7 6 0 0Z','#85cec99c')
          path('M3 0 Q7 -2 16 0',null,'#fff3c2aa',1.5)
        })
      }
    })
  }
  const pool=[...new Set([4,6,9,2].flatMap(d=>candidatePool(g,d)))]
  const ids=g.spot===0&&g.time===0?[0,1,2]:Array.from({length:g.spot===2?6:3},(_,i)=>pool[i%pool.length].id)
  ids.forEach((id,i)=>{
    const right=i%2===1
    const x=[545,660,812,426,982,804][i]+Math.sin(t*.8+i)*33
    const y=[585,690,645,694,740,756][i]+Math.sin(t+i)*9
    swimmer(fish[id],x,y,[151,186,135,90,116,78][i],Math.sin(i+t*.85)*.13,right)
    if(i<3)ripples(x,503+i*12,42+Math.cos(t*2+i)*12)
    if(coverShot&&i<2){
      const cx=x+(right?-93:75),cy=y-(right?40:68)
      box(cx-74,cy-16,148,32,gold)
      label(fish[id].name,cx,cy+1,20,ink,'center',138)
    }else if(g.time===2&&i<2){
      box(x-57,y-57,114,26,gold)
      label(fish[id].name,x,y-43,15,ink,'center',106)
    }
  })
  for(let i=0;i<30;i++)oval((i*131+t*13)%1280,415+i*37%110,4+4*Math.cos(t*2+i),1,paper)
}
function paintSkyAndSea(g) {
  const r=seededRandom(581+g.spot),[top,mid,base,far,near,sea]=skies[g.time]
  box(0,0,1280,365,wash(0,355,top,mid,base))
  const sun=[470,710,644,553][g.time],sy=[279,116,278,175][g.time]
  for(let i=18;i>0;i--)oval(sun,sy,76+i*8,76+i*8,'#fff9b508')
  oval(sun,sy,76,76,'#fff9c9')
  if(g.time===3)oval(sun+29,sy-17,71,71,mid)
  for(let i=0;i<58;i++){
    const x=r()*1320,y=r()*281,w=r()*148
    path('M'+x+' '+y+' q'+w*.25+' -2 '+w*.45+' -5 q25 -14 '+w*.55+' 4 l-30 3Z','#fff5cb44')
    box(x+20,y+6,w*.74,1,'#fff4c982')
  }
  for(let i=0;i<9;i++)local(535+r()*356,81+r()*128,r()*.5-.3,.5+r(),1,()=>{
    path('M-13 -4 Q-5 -5 0 0 Q6 -8 14 -7 Q5 -4 0 4Z',near)
  })
  for(let j=0;j<3;j++){
    const color=[far,near,ink][j]
    c.globalAlpha=[.52,.68,.92][j]
    let d='M-5 371'
    for(let x=-5;x<1300;x+=5){
      const y=336+j*19-Math.abs(x-536)*.17-16*Math.sin(x/50+j*3)-r()*6
      d+=' L'+x+' '+y
      if(j>0&&r()<.7){
        const h=r()*36
        path('M'+(x-7)+' '+(y+4)+' l7 -'+h+' l6 '+h+'Z',color)
      }
    }
    path(d+' V372Z',color)
  }
  c.globalAlpha=1
  local(42,314,0,.72,.72,()=>{
    path('M-23 0 L-12 -93 H12 L22 0 M-19 -94 H19 V-100 H-19 M-17 -122 L0 -137 L17 -122Z',ink)
    box(-11,-121,22,21,gold)
    for(let i=-13;i<=13;i+=13)box(i-2,-122,4,23,ink)
    path('M-11 -87 L-16 -12 L-4 -15 L-4 -87Z',mid)
  })
  box(0,354,1280,446,wash(354,446,sea,'#127782','#095162','#052b3a'))
  for(let i=0;i<1000;i++){
    const y=355+r()*200,x=r()*1300,w=5+r()*90
    const glint=Math.abs(x-sun)<r()*(60+(y-354)*1.25)
    path('M'+x+' '+y+' q'+w*.3+' -5 '+w*.6+' -1 l'+w*.4+' -2 l-'+w*.6+' 5Z',glint?r()<.45?base:mid:r()<.5?'#04354566':'#c8fff654')
  }
  for(let i=0;i<16;i++){
    const x=r()*1280,y=400+r()*400
    path('M'+x+' 487 l-100 313 h'+r()*90+'Z','#8afce809')
    for(let j=0;j<7;j++)path('M'+x+' '+(y+j*5)+' q45 -14 92 -6 t100 -6',null,'#7de0d621',1.4)
  }
  for(let x=0;x<1280;x+=10){
    const y=484+Math.sin(x*.05)*4+Math.sin(x*.098)*2
    box(x,y,11,316,'#00344333')
    box(x,y,11,r()*4,'#a0fff4a3')
  }
  for(let i=0;i<145;i++)oval(r()*1280,490+r()*310,r()*2,r()*2,'#a5f4e399')
  for(let i=0;i<26;i++){
    const x=r()*1280,y=555+r()*264
    for(let j=0;j<4;j++)path('M'+x+' '+(y+j*5)+' q32 -10 67 -3 t73 -3',null,'#a7ebe923',1)
  }
  if([2,5].includes(g.spot))for(let i=0;i<19;i++){
    const x=976+r()*412,y=405+r()*84+(g.spot===5?285:0)
    local(x,y,0,1,1,()=>{
      path('M-80 30 L-57 -34 L-16 -69 L19 -60 L60 -8 L90 32Z',near,ink,4)
      path('M-80 30 L-57 -34 L-16 -69 L7 -62 L-32 -26Z',far)
      path('M-57 -34 L-16 -69 L19 -60',null,mid,3)
    })
  }
  if(g.spot===3)for(let i=0;i<17;i++)path('M370 '+(412+i*5)+' q170 50 390 0 t520 8',null,'#fff7bd88')
  for(const x of [46,226,302,...(g.spot===4?[1040,1210]:[])]){
    box(x-20,404,40,396,ink)
    box(x-11,417,6,360,'#46716b')
    for(let j=0;j<7;j++)box(x-22,431+j*6,44,4,'#bc8850')
    ripples(x,492,62)
  }
  for(let i=0;i<(g.spot===1?65:31);i++){
    const x=i%2?r()*340:1280-r()*220
    local(x,828,r()*.44-.25,.6+r(),.38+r(),()=>{
      const col=['#062934','#0a4147','#116062'][i%3]
      path('M0 0 Q-31 -90 0 -197',null,col,5)
      for(let j=0;j<8;j++)local(-12*Math.sin(j*.4),-19*j-14,0,j%2?1:-1,1,()=>{
        path('M0 0 C-11 -32 28 -45 15 -80 C47 -34 12 -39 0 0',col)
        path('M0 0 Q4 -27 17 -46',null,'#77bc8b59',1.3)
      })
    })
  }
  box(0,402,339,34,ink)
  box(0,405,336,14,'#975838')
  for(let i=0;i<72;i++)box(r()*320,406+r()*12,r()*25,1.4,r()<.5?ink:mid)
  for(const x of [45,302]){
    box(x-17,369,34,66,ink)
    oval(x,369,17,5,'#cb8c53',ink)
    for(let j=0;j<4;j++)path('M'+(x-18)+' '+(380+j*6)+' l36 5',null,'#edb873',4)
  }
  if(g.time>=2||g.spot===4){
    const glow=c.createRadialGradient(45,335,1,45,335,128)
    glow.addColorStop(0,'#ffb031');glow.addColorStop(1,'#ff7b0000')
    box(0,190,200,300,glow)
    box(25,307,40,60,ink);box(30,314,30,43,'#ffed92')
    path('M18 307 L45 287 L72 307Z',ink)
  }
  for(let i=0;i<38000;i++)box(r()*1280,r()*800,1.5,1,r()<.5?'#fff5bf22':'#071c2824')
}
export function ripples(x,y,size) {
  for(let i=1;i<4;i++)oval(x,y,size*i*.48,size*i*.07,null,'#bcfff5a6',2)
}
export function splash(x,y,length,t) {
  const r=seededRandom(730)
  const s=Math.sqrt(length/270)
  local(x,y,0,s,s,()=>{
    ripples(0,5,133)
    for(let i=0;i<24;i++){
      const a=r()*2.6-1.3,h=(42+r()*121)*(1+.08*Math.sin(t*9+i))
      local(r()*118-59,0,a,1,h/100,()=>{
        path('M-31 1 Q4 -48 -12 -99 Q14 -72 14 -26 L30 0Z',i<14?'#76dcd1':'#fffadd')
        oval(-13,-108,3,8,paper)
        oval(14,-127,2,4,paper)
      })
    }
    for(let i=0;i<80;i++)oval(r()*330-165,r()*24-8,r()*23,r()*6,i%2?paper:'#89e2db')
  })
}
