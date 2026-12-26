const fs=require('fs'),path=require('path'),crypto=require('crypto')
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})
module.exports=(store,ledger)=>{
 const f=path.join(store,'.account-quota.json')
 let db=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):null
 function current(){if(db?.day!==today())db={day:today(),used:{},extra:{},requests:[]};return db}
 function save(next){fs.writeFileSync(f+'.tmp',JSON.stringify(next));fs.renameSync(f+'.tmp',f);db=next}
 function remaining(j){
 const s=JSON.parse(fs.readFileSync(path.join(j.dir,'出稿状态.json')))
 return j.kinds.filter((_,i)=>i>=s.outputs.length&&!fs.existsSync(path.join(j.dir,'脚本-'+(i+1)+'.json'))).length
 }
 function account(uid){
 const f=path.join(store,'.accounts.json')
 return uid&&fs.existsSync(f)&&JSON.parse(fs.readFileSync(f)).find(u=>u.id===uid&&u.enabled)
 }
 function stats(uid,admin=false){
 const d=current(),u=account(uid),unlimited=!!u?.admin,base=u?(u.daily??3):0,extra=u?(d.extra[uid]||0):0,limit=unlimited?null:base+extra,used=d.used[uid]||0
 let reserved=0
 for(const j of ledger()){
 if(!j.api||j.userId!==uid)continue
 const s=JSON.parse(fs.readFileSync(path.join(j.dir,'出稿状态.json')))
 if(['queued','working'].includes(s.phase))reserved+=Math.max(0,remaining(j)-(s.inFlight===d.day?1:0))
 }
 return {unlimited,base,extra,limit,used,reserved,left:unlimited?null:Math.max(0,limit-used-reserved),requests:admin?d.requests:d.requests.filter(x=>x.uid===uid).slice(0,1)}
 }
 function fits(uid,count,queued=false){
 const v=stats(uid)
 return !!account(uid)&&(v.unlimited||count<=(queued?v.limit-v.used:v.left))
 }
 function spend(uid){
 const d=structuredClone(current())
 const u=account(uid);if(!u||(!u.admin&&(d.used[uid]||0)>=(u.daily??3)+(d.extra[uid]||0)))return false
 d.used[uid]=(d.used[uid]||0)+1;save(d);return d.day
 }
 function ask(uid,v){const u=account(uid);if(!u||u.admin)return false
 const d=structuredClone(current())
 if(d.requests.some(x=>x.uid===uid&&x.status==='pending')||!Number.isSafeInteger(v.count)||v.count<1||v.count>100||typeof v.person!=='string'||!v.person.trim()||v.person.length>30||typeof v.reason!=='string'||!v.reason.trim()||v.reason.length>250)return false
 d.requests.unshift({uid,id:crypto.randomUUID(),person:u.name,reason:v.reason.trim(),count:v.count,status:'pending',time:new Date().toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai'})})
 save(d);return true
 }
 function decide(v){
 const d=structuredClone(current()),r=d.requests.find(x=>x.id===v.id&&x.status==='pending')
 if(!r||!Number.isSafeInteger(v.grant)||v.grant<0||v.grant>r.count)return false
 r.grant=v.grant;r.status=v.grant?'approved':'denied'
 d.extra[r.uid]=(d.extra[r.uid]||0)+v.grant;save(d);return true
 }
 return {stats,fits,spend,remaining,ask,decide}
}

