const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const port=17370,ip='192.168.1.62'
http.createServer((req,res)=>{
 function fail(status){res.writeHead(status);res.end()}
 if(!/^192\.168\.[01]\.\d+$/.test(req.socket.remoteAddress)||req.headers.host!==ip+':'+port)return fail(403)
 if(!['GET','HEAD'].includes(req.method))return fail(405)
 if(!['/','/index.html'].includes(req.url.split('?')[0]))return fail(404)
 fs.readFile(path.join(__dirname,'index.html'),(err,data)=>{
  if(err)return fail(503)
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",'Referrer-Policy':'no-referrer','Content-Length':data.length})
  res.end(data)
 })
}).listen(port,ip,()=>console.log('http://'+ip+':'+port+'/'))
