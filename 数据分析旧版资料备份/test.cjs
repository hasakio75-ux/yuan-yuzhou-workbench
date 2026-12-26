const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1320,height:980}})
const errors=[]
p.on('pageerror',e=>{errors.push(e);console.error(e)})
p.setDefaultTimeout(2500)
await p.clock.setFixedTime(new Date('2026-12-22T12:00:00+08:00'))
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
await p.screenshot({path:'preview.png'})
for(let i=0;i<7;i++){
await p.locator('.ip').nth(i).click()
for(let j=0;j<=1;j++){
if(j)await p.getByText('近三个月',{exact:true}).click()
const data=await p.evaluate(()=>[selected,filtered.length,stats(filtered)[1],stats(filtered)[2],plan.length,plan[0].date])
console.log(data)
assert.equal(data[1],await p.locator('#raw tbody tr').count())
assert.equal(data[4],await p.locator('#calendar .review').count())
assert.equal(data[1],(j?[38,24,33,33,37,20,28]:[8,3,9,8,13,10,12])[i])
assert.doesNotMatch(await p.innerText('#paper'),/NaN|undefined|Infinity/)
await p.pdf({path:process.env.TEMP+'/diagnostic-'+i+'-'+j+'.pdf',preferCSSPageSize:true})
if(i===0&&j){
console.log(await p.innerText('#signals'));assert.equal(await p.locator('#seven .chapter').count(),7)
await p.screenshot({path:'report.png'})
await p.pdf({path:process.env.TEMP+'/video-check.pdf',preferCSSPageSize:true})
const d=p.waitForEvent('download')
await p.click('#calendar button')
console.log((await d).suggestedFilename())
}
await p.locator('.workLink').first().click()
await p.click('dialog button')
}
await p.click('#monthly button')
}
await p.click('#home .push')
assert.equal(await p.locator('#accounts tbody tr').count(),7)
await p.click('#matrix button')
await p.locator('.ip').first().click()
await p.locator('#monthly select').selectOption('3')
await p.setViewportSize({width:390,height:844})
console.log(await p.evaluate(()=>document.documentElement.scrollWidth))
assert.deepEqual(errors,[])
}finally{await b.close()}
})()
