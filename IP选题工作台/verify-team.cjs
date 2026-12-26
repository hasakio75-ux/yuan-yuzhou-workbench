const fs=require('fs'),assert=require('assert/strict'),path=require('path')
const admin='http://127.0.0.1:17369'
async function test(){
const dashboard=await (await fetch(admin)).text()
const headers={'x-owner':dashboard.match(/'x-owner':'([^']+)'/)[1]}
async function inbox(){return (await fetch(admin+'/inbox',{headers})).json()}
const {invite}=await inbox(),u=new URL(invite),origin=u.origin
const team=await (await fetch(origin)).text()
assert(team.includes('提交人')&&!team.includes('x-owner'))
const send=(route,data)=>fetch(origin+route,{method:data?'POST':'GET',headers:{origin,'x-brief':u.hash.slice(1)},body:Buffer.isBuffer(data)?data:data?JSON.stringify(data):undefined})
assert.equal((await fetch(origin+'/config')).status,403)
assert.equal((await send('/inbox')).status,400)
assert.equal((await fetch(admin+'/inbox')).status,403)
assert.equal((await fetch(admin+'/inbox',{headers:{...headers,origin}})).status,403)
let {ips,types}=await (await send('/config')).json()
console.log(origin,ips,types.length)
let results=await Promise.all(Array.from({length:7},async(_,i)=>{
const data=Buffer.from('DS-public-LAN-TEST-'+i)
const test={person:'内网模拟测试'+i,ip:ips[0],selected:types.slice(0,2),other:'',word:true,notes:'验证收件与隔离',files:[{name:'同名.jpg',size:data.length}]}
const {id,error}=await (await send('/start',test)).json();if(error)console.log(error)
assert(id)
assert.equal((await send('/finish?id='+id,{})).status,400)
assert.equal((await send('/upload?id='+id+'&i=0',data)).status,200)
let r=await (await send('/finish?id='+id,{})).json()
assert.deepEqual(Object.keys(r),['receipt'])
assert.equal(r.receipt,id.slice(0,8).toUpperCase())
return {id,data}
}))
const list=(await inbox()).items.filter(j=>results.some(k=>k.id===j.id));assert.equal(list.length,7)
assert.equal(new Set(list.map(i=>i.dir)).size,7)
for(const j of list){
const dir=path.resolve(j.dir)
assert.equal(path.dirname(dir),path.resolve('..','团队拍摄需求',ips[0]));assert(dir.endsWith(j.id.slice(0,8)))
assert.deepEqual(fs.readFileSync(path.join(dir,'01_同名.jpg')),results.find(k=>k.id===j.id).data)
assert(j.cmd.includes('Word')&&j.kinds.length===2)
assert(fs.readFileSync(path.join(dir,'需求.md'),'utf8').includes(j.person))
}
assert.equal((await (await fetch(admin+'/status',{headers:{...headers,origin:admin},method:'POST',body:JSON.stringify({id:list[0].id})})).json()).done,true)
console.log('7 uploads isolated; inbox and authorization verified')
for(const j of list){
for(const f of ['01_同名.jpg','需求.md','创作指令.txt'])fs.unlinkSync(path.join(j.dir,f))
fs.rmdirSync(j.dir)
fs.unlinkSync(path.resolve('..','团队拍摄需求','收件记录',j.id+'.json'))
}
}
test().catch(e=>{console.error(e.message.slice(0,140));process.exitCode=1})

