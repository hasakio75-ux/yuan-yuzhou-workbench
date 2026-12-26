const fs=require('fs'),path=require('path'),crypto=require('crypto'),{pipeline}=require('stream/promises'),{execFile}=require('child_process')
const {protect}=require('./writer.cjs'),{review}=require('./review-ai.cjs')
const root=path.resolve(__dirname,'../审核任务'),cfg=path.join(root,'.settings'),py=path.resolve(path.dirname(process.execPath),'../../python/python.exe')
const bin=path.join(process.env.USERPROFILE,'Documents/Codex/Recovered/新品牌号/黄云章人物封面/tools/ffmpeg-9.1-essentials_build/bin')
fs.mkdirSync(root,{recursive:true})
const {model}=require('./review-sop.cjs')
const lib=path.resolve(__dirname,'../IP专属选题助手')
const ipNames=()=>fs.readdirSync(lib,{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(lib,d.name,'01-IP个人档案.md'))).map(d=>d.name)
const settings=()=>fs.existsSync(cfg)?JSON.parse(fs.readFileSync(cfg)):{model}
const all=new Map(),dir=j=>path.join(root,j.id),adminKey=crypto.randomUUID()
const put=(f,o)=>{fs.writeFileSync(f+'.tmp',JSON.stringify(o));fs.renameSync(f+'.tmp',f)}
function save(j,state){j.state=state;put(path.join(dir(j),'report.json'),j)}
for(const id of fs.readdirSync(root).filter(x=>/^[a-f0-9]{32}$/.test(x))){
 try{const j=JSON.parse(fs.readFileSync(path.join(root,id,'report.json')));if(j.id!==id)continue;all.set(id,j)
 if(['上传中','识别类型中','AI 审核中'].includes(j.state))save(j,j.tech?'待重试':'上传中断')
 if(j.state==='检测中')save(j,'排队中')
 }catch{}
}
function clean(){
 for(const [id,j] of all)if(Date.now()-j.time>86400000&&!['上传中','识别类型中','AI 审核中','检测中'].includes(j.state)){
 const d=dir(j);if(path.dirname(d)!==root||!/^[a-f0-9]{32}$/.test(id))continue
 try{for(const name of fs.readdirSync(d))if(/^(input\.mp4|voice\.mp3|report\.json|scan\.log|\d+\.jpg)$/.test(name))fs.unlinkSync(path.join(d,name))
 fs.rmdirSync(d);all.delete(id)}catch{}
 }}
