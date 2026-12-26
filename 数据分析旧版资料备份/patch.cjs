const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s)
const quarter=Object.fromEntries(read('quarter.txt').trim().split(/\r?\n/).map(line=>{let [k,headline,diagnosis,key]=line.split('|');return [k,{headline,diagnosis,key}]}))
write('build.cjs',read('build.cjs').replace("notes:read('editorial.txt')","notes:read('editorial.txt'),quarter:JSON.parse(read('quarter.json'))"))
write('quarter.json',JSON.stringify(quarter,null,1))
let s=read('paper.js')
s=s.replace('story=desk[p.id]','original=desk[p.id],story={...original,...(long?extra.quarter[p.id]:{})}')
.replace("if(issue)for(const [key,title,reason] of story.cases)","if(issue)for(const [key,title,reason] of story.cases.slice().sort((a,b)=>Number(b[0]===story.key)-Number(a[0]===story.key)))")
.replace("long?'结合最近一段，':''","long&&ref?'结合最近一段，':''")
.replace('const judgment=ref&&long?', 'const judgment=ref&&long?')
.replace('const picks=[]',`const picks=[]
 if(issue&&long){
 const extraCase={
 '小易哥':['萨克斯与空间使用','拿谱架和琴盒走一遍进门、取用和收纳，把才艺带来的兴趣引向家庭空间怎样分配。'],
 '小林总':['镜子放在哪里才顺手','把柜门后、推拉、折叠三种镜子并排演示，标出各自占用的空间。'],
 '谢姐':['跑工地到底检查什么','把材料清单和现场标识同框，演示实际核对过程，再讲发现不一致时怎么办。']
 }[p.id],r=a.find(x=>x[2].includes(story.key))
 if(r&&extraCase)picks.push({r,title:extraCase[0],reason:extraCase[1]})
 }`)
.replace("const inRange=(s,l,h)=>s.name===qName&&cutoff(s)===refEnd&&l>='2026-09-22'?dataQ.filter(x=>x[1]>=l&&x[1]<=h):getRows(s,l,h)","const inRange=(s,l,h)=>s.name===qName&&cutoff(s)===refEnd?[...dataQ.filter(x=>x[1]>=l&&x[1]<=h),...getRows(s,l,h).filter(x=>x[1]<'2026-09-22')]:getRows(s,l,h)")
.replace('const approx=a=>a.some(r=>r===dataQ.find(x=>x[4]===72000))','const approx=a=>a.some(r=>r[15]&&r[4]===72000)')
.replace('if(!ref&&!long)','if(!ref&&!long)')
.replace('点击作品摘要查看详情。','点击作品摘要查看详情。')
.replace('onclick="downloadRows()">导出明细','onclick="downloadRows()">导出明细')
write('paper.js',s)
