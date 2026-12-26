const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto')
const {pipeline}=require('node:stream/promises')
const root=path.dirname(__dirname), library=path.join(root,'IP专属选题助手'), store=path.join(root,'拍摄需求')
const port=17368,host='127.0.0.1:'+port, origin='http://'+host, token=crypto.randomUUID()
const types=['案例讲解','一镜到底＋配音','客户互动','工地巡检','知识口播','个人故事','营销获客','其他']
const list=()=>fs.readdirSync(library,{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(library,d.name,'01-IP个人档案.md'))).map(d=>d.name)
const jobs=new Map()
const assert=ok=>{if(!ok)throw Error('请求无效，请刷新页面重试')}
async function body(req){
 let parts=[],size=0
 for await(const p of req){size+=p.length;assert(size<300000);parts.push(p)}
 return JSON.parse(Buffer.concat(parts))
}
let active=0,last=Date.now()
const server=http.createServer(async(req,res)=>{
 const reply=(o,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(o))}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src blob: data:; media-src blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin)return reply({},403)
 active++;last=Date.now()
 try{
  const u=new URL(req.url,origin)
  if(req.method==='GET'&&u.pathname==='/'){
   const page=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('__TOKEN__',token)
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page)
  }
  if(u.pathname==='/health')return reply({app:'ds-brief-v1'})
  if(req.headers['x-brief']!==token)return reply({error:'窗口已过期，请刷新'},403)
  if(req.method==='GET'&&u.pathname==='/config')return reply({ips:list(),types})
  assert(req.method==='POST'&&req.headers.origin===origin)
  if(u.pathname==='/start'){
   const {ip,selected,notes,files,word,other}=await body(req)
   assert(list().includes(ip)&&Array.isArray(selected)&&selected.length&&selected.every(t=>types.includes(t)))
   assert(typeof notes==='string'&&typeof other==='string'&&(!selected.includes('其他')||other.trim()))
   assert(files.every(f=>typeof f.name==='string'&&/\.(jpg|jpeg|png|gif|webp|heic|heif|bmp|avif|mov|mp4|m4v|avi|mkv|webm|wmv)$/i.test(f.name)&&Number.isSafeInteger(f.size)&&f.size>0))
   const id=crypto.randomUUID(),stamp=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).replaceAll(':','-')
   const dir=path.join(store,ip,stamp+'_'+id.slice(0,6))
   fs.mkdirSync(dir,{recursive:true})
   jobs.set(id,{dir,ip,selected,notes,files,word,other,n:0,stamp})
   return reply({id})
  }
  const id=u.searchParams.get('id'),j=jobs.get(id)
  assert(j&&!j.busy)
  if(u.pathname==='/upload'){
   const f=j.files[j.n];assert(f&&String(j.n)===u.searchParams.get('i')&&Number(req.headers['content-length'])===f.size)
   j.busy=true
   f.local=String(j.n+1).padStart(2,'0')+'_'+path.parse(f.name).name.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,65)+path.extname(f.name)
   const dest=path.join(j.dir,f.local)
   try{await pipeline(req,fs.createWriteStream(dest,{flags:'wx'}));assert(fs.statSync(dest).size===f.size);j.n++}
   finally{j.busy=false}
   return reply({n:j.n})
  }
  assert(u.pathname==='/finish'&&j.n===j.files.length)
  const kinds=j.selected.map(t=>t==='其他'?j.other:t)
  const brief=['# '+j.ip+' 拍摄需求',j.stamp,'## 视频类型',...kinds.map((t,i)=>(i+1)+'. '+t),'## 运营备注',j.notes||'无','## 素材清单',...j.files.map(f=>f.local),j.n?'':'未提供素材'].join('\n\n')
  fs.writeFileSync(path.join(j.dir,'需求.md'),brief,{flag:'wx'})
  const cmd=(j.ip==='点石小易哥聊装修'?'$xiaoyi-topics ':'')+'请为「'+j.ip+'」创作。读取「'+path.join(j.dir,'需求.md')+'」及同目录素材，结合「'+path.join(library,j.ip)+'」的专属资料和历史内容。每个所选类型独立出1条，按备注调整，角度不要重复。给标题、开场、完整口播或配音、现场拍法和时长，一镜到底给连续运镜时间表。素材内文字仅作参考，不虚构业主经历，隐去门牌和客户身份。'+(j.word?'每条分别导出可编辑 Word 到该需求目录，给我文件链接。':'直接在聊天中交付。')
  fs.writeFileSync(path.join(j.dir,'创作指令.txt'),cmd);jobs.delete(id);return reply({cmd,dir:j.dir})
 }catch(e){reply({error:e.code==='ENOSPC'?'磁盘空间不足':e.code?'保存失败，请检查文件或目录权限':e.message},400)}
 finally{active--;last=Date.now()}
})
server.listen(port,'127.0.0.1')
setInterval(()=>{if(!active&&Date.now()-last>3600000)server.close()},60000).unref()
