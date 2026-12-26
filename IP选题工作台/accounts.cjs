const fs=require('fs'),path=require('path'),crypto=require('crypto')
const hash=(p,s)=>crypto.scryptSync(p,s,64,{N:32768,r:8,p:1,maxmem:64*1024*1024})
const token=()=>crypto.randomBytes(32).toString('base64url')
module.exports=(store,ips,check)=>{
 const file=path.join(store,'.accounts.json'),sessions=new Map(),fails=new Map()
 let users=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):[]
 const save=list=>{fs.writeFileSync(file+'.tmp',JSON.stringify(list));fs.renameSync(file+'.tmp',file);users=list}
 const basic=({id,name,enabled,admin,rights,allowed,daily=3})=>({id,name,enabled,admin,rights,allowed,daily})
 const by=id=>users.find(x=>x.id===id)
 const match=(u,p)=>typeof p==='string'&&p.length<=128&&crypto.timingSafeEqual(hash(p,u.salt),Buffer.from(u.hash,'hex'))
 function password(u,p){check(typeof p==='string'&&p.trim().length>=10&&p.length<=128,'密码需要 10 至 128 个字符');u.salt=token();u.hash=hash(p,u.salt).toString('hex')}
 const revoke=id=>{for(const [k,v] of sessions)if(v.uid===id)sessions.delete(k)}
 setInterval(()=>{for(const [k,v] of sessions)if(v.until<Date.now())sessions.delete(k);for(const [k,v] of fails)if(v.until<Date.now())fails.delete(k)},60000).unref()
 return function access(req,res,local,route,post,data,send,html,page){
 const addr=req.socket.remoteAddress
 const key=(req.headers.cookie||'').match(/(?:^|; *)ds17369=([A-Za-z0-9_-]{43})(?:;|$)/)?.[1]
 const session=sessions.get(key),u=session&&session.until>Date.now()&&session.addr===addr&&by(session.uid)
 const valid=u&&u.enabled
 function logout(){sessions.delete(key);res.setHeader('Set-Cookie','ds17369=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')}
 if(route==='/'&&req.method==='GET'){
 if(!valid)return html(page('signin.html').replace('__MODE__',users.length?'login':local?'first':'wait'))
 return html(page('studio.html').replace('__OWNER__',u.admin?'admin':'').replace('__NONCE__',session.nonce).replace('<!--ACCOUNTS-->',page('account-panel.html')))
 }
 if(post&&route==='/login'){
 const name=String(data.name||'').trim(),pass=data.password
 if(!users.length){
 check(local,'请先在工作台主机创建管理员')
 check(/^[\p{L}\p{N}_.-]{1,30}$/u.test(name),'账号限中英文、数字、点、横线或下划线')
 const first={id:crypto.randomUUID(),name,enabled:true,admin:true,rights:[],allowed:[]}
 password(first,pass);save([first])
 }
 const f=fails.get(addr);check(!f||f.until<=Date.now()||f.n<8,'登录失败次数过多，请稍后再试')
 const user=users.find(x=>x.name===name)
 if(!user?.enabled||!match(user,pass)){fails.set(addr,f&&f.until>Date.now()?{...f,n:f.n+1}:{n:1,until:Date.now()+300000});return send({error:'账号或密码有误，或账号已停用'},401)}
 fails.delete(addr);sessions.delete(key)
 const k=token();sessions.set(k,{uid:user.id,addr,until:Date.now()+8*3600000,nonce:token()})
 res.setHeader('Set-Cookie','ds17369='+k+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800')
 return send({ok:true})
 }
 if(!valid||req.headers['x-session']!==session.nonce)return send({error:'登录已失效，请重新登录'},401)
 const can=r=>u.admin||u.rights.includes(r)
 if(post&&route==='/logout'){logout();return send({ok:true})}
 if(post&&route==='/password'){
 check(match(u,data.old),'原密码不正确');const next={...u};password(next,data.password);save(users.map(x=>x.id===u.id?next:x));revoke(u.id);logout();return send({ok:true})
 }
 if(route==='/accounts'&&post){
 if(!u.admin||!local)return send({error:'仅管理员可在主机管理账号'},403)
 if(data.op==='save'){
 const prev=data.id?by(data.id):null
 check(!data.id||prev&&prev.id!==u.id,'不能在这里修改自己的权限')
 const name=String(data.name||'').trim()
 check(/^[\p{L}\p{N}_.-]{1,30}$/u.test(name)&&!users.some(x=>x.name.toLowerCase()===name.toLowerCase()&&x.id!==prev?.id),'账号重复或格式不正确')
 const next={...prev,id:prev?.id||crypto.randomUUID(),name,admin:data.admin===true,enabled:data.enabled===true,rights:['generate','download','team','ask'].filter(r=>Array.isArray(data.rights)&&data.rights.includes(r)),allowed:ips().filter(i=>Array.isArray(data.allowed)&&data.allowed.includes(i))}
 next.daily=data.daily===undefined?(prev?.daily??3):data.daily
 check(Number.isSafeInteger(next.daily)&&next.daily>=0&&next.daily<=Number.MAX_SAFE_INTEGER-1000000,'每日上限需为非负整数')
 const changed=!prev||data.password||['name','enabled','admin','rights','allowed'].some(k=>JSON.stringify(prev[k])!==JSON.stringify(next[k]))
 if(!prev||data.password)password(next,data.password)
 save([...users.filter(x=>x.id!==next.id),next]);if(changed)revoke(next.id)
 }
 return send({users:users.map(basic)})
 }
 const allowed=ips().filter(i=>u.admin||u.allowed.includes(i))
 const see=j=>j&&(u.admin||allowed.includes(j.ip)&&(j.userId===u.id||j.userId&&can('team')))
 return {user:basic(u),admin:u.admin,manage:u.admin&&local,can,allowed,see}
 }
}
