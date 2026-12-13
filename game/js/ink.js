export const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const style=getComputedStyle(canvas)
export const ink=style.getPropertyValue('--ink'), paper=style.getPropertyValue('--paper'),gold=style.getPropertyValue('--gold')
c.lineJoin=c.lineCap='round'
export function path(d,fill,line,width=2) {
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
}
export function oval(x,y,a,b,fill,line,width=2) {
  c.beginPath()
  c.ellipse(x,y,a,b,0,0,Math.PI*2)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
export function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
export function wash(y,h,...colors) {
  const grad=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col))
  return grad
}
export function label(text,x,y,size=22,color=ink,align='center',max=1200,serif=false) {
  c.font='bold '+size+'px '+(serif?'Georgia,serif':'Arial,sans-serif')
  c.textAlign=align
  c.textBaseline='middle'
  c.fillStyle=color
  c.fillText(text,x,y,max)
}
export function local(x,y,angle,sx,sy,draw) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);draw();c.restore()
}
