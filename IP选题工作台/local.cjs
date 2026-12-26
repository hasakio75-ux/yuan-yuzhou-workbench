const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),os=require('os')
const {execFile}=require('child_process'),{pipeline}=require('stream/promises')
const base=path.dirname(__dirname),lib=path.join(base,'IP专属选题助手'),store=path.join(base,'本机脚本试跑'),queue=path.join(store,'收件记录')
const port=17371,admin='127.0.0.1',keyfile=path.join(__dirname,'.team-key')
fs.mkdirSync(queue,{recursive:true})
const key="",owner=crypto.randomUUID(),jobs=new Map()
const scenes=require('./scenes.json'),types=scenes.map(x=>x.name)
const ips=()=>fs.readdirSync(lib,{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(lib,d.name,'01-IP个人档案.md'))).map(d=>d.name)
const localNet=x=>/^192\.168\.[01]\.\d+$/.test(x)
const check=(v,m='提交无效，请刷新重试')=>{if(!v)throw Object.assign(Error(m),{public:true})}
const safe=f=>/^[^\\/:*?"<>|\x00-\x1f]{1,240}\.(?:jpe?g|png|gif|webp|heic|heif|bmp|avif|mov|mp4|m4v|avi|mkv|webm|wmv)$/i.test(f)
let address='',remote=null
function page(name){return fs.readFileSync(path.join(__dirname,name),'utf8')}
function invite(){return address?'http://'+address+':'+port+'/#'+key:''}
function ledger(){return fs.readdirSync(queue).filter(f=>/^[0-9a-f]{32}\.json$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(path.join(queue,f),'utf8'))}catch{return null}}).filter(Boolean).sort((a,b)=>b.time-a.time)}
async function read(req){let n=0,buf=[];for await(const v of req){n+=v.length;check(n<150000);buf.push(v)}return JSON.parse(Buffer.concat(buf))}
const engine=require('./local-codex.cjs')({ledger,scenes,lib,queue})
async function handler(req,res){
 const local=req.socket.localAddress===admin,origin='http://'+req.socket.localAddress+':'+port
 res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src blob: data:; media-src blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 const send=(o,status=200)=>{res.writeHead(status,{'Content-Type':'application/json;charset=utf-8'});res.end(JSON.stringify(o))}
 const html=s=>{res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(s)}
 if(!local&&(!localNet(req.socket.remoteAddress)||req.socket.localAddress!==address)||'http://'+req.headers.host!==origin||req.headers.origin&&req.headers.origin!==origin)return send({},403)
 try{
 const url=new URL(req.url,origin),route=url.pathname
 if(route==='/health')return send({app:'ds-local-v1'})
 if(req.method==='GET'&&route==='/')return html(page('local.html').replace('__OWNER__',local?owner:''))
 if(local?req.headers['x-owner']!==owner:req.headers['x-brief']!==key)return send({error:'请重新打开完整团队链接'},403)
 const addr=req.socket.remoteAddress
 const post=req.method==='POST'&&req.headers.origin===origin
 if(route==='/config'&&req.method==='GET')return send({ips:ips(),types,scenes,...engine.info(addr,local),invite:local?invite():undefined})
 if(route==='/list'&&post){await read(req);return send({items:ledger().map(engine.view),...engine.info()})}
 if(route==='/retry'&&post){check(engine.retry(engine.job((await read(req)).id)));return send({ok:true})}
 if(route==='/edit'&&post){const {id,n,text}=await read(req);const j=engine.job(id);check(j&&!['working','queued'].includes(j.phase)&&Number.isInteger(n)&&j.outputs[n]&&typeof text==='string'&&text.trim()&&text.length<18000);j.outputs[n].script=text.trim().split(/\r?\n/);fs.writeFileSync(path.join(queue,id+'.json'),JSON.stringify(j));return send({ok:true})}
 if(route==='/download'&&post){
  const {id,ticket,n,demo}=await read(req)
  let doc,name
  if(demo===true){doc=path.join(__dirname,'示例.docx');name='示例-餐桌放得下坐下以后呢.docx'}
  else{
   const j=engine.job(id),v=j&&engine.view(j,ticket,local)
   if(!v||!Number.isInteger(n)||n<0||n>=v.outputs.length)return send({error:'无权访问或文件未就绪'},403)
   name=(j.ip+'-'+j.id.slice(0,8)+'-'+(n+1)+'-'+j.kinds[n]).replace(/[^\p{L}\p{N}＋-]/gu,'_').slice(0,90)+'.docx'
   doc=engine.file(j,n)
  }
  const buf=Buffer.isBuffer(doc)?doc:fs.readFileSync(doc)
  res.writeHead(200,{'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(name),'Content-Length':buf.length})
  return res.end(buf)
 }
 check(post)

 if(route==='/start'){
  const {ip,selected,other,notes,files,person,provider,consent}=await read(req);const word=true;const cfg=engine.info();check(cfg.active&&cfg.provider===provider&&consent===true,'请确认素材授权并刷新重试');check(ledger().filter(j=>j.api&&engine.view(j,null,true).phase==='queued').length<40,'任务较多，请稍后提交')
  check(ips().includes(ip)&&Array.isArray(selected)&&selected.length&&selected.length<=types.length&&new Set(selected).size===selected.length&&selected.every(t=>types.includes(t)))
  check(selected.length<=engine.quota.stats(addr).left,'本机今日剩余次数不足，请申请加次或减少场景')
  check(typeof person==='string'&&person.trim()&&person.length<=30&&!/[\r\n]/.test(person),'请填写提交人姓名')
  check(typeof other==='string'&&other.length<100&&(!selected.includes('其他')||other.trim())&&typeof notes==='string'&&notes.length<=10000)
  check(Array.isArray(files)&&files.length<=12&&files.every(f=>typeof f.name==='string'&&safe(f.name)&&Number.isSafeInteger(f.size)&&f.size>0),'请选择不超过 12 个图片或视频文件')
  const size=files.reduce((a,b)=>a+b.size,0),st=fs.statfsSync(store)
  check(size<=5*1024**3,'单次最多 5 GB，请分批提交')
  check(jobs.size<40&&st.bavail*st.bsize-size-[...jobs.values()].reduce((a,b)=>a+b.size,0)>8*1024**3,'主机空间或并发额度不足，请联系负责人')
  const id=crypto.randomUUID().replaceAll('-',''),stamp=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).replaceAll(':','-')
  const dir=path.join(store,ip,stamp+'_'+id.slice(0,8))
  fs.mkdirSync(dir,{recursive:true})
  jobs.set(id,{id,provider,dir,ip,person:person.trim(),selected,other,notes,files,word:!!word,size,stamp,updated:Date.now(),n:0,from:req.socket.remoteAddress})
  return send({id})
 }
 const id=url.searchParams.get('id'),j=jobs.get(id);check(j&&!j.busy&&j.from===req.socket.remoteAddress)
 if(route==='/upload'){
  const f=j.files[j.n];check(f&&String(j.n)===url.searchParams.get('i')&&Number(req.headers['content-length'])===f.size)
  f.local=String(j.n+1).padStart(2,'0')+'_'+path.parse(f.name).name.slice(0,50)+path.extname(f.name)
  j.busy=true
  const dest=path.join(j.dir,f.local)
  try{await pipeline(req,fs.createWriteStream(dest+'.part',{flags:'wx'}));check(fs.statSync(dest+'.part').size===f.size);fs.renameSync(dest+'.part',dest);j.n++}
  finally{j.busy=false;j.updated=Date.now()}
  return send({n:j.n})
 }
 check(route==='/finish'&&j.n===j.files.length)
 const kinds=j.selected.map(t=>t==='其他'?'自定义 · '+j.other.trim():t)
 const brief=['# '+j.ip+' 拍摄需求',j.stamp,'提交人 '+j.person,'## 拍摄场景',...kinds.map((t,i)=>(i+1)+'. '+t),'## 运营备注',j.notes||'无','## 素材清单',...j.files.map(f=>f.local),j.n?'':'未提供素材'].join('\n\n')
 const cmd=''
 check(engine.info().active&&engine.info().provider===j.provider,"模型设置已变化，请刷新重试");check(j.selected.length<=engine.quota.stats(addr).left,'今日剩余次数不足，请先申请加次');const item={note:j.notes,id,addr,api:true,person:j.person,ip:j.ip,stamp:j.stamp,kinds,n:j.n,dir:j.dir,cmd,word:j.word,time:Date.now(),done:false}
 fs.writeFileSync(path.join(j.dir,'需求.md'),brief)
 const ticket=engine.init(item,j.files.map(f=>f.local))
 fs.writeFileSync(path.join(queue,id+'.json'),JSON.stringify(item),{flag:'wx'})
 jobs.delete(id);engine.submit(item);return send({id,ticket,receipt:id.slice(0,8).toUpperCase()})
 }catch(e){if(!res.headersSent)send({error:e.public?e.message:'未能保存，请联系负责人检查主机'},400)}
}
function create(){const srv=http.createServer({requestTimeout:3600000,headersTimeout:20000},handler);return srv}
create().listen(port,admin,()=>engine.start())

