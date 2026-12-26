const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1300,height:900}})
let errors=[]
p.on('pageerror',e=>{errors.push(e);console.error(e)});p.setDefaultTimeout(1800)
await p.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
await p.screenshot({path:'preview.png'})
assert.equal(await p.locator('#which option').count(),7)
for(let i=0;i<7;i++){
await p.selectOption('#which',String(i))
await p.evaluate(i=>report(i),i)
assert.ok(await p.isDisabled('#go'))
assert.equal(await p.locator('#paper,#matrix,#iplist').count(),0)
const file={name:'data.csv',mimeType:'text/csv',buffer:Buffer.from('作品名称,发布时间,播放量,完播率,2秒跳出率,粉丝增量\n实景案例'+i+',2026-12-01,123,3%,43%,5')}
await p.setInputFiles('#upload',file)
await p.click('#go')
assert.match(await p.innerText('#overview'),/123/)
await p.click('#tabB')
assert.match(await p.innerText('#videoPaper'),/实景案例/)
await p.click('button:text-is("近三个月")')
assert.equal(await p.locator('#raw tbody tr').count(),1)
await p.click('.controls button')
assert.ok(await p.isDisabled('#go'))
assert.equal(await p.locator('#paper').count(),0)
console.log(i,'ok')
}
await p.setInputFiles('#upload',{name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('bad')})
await p.waitForSelector('#preview:text("无法导入")')
assert.ok(await p.isDisabled('#go'))
assert.deepEqual(errors,[])
}finally{await b.close()}
})()