clean();setInterval(clean,600000).unref()
function scan(j){return new Promise((ok,no)=>execFile(py,['-I','-X','utf8',path.join(__dirname,'review-scan.py'),bin],{cwd:dir(j),windowsHide:true,timeout:900000},(err,out)=>{
 try{if(err)throw err;ok(JSON.parse(out))}catch{no(Error('视频无法完整解码，请检查格式、时长或文件是否损坏'))}
}))}
let busy=false
async function pump(){
 if(busy)return;busy=true
 try{for(;;){
 const c=settings(),list=[...all.values()],j=list.find(x=>x.state==='排队中')||list.find(x=>x.state==='待 AI 审核'&&c.secret)
 if(!j)break
 try{
 if(!j.tech){save(j,'检测中');j.tech=await scan(j)
 if(j.tech.issues.some(x=>x.level==='reject')){j.scene='基础检测淘汰 · 跳过识别';j.result={verdict:'废片',summary:'分辨率低于 1K，终止评分，未调用 AI'};save(j,'已完成');continue}
 save(j,'待 AI 审核');continue}
 if(!c.secret)continue
 const usage=path.join(root,'.usage'),today=new Date().toLocaleDateString('sv-SE')
 const count=fs.existsSync(usage)?JSON.parse(fs.readFileSync(usage)):{}
 if(count.day===today&&count.n>=c.limit)throw Error('已达全团队每日限额')
 put(usage,{day:today,n:count.day===today?count.n+1:1})
 save(j,'识别类型中');j.result=await review(dir(j),j,await protect(c.secret,true),()=>save(j,'AI 审核中'));save(j,'已完成')
 }catch(e){j.error=/^(API |已达|视频无法|AI 返回)/.test(e.message)?e.message:'AI 未完成，请检查密钥、模型权限或网络';save(j,j.tech?'待重试':'检测失败')}
 }}finally{busy=false}
}
setImmediate(pump)
async function api(req,res,u){
 const local=req.socket.localAddress==='127.0.0.1',addr=req.socket.remoteAddress,op=u.pathname.split('/').pop(),id=u.searchParams.get('id'),j=all.get(id)
 const send=(v,status=200)=>{res.writeHead(status,{'Content-Type':'application/json;charset=utf-8'});res.end(JSON.stringify(v))}
 const deny=(msg='请求无效',code=400)=>send({error:msg},code)
 try{
 if(req.method==='GET'){
 if(op==='config'){const c=settings();return send({ips:ipNames(),model,ready:!!c.secret,...(local?{adminKey,team:fs.readFileSync(path.join(__dirname,'../团队拍摄需求/审片工作台入口.txt'),'utf8').trim(),limit:c.limit||10}:{})})}
 if(!j)return deny('记录不存在或已过期',404)
 if(op==='status')return send({...j,addr:undefined})
 if(op==='video'){
 const f=path.join(dir(j),'input.mp4'),size=fs.statSync(f).size,r=req.headers.range
 const m=r&&/^bytes=(\d+)-(\d*)$/.exec(r)
 if(r&&!m)return deny('范围无效',416)
 const start=m?+m[1]:0,end=m&&m[2]?Math.min(+m[2],size-1):size-1
 if(start>end)return deny('范围无效',416)
 res.writeHead(m?206:200,{'Content-Type':'video/mp4','Content-Length':end-start+1,'Accept-Ranges':'bytes',...(m?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{})})
 await pipeline(fs.createReadStream(f,{start,end}),res);return}
 return deny()}
 if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['x-review']!=='1')return deny('来源无效',403)
 if(op==='settings'&&local&&req.headers['x-admin']===adminKey){
 let raw='';for await(const b of req){raw+=b;if(raw.length>2048)return deny()}
 const v=JSON.parse(raw)
 if(v.clear){put(cfg,{model});return send({ok:true})}
 if(!Number.isInteger(v.limit)||v.limit<1||v.limit>200)return deny()
 if(!/^[!-~]{16,500}$/.test(v.key))return deny('请填写有效密钥')
 put(cfg,{secret:await protect(v.key),model,limit:v.limit});pump();return send({ok:true})}
 if(op==='retry'&&j&&j.state==='待重试'&&settings().secret){delete j.error;save(j,'待 AI 审核');pump();return send({ok:true})}
 if(op!=='upload')return deny()
 const account=u.searchParams.get('account')||''
 if(account&&!ipNames().includes(account))return deny('该 IP 不在团队名单中，请刷新后重选')
 const size=Number(req.headers['content-length'])
 if(!Number.isSafeInteger(size)||size<512||size>2147483648)return deny('请选择 2 GB 以内的视频')
 const stat=fs.statfsSync(root),list=[...all.values()],active=list.filter(x=>x.state==='上传中')
 if(active.length>=3||list.filter(x=>x.addr===addr).length>=20||stat.bavail*stat.bsize-active.reduce((n,x)=>n+x.size,0)-size<10*1024**3)return deny('上传繁忙、空间不足或本机已达 24 小时 20 条上限',429)
 const job={account,id:crypto.randomBytes(16).toString('hex'),addr,time:Date.now(),size,scene:'等待自动识别',kind:null}
 fs.mkdirSync(dir(job));all.set(job.id,job);save(job,'上传中')
 try{await pipeline(req,fs.createWriteStream(path.join(dir(job),'input.mp4'),{flags:'wx'}))}catch{save(job,'上传中断');return deny('上传中断')}
 save(job,'排队中');send({id:job.id});pump()
 }catch{if(!res.headersSent)deny('请求未完成，请检查主机配置');else res.destroy()}
}
module.exports=api

