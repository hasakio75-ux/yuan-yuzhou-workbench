const fs=require('fs'),p=require('path'),os=require('os'),assert=require('assert')
const base=fs.mkdtempSync(p.join(__dirname,'ds-api-')),host=p.join(base,'host'),ip='点石小易哥聊装修',dir=p.join(base,'IP专属选题助手',ip)
fs.mkdirSync(host);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(p.join(dir,'01-IP个人档案.md'),'test')
for(let f of ['accounts.cjs','signin.html','account-panel.html','studio.html','scenes.json','quota.cjs','writer.cjs','制作.py','示例.docx'])fs.copyFileSync(f,p.join(host,f))
let src=fs.readFileSync('team.cjs','utf8').split('function sync(){')[0].replace('17369','17470').replace('!localNet(req.socket.remoteAddress)','false')
fs.writeFileSync(p.join(host,'team.cjs'),src+"\naddress='127.0.0.2';create().listen(port,address)")
const native=fetch,fixture=JSON.parse(fs.readFileSync('sample.json','utf8').replace(/^\uFEFF/,'')),key='synthetic-test-only-12345'
let calls=0
global.fetch=async(url,o)=>{
 assert(url.startsWith('https://api.deepseek.com/chat/completions'));assert.equal(o.headers.Authorization,'Bearer '+key)
 let b=JSON.parse(o.body);assert.equal(b.model,'deepseek-flash');assert.equal(b.response_format.type,'json_object');let input=b.messages[1].content
 assert(JSON.parse(input[0].text).场景要求.camera);console.log('frames',input.filter(i=>i.type==='image_url').length)
 assert(input[0].text.includes('模拟案例'));assert(input.filter(i=>i.type==='image_url').length>=2)
 calls++;return Response.json({choices:[{message:{content:JSON.stringify(fixture)}}]})
}
fs.writeFileSync(p.join(host,'review-api.cjs'),'');require(p.join(host,'team.cjs'))
async function run(){
 const local='http://127.0.0.1:17470',lan='http://127.0.0.2:17470' 
 const password=require('crypto').randomUUID()
 async function login(origin,name,fail=false){
 const r=await native(origin+'/login',{method:'POST',headers:{origin},body:JSON.stringify({name,password})})
 if(fail)return assert(!r.ok)
 assert(r.ok);const cookie=r.headers.get('set-cookie').split(';')[0]
 const page=await(await native(origin,{headers:{cookie}})).text()
 assert(page.includes('id="accounts"'));new Function(page.split('<script>').pop().split('</script>')[0])
 return {cookie,'x-session':page.match(/'x-session':'([^']+)'/)[1]}
 }
 await login(lan,'first',true)
 const root=await login(local,'首管')
 let member={}
 async function post(route,data,admin=false,denied=false){
 const origin=admin?local:lan,r=await native(origin+'/'+route,{method:'POST',headers:{origin,...(admin?root:member)},body:Buffer.isBuffer(data)?data:JSON.stringify(data)})
 if(denied)return assert(!r.ok)
 if(!r.ok)throw Error(await r.text())
 if(route==='download')return assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0,2).toString(),'PK')
 return r.json()}
 const png=fs.readFileSync(p.join(os.tmpdir(),'mei103doc/check.png')),mp4=require('child_process').execFileSync(p.join(os.homedir(),'Documents/Codex/Recovered/新品牌号/黄云章人物封面/tools/ffmpeg-9.1-essentials_build/bin/ffmpeg.exe'),['-loglevel','error','-f','lavfi','-i','color=c=blue:s=320x240:d=3','-movflags','frag_keyframe+empty_moov','-f','mp4','pipe:1'])
 const v={provider:'deepseek',active:true,limit:2,key},data={provider:'deepseek',consent:true,ip,selected:['A06 老客户回访 · 入住体验采访','B03 设计风格与落地还原 · 一镜到底＋IP配音'],other:'',person:'测试',notes:'模拟案例',files:[{name:'示意.png',size:png.length},{name:'测试.mp4',size:mp4.length}]}
 await post('list',{},false,true)
 const add=(name,rights,allowed,id='',enabled=true)=>post('accounts',{op:'save',name,id,password,enabled,rights,allowed},true)
 await add('甲',['generate','download','ask'],[ip])
 member=await login(lan,'甲');await post('accounts',{},false,true)
 await post('setup',v,false,true);await post('start',data,false,true);await post('setup',v,true)
 const {id}=await post('start',data);await post('upload?id='+id+'&i=0',png);await post('upload?id='+id+'&i=1',mp4)
 let rec=await post('finish?id='+id,{});assert(rec.ticket)
 assert.equal((await post('list',{})).items[0].person,'甲')
 await post('download',{id,n:0},false,true)
 let j;for(let i=0;i<35;i++){await new Promise(r=>setTimeout(r,1000));j=(await post('list',{receipts:[rec]})).items[0];if(['failed','ready'].includes(j.phase))break}
 console.log(j.phase,j.notice,j.warn);assert.equal(j.outputs.length,2)
 for(let n of [0,1])await post('download',{...rec,n})
 await add('乙',[],[ip]);let first=member;member=await login(lan,'乙')
 assert.equal((await post('list',{})).left,3);assert.equal((await post('list',{receipts:[rec]})).items.length,0)
 await post('ask',{},false,true);await post('download',{...rec,n:0},false,true);await post('start',{...data,selected:data.selected.slice(0,1)},false,true)
 const uid=(await post('accounts',{},true)).users.find(x=>x.name==='乙').id
 await add('乙',['team'],[ip],uid);await post('list',{},false,true)
 member=await login(lan,'乙');assert.equal((await post('list',{})).items.length,1);await post('download',{id,n:0},false,true)
 await add('乙',['team','download','generate'],[],uid);member=await login(lan,'乙')
 assert.equal((await post('list',{})).items.length,0);await post('download',{id,n:0},false,true);await post('start',{...data,selected:data.selected.slice(0,1)},false,true)
 await add('乙',[],[],uid,false);await login(lan,'乙',true)
 member=first;await post('start',data,false,true);assert.equal(calls,2)
 
 const aa=(await post('accounts',{},true)).users.find(u=>u.name==='甲')
 const change=daily=>post('accounts',{...aa,op:'save',daily},true)
 assert.equal(aa.daily,3);assert((await post('list',{},true)).unlimited)
 await change(2);assert.equal((await post('list',{})).left,0)
 await change(7);assert.equal((await post('list',{})).left,5)
 await change(3)
 let alt=await login(local,'甲')
 let result=await native(local+'/list',{method:'POST',headers:{origin:local,...alt},body:'{}'})
 assert.equal((await result.json()).left,1)
 let q=await post('list',{});assert.equal(q.left,1);assert.equal(q.limit,3);await post('ask',{person:'测试',count:3,reason:'补拍'});const a=(await post('list',{},true)).requests[0];let d={id:a.id,grant:2};await post('decide',d,false,true);await post('decide',d,true);await post('decide',d,true,true);assert.equal((await post('list',{})).left,3);await post('start',data);
 const store=p.join(base,'团队拍摄需求'),quota=require('./quota.cjs')(store,()=>[])
 const admin=(await post('accounts',{},true)).users.find(u=>u.admin)
 for(let i=0;i<12;i++)assert(quota.spend(admin.id))
 assert.equal(quota.stats(admin.id).used,12)
 assert.equal(quota.stats(aa.id).left,3)
 assert.equal(quota.stats(aa.id).extra,2)
 const db=p.join(store,'.account-quota.json'),o=JSON.parse(fs.readFileSync(db));o.day='2000-01-01';fs.writeFileSync(db,JSON.stringify(o))
 const tomorrow=require('./quota.cjs')(store,()=>[]).stats(aa.id)
 assert.equal(tomorrow.used,0);assert.equal(tomorrow.extra,0);assert.equal(tomorrow.limit,3);console.log('PASS')
}
run().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)})

