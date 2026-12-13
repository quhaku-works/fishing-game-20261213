import {c,ink,paper,gold,path,oval,local,wash} from './ink.js'
export function swimmer(f,x,y,length,angle,flip) {
  const depth=Math.max(0,Math.min(1,(y-484)/316))
  c.save()
  c.globalAlpha=.88-.38*depth
  drawFish(f,x,y,length,angle,{flip,depth})
  c.restore()
}

function submerged(color,depth) {
  if(depth==null)return color
  const mix=.08+.62*depth
  const channels=[60,117,151].map((blue,i)=>
    Math.round(parseInt(color.slice(1+i*2,3+i*2),16)*(1-mix)+blue*mix))
  return 'rgb('+channels.join(',')+')'
}

export function drawFish(f,x,y,length,angle=0,{stamp=false,cutout,flip=false,depth}={}) {
  const shadow=stamp?ink:cutout?'#173942':null
  const s=length/100
  local(x,y,angle,flip?-s:s,s,()=>{
    const h=f.height/2,a=f.fin,k=f.fork,t=Math.min(21,h*.77+k*.36)
    const pigment=submerged(f.color,depth),belly=submerged('#fff6d6',depth)
    const accent=depth==null?gold:submerged('#ffd468',depth)
    if(f.name.endsWith('EEL')){
      const eel=!stamp&&f.pattern===4?'M0 0 Q6 -9 24 -5 C55 6 65 -17 100 4 Q83 -4 58 3 Q0 11 0 0Z':
        'M0 0 Q4 -10 24 -6 C56 5 69 5 100 -7 Q77 17 27 6 Q0 9 0 0Z'
      path(eel,shadow||pigment,shadow?null:ink,1.5)
      if(!shadow){
        path(f.pattern===4?'M2 1 Q28 6 57 1 T87 -1':'M2 2 Q13 0 35 4 T80 3',null,belly,2)
        if(f.pattern===2)for(let i=0;i<7;i++)oval(15+i*8,-3+Math.min(i*1.5,6),1.5,1.5,ink)
        if(f.pattern===4)path('M24 -5 A5 5 0 1 0 24 5 Q17 0 24 -5Z',accent)
        oval(7,-2,2,2,ink)
      }
      return
    }
    const ray=!stamp&&/SKATE|RAY/.test(f.name)
    const body=ray?`M0 0 Q17 -21 37 -${h+7} L55 -10 Q71 -2 100 0 Q71 2 55 10 L37 ${h+7} Q17 21 0 0Z`:
      'M0 -2 Q8 -9 18 -'+h*.82+' Q37 -'+h*1.42+' 63 -'+h*.67+' Q76 -4 83 -3 L83 4 Q74 5 61 '+h*.71+' Q29 '+h*1.54+' 6 6 L1 3 L9 2Z'
    // Keep the compact receipt stamps on their original outline.
    const tail=!stamp&&k<6?`M76 -2 Q87 -4 96 -${t} Q104 0 96 ${t} Q87 4 76 3Z`:
      'M76 -2 Q89 -'+t*.45+' 100 -'+t+' L'+(100-k*.62)+' 0 L100 '+t+' Q88 '+t*.42+' 76 3Z'
    const dorsal=!stamp&&a>=24?`M22 -${h*.7} Q27 -${h+a+9} 43 -${h+a} Q54 -${h+a*.8} 72 -4Z`:
      !stamp&&a<11?`M${k<6?18:42} -${h*.6} Q57 -${h+a*1.7} 69 -4Z`:
      'M23 -'+h*.78+' L31 -'+(h+a*.6)+' L32 -'+(h+2)+' L39 -'+(h+a)+' L40 -'+(h+3)+' L47 -'+(h+a*.81)+' L49 -'+h+' Q62 -'+(h+a*.45)+' 69 -'+h*.38+'Z'
    const fins='M29 '+h*.72+' Q30 '+(h+7)+' 41 '+(h+a*.55)+' L39 '+h*.71+' M52 '+h*.6+' L68 '+(h+3)+' L65 '+h*.4
    const appendages=ray?[]:[tail,dorsal,fins]
    if(!stamp&&/SPEAR|LANCE|GAR|MARLIN/.test(f.name))path('M-8 -2 L9 -4 V2Z',shadow||ink)
    if(shadow){
      path([...appendages,body].join(' '),shadow)
      if(cutout){
        oval(10,-2,1.9,1.9,cutout)
        path(ray?'M16 -3 Q26 -12 35 -19 M16 3 Q26 12 35 19':
          `M18 -${h*.59} Q28 0 18 ${h*.62} M30 1 l${8+k*.48} ${h*.38} -5 -5`,null,cutout,1.8)
      }
      return
    }
    const detail=length>100&&depth==null
    for(const d of appendages)path(d,wash(-h,h*2,pigment,ink,pigment),ink,detail?1.25:2)
    if(detail&&!ray)for(let i=0;i<7;i++){
      path('M81 0 L'+(98-Math.min(i,6-i)*.96)+' '+(i-3)*t*.27+' M'+(26+i*4)+' -12 l'+(5+i*.6)+' -10',null,'#b5e7df',.44)
    }
    path(body,wash(-h,h*2,ink,pigment,depth==null?'#bce0e3':pigment,belly),ink,detail?1.7:2.4)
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
      path('M51 -11 A11 11 0 1 0 55 8 Q39 6 51 -11Z',accent,ink,1)
      path('M55 -9 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1Z',paper)
    }
    c.restore()
    if(detail) {
      path('M18 -10 Q28 -2 18 11 Q24 9 25 5 M16 -5 Q21 2 15 8 M1 3 L12 2 L14 0',null,ink,1)
      path('M24 2 Q34 -1 39 7 Q29 10 24 2Z',f.color,ink,.8)
      path('M26 3 l10 3 M27 5 l6 2',null,paper,.45)
    }
    oval(11,-3,3.2,3.2,accent,ink,1)
    oval(10.6,-3,2,2,ink)
    oval(10,-4,.76,.76,'white')
  })
}
