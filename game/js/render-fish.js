import {c,ink,paper,gold,path,oval,local,wash} from './ink.js'
export function drawFish(f,x,y,length,angle=0,shadow=null,flip=false) {
  const s=length/100
  local(x,y,angle,flip?-s:s,s,()=>{
    const h=f.height/2,a=f.fin,k=f.fork,t=Math.min(21,h*.77+k*.36)
    if(f.name.endsWith('EEL')){
      path('M0 0 Q4 -10 24 -6 C56 5 69 5 100 -7 Q77 17 27 6 Q0 9 0 0Z',shadow||f.color,shadow?null:ink,1.5)
      if(!shadow){
        path('M2 2 Q13 0 35 4 T80 3',null,paper,2)
        oval(7,-2,2,2,ink)
      }
      return
    }
    const body='M0 -2 Q8 -9 18 -'+h*.82+' Q37 -'+h*1.42+' 63 -'+h*.67+' Q76 -4 83 -3 L83 4 Q74 5 61 '+h*.71+' Q29 '+h*1.54+' 6 6 L1 3 L9 2Z'
    const tail='M76 -2 Q89 -'+t*.45+' 100 -'+t+' L'+(100-k*.62)+' 0 L100 '+t+' Q88 '+t*.42+' 76 3Z'
    const dorsal='M23 -'+h*.78+' L31 -'+(h+a*.6)+' L32 -'+(h+2)+' L39 -'+(h+a)+' L40 -'+(h+3)+' L47 -'+(h+a*.81)+' L49 -'+h+' Q62 -'+(h+a*.45)+' 69 -'+h*.38+'Z'
    const fins='M29 '+h*.72+' Q30 '+(h+7)+' 41 '+(h+a*.55)+' L39 '+h*.71+' M52 '+h*.6+' L68 '+(h+3)+' L65 '+h*.4
    if(shadow){path([tail,dorsal,fins,body].join(' '),shadow);return}
    const detail=length>100
    for(const d of [tail,dorsal,fins])path(d,wash(-h,h*2,f.color,ink,f.color),ink,detail?1.25:2)
    if(detail)for(let i=0;i<7;i++){
      path('M81 0 L'+(98-Math.min(i,6-i)*.96)+' '+(i-3)*t*.27+' M'+(26+i*4)+' -12 l'+(5+i*.6)+' -10',null,'#b5e7df',.44)
    }
    path(body,wash(-h,h*2,ink,f.color,'#bce0e3','#fff6d6'),ink,detail?1.7:2.4)
    c.save();c.clip(new Path2D(body))
    if(detail){
      for(let j=-7;j<7;j++)for(let i=0;i<16;i++){
        path('M'+(21+i*3.8+(j%2)*1.9)+' '+j*2.7+' q2 1.5 0 2.7',null,j<0?'#ebffff58':'#16364458',.36)
      }
      path('M20 -11 Q45 -20 80 -3 M21 5 Q45 0 78 1',null,'#fffed9',.8)
    }
    for(let i=0;i<6;i++){
      if(f.pattern===1)path('M'+(23+i*9)+' -23 l5 0 -4 29Z',ink)
      if(f.pattern===2)oval(26+i*8,i%2?1:-4,2,2,ink)
    }
    if(f.pattern===3)path('M20 0 Q45 -6 80 0',null,ink,3)
    if(f.pattern===4) {
      path('M51 -11 A11 11 0 1 0 55 8 Q39 6 51 -11Z',gold,ink,1)
      path('M55 -9 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1Z',paper)
    }
    c.restore()
    if(detail) {
      path('M18 -10 Q28 -2 18 11 Q24 9 25 5 M16 -5 Q21 2 15 8 M1 3 L12 2 L14 0',null,ink,1)
      path('M24 2 Q34 -1 39 7 Q29 10 24 2Z',f.color,ink,.8)
      path('M26 3 l10 3 M27 5 l6 2',null,paper,.45)
    }
    oval(11,-3,3.2,3.2,gold,ink,1)
    oval(10.6,-3,2,2,ink)
    oval(10,-4,.76,.76,'white')
  })
}
