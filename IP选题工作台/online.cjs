const fs=require('fs'),http=require('http'),crypto=require('crypto'),cp=require('child_process')
process.chdir(__dirname)
const file='../脚本工作台-线上入口.txt',stop='.online-stop',state='.online-pid'
const write=s=>fs.writeFileSync(file,'\ufeff'+s)
const secret=()=>crypto.randomBytes(24).toString('base64url')
let host='',key='',ssh,closed=false
const sessions=new Map(),posts=['/login','/logout','/password','/ask','/list','/start','/finish','/upload','/download']
const cookie=(name,value,age=28800)=>'__Host-'+name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age
const users=()=>JSON.parse(fs.readFileSync('../团队拍摄需求/.accounts.json'))
function handler(q,r){
 const h=q.headers,url=q.url,path=url.split('?')[0],post=q.method==='POST'
 r.setHeader('Cache-Control','no-store');r.setHeader('Strict-Transport-Security','max-age=86400')
 r.setHeader('X-Frame-Options','DENY');r.setHeader('Referrer-Policy','no-referrer')
 const fail=(status=403,error='请使用负责人提供的完整线上链接')=>{if(r.headersSent)return r.destroy();r.writeHead(status,{'Content-Type':'application/json;charset=utf-8'});r.end(JSON.stringify({error}))}
 if(!host||h.host!==host||!/^\/[a-z]*(\?[^#]*)?$/.test(url)|| (post? !posts.includes(path)||h.origin!=='https://'+host:q.method!=='GET'||!['/','/config'].includes(path)))return fail()
 const get=n=>(h.cookie||'').split(/; */).find(v=>v.startsWith('__Host-'+n+'='))?.split('=')[1]
 if(!post&&path==='/'&&(get('team')!==key||url!=='/')){
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; frame-ancestors 'none'"})
 return r.end(`<!doctype html><meta charset=utf-8><title>点石 · 组员入口</title><p>请使用负责人提供的完整线上链接（含 # 后的内容）。</p><script>if(location.protocol!=='https:')location.replace('https://'+location.host+'/'+location.hash);else if(/^#[A-Za-z0-9_-]{32}$/.test(location.hash)){document.cookie='__Host-team='+location.hash.slice(1)+'; Secure; Path=/; SameSite=Strict; Max-Age=28800';location.replace('/')}</script>`)
 }
 if(get('team')!==key)return fail()
 const id=get('sid'),s=sessions.get(id)
 const member=name=>users().some(u=>u.enabled&&!u.admin&&u.name===name)
 try{
 if(s&&(!member(s.name)||s.until<Date.now()))sessions.delete(id)
 if(!sessions.has(id)&&path!=='/'&&path!=='/login')return fail(401,'请刷新页面重新登录')
 }catch{return fail(503)}
 const headers={origin:'http://127.0.0.1:17369'}
 if(sessions.has(id))headers.cookie=s.cookie
 for(const k of ['content-type','content-length','x-session'])if(h[k])headers[k]=h[k]
 function forward(body,name){
 if(body)headers['content-length']=Buffer.byteLength(body)
 const req=http.request({host:'127.0.0.1',port:17369,localAddress:'127.0.0.2',path:url,method:q.method,headers},res=>{
 const out={...res.headers},set=out['set-cookie']?.[0];delete out['set-cookie'];delete out.connection;delete out['keep-alive']
 if(set){
 sessions.delete(id)
 const match=set.match(/^ds17369=[a-zA-Z0-9_-]{43};/)
 if(match&&name&&res.statusCode===200){
 const sid=secret();sessions.set(sid,{name,cookie:match[0].slice(0,-1),until:Date.now()+28800000});out['set-cookie']=cookie('sid',sid)
 }else out['set-cookie']=cookie('sid','',0)
 }
 res.on('error',()=>r.destroy())
 if(path==='/'){
 let html='';res.setEncoding('utf8');res.on('data',c=>html+=c);res.on('end',()=>{
 delete out['content-length'];delete out['transfer-encoding'];r.writeHead(res.statusCode,out)
 r.end(html.replace('仅在可信办公网络使用。','线上试用 · 请勿转发入口或上传未脱敏资料。').replace('局域网 · 组员专用入口','线上 · 组员专用入口'))})
 }else {r.writeHead(res.statusCode,out);res.pipe(r)}
 })
 req.on('error',()=>fail(502,'主机连接中断'));q.on('aborted',()=>req.destroy())
 if(body)req.end(body);else q.pipe(req)
 }
 if(path!=='/login')return forward()
 let body='';q.setEncoding('utf8');q.on('data',c=>{if(body.length<4096)body+=c})
 q.on('end',()=>{try{
 const data=JSON.parse(body),name=String(data.name||'').trim()
 if(!member(name)||typeof data.password!=='string'||body.length>=4096)return fail(401,'账号或密码有误，或账号已停用')
 forward(JSON.stringify({name,password:data.password}),name)
 }catch{fail(400)}})
}
function end(msg){
 if(closed)return;closed=true;ssh?.kill();write(msg);fs.rmSync(state,{force:true});process.exit()
}
const server=http.createServer({requestTimeout:3600000},handler)
server.on('error',()=>process.exit(1))
server.listen(17372,'127.0.0.1',()=>{
 fs.rmSync(stop,{force:true});fs.writeFileSync(state,String(process.pid));write('正在连接，请稍后重新打开。')
 process.on('SIGTERM',()=>end('线上入口已关闭'))
 setInterval(()=>{if(fs.existsSync(stop))end('线上入口已关闭');for(const [k,s] of sessions)if(s.until<Date.now())sessions.delete(k)},1000)
 function connect(){
 ssh=require('./tunnel.cjs')()
 let buf=''
 function read(c){
 buf+=c
 const m=buf.match(/tunneled with tls termination, https:\/\/([a-z0-9.-]+)\b/i)
 buf=buf.slice(-180);if(m&&host!==m[1]&&m[1].endsWith(".lhr.life")){sessions.clear();host=m[1];key=secret();write('点石 IP 脚本工作台 · 线上组员入口\r\nhttps://'+host+'/#'+key+'\r\n\r\n请复制完整链接，包含 # 后的内容。仅供组员使用，勿外传。\r\n主机须开机联网。网络重连后，请重新打开此文件查看最新地址。')}
 }
 ssh.stdout.on('data',read);ssh.stderr.on('data',read)
 ssh.on('error',()=>end('SSH 启动失败'))
 const timer=setTimeout(()=>{if(!host)ssh.kill()},35000)
 ssh.on('close',()=>{clearTimeout(timer);host='';key='';sessions.clear();write('连接中断，正在重连，稍后请重新打开查看新链接。');setTimeout(connect,10000)})
 }
 connect()
})


