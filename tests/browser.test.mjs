import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--no-sandbox','--no-zygote','--single-process','--disable-gpu']})
try {
 const page=await browser.newPage({viewport:{width:768,height:480},deviceScaleFactor:1})
 const errors=[]
 await page.route('**/*',route=>{
   const path=new URL(route.request().url()).pathname
   return route.fulfill({path:'game'+(path==='/'?'/index.html':path)})
 })
 page.on('pageerror',e=>errors.push(e.message))
 for(const shot of ['cover','gear','logbook','dusk','']){
   await page.goto('http://localhost:8037/?shot='+shot+'&seed=7')
   await page.waitForTimeout(240)
   assert.deepEqual(errors,[])
   await page.screenshot({path:'/tmp/dawn-'+shot+'.png'})
 }
 await page.keyboard.press('Enter')
 await page.keyboard.press('g')
 await page.keyboard.press('ArrowRight')
 await page.keyboard.press('Escape')
 await page.keyboard.down('Space')
 await page.waitForTimeout(950)
 await page.keyboard.up('Space')
 await page.waitForTimeout(2500)
 await page.screenshot({path:'/tmp/dawn-bite.png'})
 assert.deepEqual(errors,[])
 console.log('PASS browser frames and cast without page errors')
} finally {await browser.close()}
