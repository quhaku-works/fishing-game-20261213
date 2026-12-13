import assert from 'node:assert/strict'
// Capture the game's text and drive the real keyboard and animation handlers.
let frame,now=performance.now(),texts=[]
const noop=()=>{}
const grad=()=>({addColorStop:noop})
const context=new Proxy({
 fillText:text=>texts.push(String(text)),createLinearGradient:grad,createRadialGradient:grad
},{get:(obj,key)=>obj[key]??noop})
const canvas={getContext:()=>context}
Object.assign(globalThis,{
 window:{},document:{querySelector:()=>canvas,createElement:()=>canvas},
 location:{search:'?seed=7'},localStorage:{},getComputedStyle:()=>({getPropertyValue:()=>''}),
 requestAnimationFrame:fn=>frame=fn,Path2D:class{}
})
await import('../game/js/main.js')
function step(){
 texts=[]
 frame(now+=50)
}
function press(key){window.onkeydown({key});step()}
function release(){window.onkeyup({key:' '});step()}
function until(text){
 for(let i=0;i<240;i++){
   if(texts.includes(text))return
   step()
 }
 assert.fail('Missing '+text+' in '+texts.join(', '))
}
step()
press('h');until('HOW TO PLAY');press('Escape')
press('Enter')
for(let cast=0;cast<4;cast++){
 press(' ')
 for(let i=0;i<32;i++)step()
 release()
 until('HOOK NOW')
 press(' ')
 for(let i=0;i<500&&!texts.some(t=>t.startsWith('DAY $'));i++){
   if(texts.includes('REST  /  HOLD TO REEL'))press(' ')
   else release()
 }
 assert.ok(texts.some(t=>t.startsWith('DAY $')))
 release()
 until('LOGBOOK')
}
assert.ok(texts.includes('MIDDAY - NORTH PIER'))
press('l');press('s')
const money=JSON.parse(localStorage.dawnLedger).money
assert.ok(money>=65)
press('Escape');press('g');press('ArrowRight');press('Enter')
assert.equal(JSON.parse(localStorage.dawnLedger).money,money-65)
press('Escape')
press('w');press('w');press('w')
until('DAY 1 CLOSED')
assert.equal(JSON.parse(localStorage.dawnLedger).best,money)
press('Enter')
assert.ok(texts.some(t=>t.startsWith('SUMMER')))
console.log('PASS keyboard playthrough, four landings, sell, equip, close, saved best and summer')
