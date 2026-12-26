const fs=require('fs')
let s=fs.readFileSync('template.htm','utf8')
s=s.replace('</style>','/*MONTHCSS*/\n</style>').replace('<main>',`<main>
<div id="home"><div class="row"><span class="tag">点石　 /　 账号月报</span><button class="push" onclick="matrixView()">查看矩阵对比 →</button></div>
<h1>选择 IP，查看近 30 天复盘</h1><p id="range"></p><div id="iplist"></div>
<small>选择后自动生成数据结论、逐条复盘和下月选题。数据来自本地公开作品快照，尚未同步的日期会单独标出。</small></div>
<div id="monthly" hidden></div>
<div id="matrix" hidden><button onclick="home()" style="margin-bottom:14px">← 选择 IP</button>`).replace('</footer>','</footer></div>')
.replace('function detail(i){let {r,s}=works[i];modal','function detail(i){let {r,s}=works[i];showDetail(r,s)}\nfunction showDetail(r,s){modal')
.replace('快捷日期以最新作品发布日为截止日。','IP 月报以本机当天为截止日，含当天共 30 天。历史月报按快照日计算。矩阵快捷日期以最新作品发布日为截止日。')
.replace(/period\(0\)\s*<\/script>/,'const library=/*LIB*/\n/*MONTHJS*/\n</script>')
fs.writeFileSync('template.htm',s)
let b=fs.readFileSync('build.cjs','utf8').replace("fs.writeFileSync('index.html',html)",`const read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('index.html',html.replace('/*MONTHCSS*/',()=>read('monthly.css')).replace('/*LIB*/',()=>JSON.stringify(read('topics.txt'))).replace('/*MONTHJS*/',()=>read('monthly.js')))`)
fs.writeFileSync('build.cjs',b)
let m=fs.readFileSync('monthly.js','utf8').replace("function view(id){","function view(id){\n if(id!=='matrix')$('body').innerHTML=''\n if(id!=='monthly')$('monthly').innerHTML=''")
fs.writeFileSync('monthly.js',m)
