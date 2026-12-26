const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s)
let s=read('paper.js')
s=s.slice(0,s.indexOf(' const s=stats(a),cats='))+`
 const cats=buckets(a)
 const name=t=>ref&&t==='人物'?'开工、活动与个人经历':label[t]
 $('paper').innerHTML=diagnosis(a,p,src,long,ref,cats,last)+calendar(p,cats,end,ref,story)+details(a,name,src,q)
`+s.slice(s.indexOf(' works=a.map'))
s=s.replace('03　接下来四周，先试','附录　接下来四周，先试').replace('04　逐条作品明细','附录　逐条作品明细').replace('打印复盘','打印视频分析').replace('强哥复盘明细','强哥作品明细')
write('paper.js',s)
write('build.cjs',read('build.cjs').replace("+read('paper.css')","+read('paper.css')+read('diagnose.css')").replace("dataQ:JSON","directing:read('directing.txt'),dataQ:JSON").replace("+read('paper.js')","+read('diagnose.js')+'\\n'+read('paper.js')"))
write('template.htm',read('template.htm').replace('选择 IP，查看内容复盘','选择 IP，查看视频分析').replace('选择后查看阶段变化、选题对比、重点作品、四周计划和逐条明细。','查看留存问题、七项编导诊断、时长对照、试拍分镜和下月选题。').replace('账号月报','视频诊断'))
write('monthly.js',read('monthly.js').replace('查看复盘 →','分析视频 →'))
write('test.cjs',read('test.cjs').replace("console.log(await p.innerText('#topics table'))","console.log(await p.innerText('#signals'));assert.equal(await p.locator('#seven .chapter').count(),7)").replace("qiang-verify","video-check"))
