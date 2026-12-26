const fs=require('fs'),http=require('http'),crypto=require('crypto'),os=require('os'),path=require('path'),assert=require('assert')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ds-test-')),file=path.join(temp,'.accounts.json')
const password=crypto.randomUUID(),salt=crypto.randomUUID(),hash=crypto.scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024}).toString('hex')
fs.writeFileSync(file,JSON.stringify([{name:'test',id:'1',salt,hash,enabled:true,allowed:[],rights:['download'],admin:false}]))
const access=require('./accounts.cjs')(temp,()=>[],assert)
const back=http.createServer(async(q,r)=>{
let data='';for await(const v of q)data+=v
const a=access(q,r,true,q.url,q.method==='POST',JSON.parse(data||'{}'),(o,s=200)=>{r.writeHead(s);r.end(JSON.stringify(o))},html=>{r.end(html)},p=>fs.readFileSync(p,'utf8'))
if(a&&a.can('download')&&q.url==='/download')r.end(fs.readFileSync('示例.docx'))
})
async function run(){
await new Promise(r=>back.listen(0,'127.0.0.1',r))
const src=fs.readFileSync('online.cjs','utf8').split('server.on(')[0].replace('../团队拍摄需求/.accounts.json',file.replaceAll('\\','/')).replace('port:17369','port:'+back.address().port)
const proxy=Function('require','__dirname',src+";key='test';host='example.local';return server")(require,__dirname)
await new Promise(r=>proxy.listen(0,'127.0.0.1',r))
let cookie='__Host-team=test',nonce=''
function call(url){return new Promise(resolve=>{const q=http.request({host:'127.0.0.1',port:proxy.address().port,path:url,method:url==='/'?'GET':'POST',headers:{host:'example.local',origin:'https://example.local',cookie,'x-session':nonce}},r=>{if(r.headers['set-cookie'])cookie+='; '+r.headers['set-cookie'][0].split(';')[0];const b=[];r.on('data',c=>b.push(c));r.on('end',()=>resolve(Buffer.concat(b))) });q.end(url==='/'?undefined:JSON.stringify({name:'test',password}))})}
assert(JSON.parse(await call('/login')).ok)
nonce=(await call('/')).toString().match(/'x-session':'([^']+)'/)[1]
assert((await call('/download')).equals(fs.readFileSync('示例.docx')))
console.log('login, session, nonce, sample DOCX OK')
}
run().catch(e=>{console.log(e.message);process.exitCode=1}).finally(()=>{fs.unlinkSync(file);fs.rmdirSync(temp);process.exit()})

