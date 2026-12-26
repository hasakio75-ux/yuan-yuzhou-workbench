const fs=require('fs'),url=new URL(fs.readFileSync('../脚本工作台-线上入口.txt','utf8').split('\n')[1]),cookie='__Host-team='+url.hash.slice(1)
Promise.all(['','/','/config','/review/','/accounts','/login','/download'].map(async path=>{
 const post=['/accounts','/login','/download'].includes(path)
 const r=await fetch(url.origin+path,{headers:{cookie:path?cookie:'',...(post?{origin:url.origin,'content-type':'application/json'}:{})},method:post?'POST':'GET',body:post?'{}':undefined,signal:AbortSignal.timeout(20000)})
 const b=await r.text();console.log(path||'invite',r.status,b.includes('线上试用')?'login form':b.includes('__Host-team')?'access gate':b.slice(0,60))
})).catch(e=>console.log(e.message,e.cause?.code))
