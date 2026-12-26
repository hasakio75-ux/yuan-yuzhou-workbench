const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s)
let s=read('diagnose.js')
s=s.replace("const lead=full?",`const most=topBy(a,4),follow=topBy(a,5),total=stats(a)
 const result=\`本期新作累计播放 \${approx(a)}\${fmt(total[1])} 次，作品涨粉 \${fmt(total[2])}，单条播放中位数 \${fmt(total[17])}。\${most&&total[1]?'《'+brief(most,18)+'》贡献了 '+pct(div(most[4],total[1]))+' 的播放，完播率 '+pct(most[11])+'。':''}\${follow?.[5]>0?(follow===most?'这条也带来 '+follow[5]+' 个关注。':'《'+brief(follow,15)+'》带来 '+follow[5]+' 个关注。'):' 暂无明确的涨粉样本，下一轮单独记录关注动作。'}\`
 const contrastResult=most&&best&&most!==best?\`播放最高的是《\${brief(most,16)}》，完播率最高的是《\${brief(best,16)}》（\${pct(best[11])}）。下轮分别回看前者的第一句话和后者的叙事顺序，分两次测试，避免同时改动两个环节。\`:'从播放靠前的作品选一条做对照。锁定题材和时长，复拍一版只改变第一镜的片子，再决定下一轮要不要调整中段。'
 const lead=full?`)
.replace('<small>有效样本','<p>${result}</p><small>作品涨粉未扣取关。有效样本')
.replace('<p>${d.ending}</p><small>${stamp}', '<p>${d.ending}</p><p>${contrastResult}</p><h4>下次开机前，先把这三件事定下来</h4><ol><li>编导只留一个问题。试拍题为“${d.pilot}”</li><li>摄影确认画面能验证答案。${d.timeline[4]}</li><li>剪辑先保留人物原话和结果，把不推动这个问题的内容移出第一版。</li></ol><small>${stamp}')
.replace("强哥的画面、对白和声音观察引用本次提供的《近3个月视频分析》，数据来自已归档作品表。","画面、对白和声音来自《近3个月视频分析》的抽查记录，指标来自已归档作品表。跨期案例仅作拍法参考。")
.replace('“ 不送完','“不送完').replace('。 箭头','。箭头')
.replace("const job=","const job=")
.replace("counts[0]?5:3","counts[0]?5:3")
.replace("const focus=!v?", "const focus=!v?")
.replace("mid.length>counts[0]?", "mid.length>counts[0]?")
.replace('有位业主','有位业主')
write('diagnose.js',s)
let t=read('test.cjs').replace("if(i===0&&j){", "await p.pdf({path:process.env.TEMP+'/diagnostic-'+i+'-'+j+'.pdf',preferCSSPageSize:true})\nif(i===0&&j){")
write('test.cjs',t)

