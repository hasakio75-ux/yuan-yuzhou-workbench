
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s)
let t=read('template.htm').replace('本地快照','本地上传').replace(/<button class="push" onclick="matrixView\(\)">.*?<\/button>/,'').replace(/<details><summary>查看已有[\s\S]*?<\/main>/,'</div><div id="monthly" hidden></div></main>').replace('sources,rows,excluded,fields','sources,fields').replace(/const dates=rows.*?,day=/,'const day=').replace(/for\(let s of sources\)[\s\S]*?const card=/,'let filtered=[],works=[]\nconst card=').replace(/const snapshots=[\s\S]*?function modal/,'function modal').replace(/function quality\(\).*$/m,`function quality(){modal('<h2>数据与口径</h2><p>仅分析本次上传的文件，不保存账号历史。切换账号或刷新后需重新上传。未填审核状态视为公开。按作品 ID 或发布时间和标题去重。</p><p>作品涨粉未扣取关。互动率为赞评藏转之和除以播放量。留存只统计有播放且跳出率和完播率齐全的作品。未提供的指标显示 —。</p>')}`).replace(/function exportAccounts.*\s*const library=.*$/m,'')
write('template.htm',t)
let m=read('monthly.js')
m=m.slice(m.indexOf('const now=')).replace(/const getRows=.*\n/,'').replace(/ if\(r\[15\]\).*?const title=/,' const title=').replace(/function view\([\s\S]*?function topBy/,`function view(id){for(const k of ['home','monthly'])$(k).hidden=k!==id;window.scrollTo(0,0)}
function home(){document.title='点石 · 数据分析工作台';changeIP();view('home')}
function topBy`)
write('monthly.js',m+'\n'+read('ideas.tmp'))
let u=read('import.js').replace(/function archive.*$/m,'').replace('revision++;pending=null;',`revision++;pending=null;session=null;filtered=[];works=[];plan=[];selected=null;activePeriod='';monthName='';$('monthly').replaceChildren();$('content').replaceChildren();$('asOf').value=dayEnd;`).replace("if(!pending||$('go').disabled)","if(!pending||pending.i!==+$('which').value||$('go').disabled)")
write('import.js',u)
let r=read('paper.js')
r="const dayEnd=shift(today,-1)\n"+r.slice(r.indexOf('const label='))
r=r.replace(/const periods=.*$/m,'').replace(/const approx=.*$/m,"const approx=()=>''").replace(/function report\([\s\S]*?start=long/,`function report(i,long=false){
 if(!session||session.i!==i||!session.list.length||i!==+$('which').value)return home()
 selected=i
 const src=sources[i],ref=false,q=false
 const end=session.end,start=long`).replace(/last=session.*$/m,'last=end').replace('const a=session?','const a=').replace(/:inRange\(src,start,last\).*$/m,'').replace(/;search='';page=0;wsort=1;wdir=-1/,'').replace(/<select .*?<\/select>/,`<strong>\${esc(src.name)}</strong>`).replaceAll(',${hist}','').replace(/ \$\{!session&&cutoff.*$/m,' </div>').replace(/ \$\{last<end.*?<div id="paper"/,' <div id="paper"').replace('const cats=buckets(a)','const cats=buckets(a),p=profile(src,cats),story={shoot:"按本次文件的内容方向安排试拍。"}').replace(/const strong=\[[\s\S]*?const aim=/,'const aim=').replace("const aim={","const aim={其他:'延伸选题',").replace(/const pool=.*$/m,'const pool=p.ideas.slice()').replace("const i=p.id==='强哥'?0:","const i=").replace(/:ref&&t==='回访'\?.*?:'本期无/,":'本期无").replace("target:({回访:", "target:({其他:'完播率',回访:").replace('cta:ctas[t]','cta:ctas[t]||"你还想看哪个细节？"').replace(/\$\{ref\?'全号粉丝.*?\}/,'').replace(/\$\{q\?'来源为用户.*?:'来源为 /,"${'来源为 ").replace('importHome();changeIP();home()','importHome();home()')
write('paper.js',r)
let d=read('diagnose.js')
d=d.slice(d.indexOf('function diagnosis')).replace(/const d=directing.*$/m,'const d=guidance(a,p)').replace(/ const dates=full[\s\S]*?const gaps=/,' const opening=examples\n const gaps=').replace(/ const listStory=.*$/m," const listStory=''").replace(/:full\?group.*?:group\(\['平台时长档'/,":group(['平台时长档'").replace(/const stamp=.*$/m,"const stamp='仅依据本次上传的指标和标题。镜头、对白和音效均为试拍建议，未观看原片。'").replace(/const work=full\?.*?:take\?/,'const work=take?').replace(/const lead=full.*$/m,'const lead=focus').replace('${session?"结合历史档案的试拍方向　":""}','').replace('${session?"历史抽查参考　":""}','').replace("${q&&!full?'三个月样例中，':''}",'').replace(/\$\{q\?'三个月样例中.*?:bestLine/,'${bestLine').replace(/\$\{q\?'<p>样例抽听.*?:''\}/,'').replace(/\$\{full\?'最短.*?:precise.length/,'${precise.length').replace(/:q&&!session\?'样例.*?:'按平台/,":'按平台")
write('diagnose.js',d)
let o=read('overview.js').replace(/const history=.*$/m,'const history=session.list').replace(/ref\?\[\.\.\.base,.*?:\[\.\.\.base/,'[...base').replace(/const head=ref.*?:\['发布期'/,"const head=['发布期'").replace(/const lead=ref.*?:`优先/,'const lead=`优先').replace(/ const story=desk.*$/m,'').replace(/\(ref\?\[\['全号播放'.*?:\[\['作品播放'/,"([['作品播放'").replace(/\$\{ref\?'最近.*?:`作品累计/,'${`作品累计').replace(/\$\{ref&&long.*?:`「/,'${`「').replace(/const example=.*$/m,'const example=null').replace("session?'本次上传或 API 导入':'历史数据'","'本次导入'").replace('，未合并历史库','')
write('overview.js',o)

