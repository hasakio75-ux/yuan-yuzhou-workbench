const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s)
write('build.cjs',read('build.cjs').replace("+read('diagnose.css')","+read('diagnose.css')+read('upload.css')").replace("+read('paper.js')","+read('import.js')+'\\n'+read('overview.js')+'\\n'+read('paper.js')").replace("html.replace('/*MONTHCSS*/'","html.replace('/*ZIP*/',()=>read('jszip.min.js')).replace('/*MONTHCSS*/'"))
let t=read('template.htm').replace('<script>','<script>/*ZIP*/</script><script>').replace('点石　 /　 视频诊断','点石　 /　 双报告工作台').replace('查看矩阵对比','历史矩阵对比')
t=t.slice(0,t.indexOf('<h1>选择 IP'))+`<h1>上传作品数据，生成两份报告</h1><p>内容复盘看播放、涨粉和选题。视频分析看留存、拍法和剪辑。</p>
<div id="inputBox"><div><h2>01　选择 IP 和数据文件</h2>
<select id="which" aria-label="选择上传账号" onchange="changeIP()"></select>
<button onclick="csv('作品导入模板',[['作品名称','发布时间','体裁','审核状态',...fields,'视频时长(秒)']])">下载 CSV 模板</button>
<label id="drop"><strong>拖入文件，或点击选择</strong><small>Excel（.xlsx 首张表） · CSV · JSON　/　单账号 12 MB 以内</small><br><input type="file" accept=".xlsx,.csv,.json" id="upload" onchange="chooseFile(this.files[0])"></label>
<small>必填作品名称、发布时间、播放量。建议包含粉丝增量、完播率、2 秒跳出率。比例请用 0.25 或 25%。未填审核状态视为公开。</small></div>
<div><h2>02　核对数据并分析</h2><div class="row"><select id="windowSize" onchange="preview()"><option value="30">近 30 天</option><option value="3">近三个月</option></select><input type="date" id="asOf" aria-label="统计截止日" onchange="preview()"></div><small>截止日默认取最新作品发布日期，可按导出日期调整。</small>
<div id="preview" role="status"></div><button id="go" class="primary" disabled onclick="begin()">开始分析 · 生成两份报告</button>
<small>文件只在本机当前页面处理，刷新即清空。未连接外部 API。</small></div></div>
<details><summary>查看已有 7 个 IP 的历史快照</summary><p id="range"></p><div id="iplist"></div></details></div>
`+t.slice(t.indexOf('<div id="matrix"'))
write('template.htm',t.replace('来自 IP专属','上传模式仅分析当前文件，缺少审核状态视为公开。以下为历史库，来自 IP专属'))
write('monthly.js',read('monthly.js').replace('onclick="report(${i})"','onclick="archive(${i})"').replace("function home(){","function home(){document.title='点石 · 数据分析工作台';session=null;").replace('if(tags[key])','if(!session&&tags[key])'))
let s=read('paper.js').replace('q=src.name===qName','q=!session&&src.name===qName').replace('const end=hist?', 'const end=session?session.end:hist?').replace('last=end<cutoff(src)?','last=session||end<cutoff(src)?').replace('const a=inRange(src,start,last)','const a=session?session.list.filter(r=>r[1].slice(0,10)>=start&&r[1].slice(0,10)<=last):inRange(src,start,last)').replace('<select aria-label="切换 IP"', '<select ${session?"disabled":""} aria-label="切换 IP"').replace('← 选择 IP','← 首页').replace('${cutoff(src)<dayEnd?', '${!session&&cutoff(src)<dayEnd?').replace('>矩阵对比</button><button class="primary" onclick="window.print()">打印视频分析</button></div>', '>历史矩阵</button></div>')
s=s.replace(" $('paper').innerHTML=diagnosis(a,p,src,long,ref,cats,last)+calendar(p,cats,end,ref,story)+details(a,name,src,q)",` const prior=document.querySelector('.fileTabs')
 $('paper').insertAdjacentHTML('beforebegin','<div class="row fileTabs"><button id="tabA" onclick="switchPaper(&quot;content&quot;)">01　内容复盘</button><button id="tabB" onclick="switchPaper(&quot;video&quot;)">02　视频分析</button><button id="printOne" class="push" onclick="window.print()"></button></div>')
 $('paper').innerHTML=overview(a,src,p,end,start,ref,long,cats)+'<div id="videoPaper">'+diagnosis(a,p,src,long,ref,cats,last)+'</div>'+calendar(p,cats,end,ref,story)+details(a,name,session?{...src,file:session.file}:src,q)
 switchPaper('content')`).replace('home()','home()').replace('\nhome()','\nimportHome();changeIP();home()').replace('r[7],r[8],r[10],r[9]',"fmt(r[7]),fmt(r[8]),fmt(r[10]),fmt(r[9])").replace('pct(r[13]),r[5]',"pct(r[13]),fmt(r[5])").replace('附录　接下来','03　接下来').replace('附录　逐条','04　逐条')
write('paper.js',s)
let d=read('diagnose.js').replace("const stamp=q?", "const stamp=session?'本期只读取上传指标和标题。下文涉及的镜头、编号与声音均为历史档案参考，未核看本次作品。':q?").replace("const durations=full?", `const precise=valid.filter(r=>r[16]>0)
 const durations=precise.length?group(['片长','条数','完播中位数','跳出中位数'],['≤60 秒','61–90 秒','91–120 秒','超过 120 秒'].map((l,i)=>{const z=precise.filter(r=>(r[16]<=60?0:r[16]<=90?1:r[16]<=120?2:3)===i);return [l,z.length,pct(median(z,11)),pct(median(z,13))]})):full?`).replace("]]):q?'<p>本期","]]):q&&!session?'<p>本期").replace("':q?'样例的精确","':precise.length?'按已提供秒数的 '+precise.length+' 条有效作品统计。':q&&!session?'样例的精确").replace('本期新作累计播放','本期新作累计播放').replace('暂无明确的涨粉样本', '暂无明确的涨粉样本').replace('画面与数据来自同日对应作品','画面与数据来自同日对应作品')
write('diagnose.js',d)

