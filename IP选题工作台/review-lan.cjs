const fs=require('fs'),path=require('path'),crypto=require('crypto')
const root=path.dirname(__dirname)
const key=fs.readFileSync(path.join(__dirname,'.team-key'),'utf8').trim()
const prefix='/review/'+crypto.createHmac('sha256',key).update('review-read-only-v1').digest('hex').slice(0,24)+'/'
const files=new Map()
function add(folder,dir,names){for(const name of names)files.set(prefix+folder+name,path.join(root,dir,name))}
add('','实景案例标杆',['index.html','0.mp4','1.mp4'])
add('a/','观澜祥云审片',['review.html','preview.mp4'])
add('b/','审片84',['review.html','preview.mp4','black.jpg','frame1.jpg','frame2.jpg','frame3.jpg','kitchen.png'])
files.set(prefix,path.join(__dirname,'review.html'))
function serve(req,res,route){
 if(route.startsWith(prefix+'api/'))return require('./review-api.cjs')(req,res,new URL(req.url,'http://localhost'))
 const file=files.get(route)
 if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 const ext=path.extname(file)
 res.setHeader('Content-Security-Policy',"default-src 'none'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self'; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 res.setHeader('Content-Type',{'.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png','.html':'text/html;charset=utf-8'}[ext])
 if(ext==='.html'){
  const nav=route===prefix?'':file.endsWith('index.html')?'<nav style="margin-bottom:16px"><a href="./">← 成片审核</a>　<b>样片库</b>　废片复盘　<a href="a/review.html">观澜祥云</a>　<a href="b/review.html">三一云谷</a></nav>':'<nav style="padding:12px;text-align:center"><a href="../index.html">← 返回审核工作台 · 样片库</a></nav>'
  const html=fs.readFileSync(file,'utf8').replace('</style>','</style>'+nav)
  return res.end(html)
 }
 const size=fs.statSync(file).size
 let start=0,end=size-1
 const range=req.headers.range
 res.setHeader('Accept-Ranges','bytes')
 if(range){
  const m=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(m&&m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}
  else if(m)start=Math.max(0,size-Number(m[2]))
  if(!m||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
  res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 }
 res.writeHead(range?206:200,{'Content-Length':end-start+1})
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(file,{start,end})
 res.on('close',()=>stream.destroy())
 stream.on('error',()=>res.destroy()).pipe(res)
}
module.exports={prefix,serve}
