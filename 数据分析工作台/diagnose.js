function diagnosis(a,p,src,long,ref,cats,last){
 const d=guidance(a,p)
 const valid=a.filter(r=>r[4]>0&&r[11]!=null&&r[13]!=null)
 const v=valid.length,first=r=>r[13]>.5,low=r=>r[11]<.03,good=r=>r[13]<.4
 const counts=[first,low,r=>r[11]<.02,r=>first(r)&&low(r)].map(f=>valid.filter(f).length)
 const ok=valid.filter(good),mid=ok.filter(low)
 const rate=x=>v?(100*x/v).toFixed(1)+'%':'—'
 const metrics=['2 秒跳出率超过 50%','完播率低于 3%','完播率低于 2%','前两秒流失过半，完播率也低于 3%']
 const group=(h,list)=>table(h,list)
 const top=valid.slice().sort((a,b)=>b[13]-a[13]),best=topBy(valid,11)
 const job=(i,title,n,b)=>`<section class="chapter" id="job${i}"><h3>${i}. ${title}</h3><div class="stars">建议优先级　${'★'.repeat(n)}${'☆'.repeat(5-n)}</div>${b}</section>`
 const intro=mid.length?`有 <b>${ok.length} 条</b>作品的两秒跳出率低于 40%，其中 <b>${mid.length} 条</b>完播率仍不到 3%。${counts[0]?'一部分视频开头就流失过半，另一部分值得从开场后的第一处转折查起。':'优先回看开场之后，最初的问题有没有继续往下讲。'}`:ok.length?`两秒跳出率低于 40% 的 ${ok.length} 条作品，完播率都达到 3%。先保留这几条的开头做对照，再试新的开场。`:'这批作品里没有两秒跳出率低于 40% 的有效样本。先用同类作品试两版开场，再看完播是否一起改善。'
 const focus=!v?'先补齐留存数据。':!counts[0]&&!counts[1]?'本期没有作品触及这两条预警线，优先找出哪些场景值得复用。':mid.length>counts[0]?'先核对中段有没有兑现开头给出的期待。':counts[0]?'先改第一镜，再检查中间有没有换话题。':'优先核对全片节奏和内容密度。'
 const examples=top.slice(0,4).map(r=>[short(r[1].slice(0,10)),brief(r,23),pct(r[13]),pct(r[11])])
 const opening=examples
 const gaps=mid.length?mid:valid.filter(low).sort((r,s)=>r[11]-s[11])
 const cue=gaps[0]
 const contrast=cue?`优先回看《${brief(cue)}》。两秒跳出 ${pct(cue[13])}，完播 ${pct(cue[11])}。${good(cue)?'开头流失相对有限。':'仅凭两个指标还分不清流失发生在哪一段。'}把第一次偏离主问题的时间点记下来，试剪一版删掉这段，比较同龄表现。`:best?`《${brief(best)}》完播 ${pct(best[11])}，是这批有效样本里最高的一条。先标出这条片每次提供新信息的时刻，再与同类作品对照。`:'缺少可对照的留存数据。'
 const listStory=''
 const byTheme=cats.map(g=>({t:g.t,list:g.list.filter(r=>valid.includes(r))})).filter(g=>g.list.length).sort((a,b)=>b.list.length-a.list.length)
 const themesTable=group(['文案主类','有效作品','完播率中位数','2 秒跳出中位数'],byTheme.map(g=>[ref&&g.t==='人物'?'开工、活动与个人经历':label[g.t],g.list.length,pct(median(g.list,11)),pct(median(g.list,13))]))
 const lengthGroups=[...new Set(valid.map(r=>r[3]))]
 const precise=valid.filter(r=>r[16]>0)
 const durations=precise.length?group(['片长','条数','完播中位数','跳出中位数'],['≤60 秒','61–90 秒','91–120 秒','超过 120 秒'].map((l,i)=>{const z=precise.filter(r=>(r[16]<=60?0:r[16]<=90?1:r[16]<=120?2:3)===i);return [l,z.length,pct(median(z,11)),pct(median(z,13))]})):group(['平台时长档','有效作品','完播率中位数','2 秒跳出中位数'],lengthGroups.map(t=>{let z=valid.filter(r=>r[3]===t);return [esc(({'1min-视频':'1 分钟以内','1-3min视频':'1–3 分钟','3-5min视频':'3–5 分钟'})[t]||t),z.length,pct(median(z,11)),pct(median(z,13))]}))
 const bestLine=best?`本期《${brief(best)}》完播率 ${pct(best[11])}，播放 ${fmt(best[4])}。${best[4]<100?'播放不足百次，先留作观察样本。':''}`:''
 const stamp='仅依据本次上传的指标和标题。镜头、对白和音效均为试拍建议，未观看原片。'
 const scene=['0–3 秒','3–8 秒','8–20 秒','20–40 秒','40–55 秒','55–60 秒']
 const goal=['提出疑问','说明谁遇到了什么','找到关键细节','给出专业判断','兑现开头的期待','留下可复用的办法']
 const take=byTheme[0]
 const work=take?`最多的一类是「${ref&&take.t==='人物'?'开工、活动与个人经历':label[take.t]}」，占 ${take.list.length}/${v}。重复的是题材还是答案？把这组文案的最后一句并排读，若都在说同一个结论，下一条换一个需要现场验证的问题。`:'暂无有效分组。'
 const opener=ref?'画面与数据来自同日对应作品。':'以下按两秒跳出率从高到低列出待回看作品，标题只反映文案。'
 const most=topBy(a,4),follow=topBy(a,5),total=stats(a)
 const result=`本期新作累计播放 ${approx(a)}${fmt(total[1])} 次，作品涨粉 ${fmt(total[2])}，单条播放中位数 ${fmt(total[17])}。${most&&total[1]?'《'+brief(most,18)+'》贡献了 '+pct(div(most[4],total[1]))+' 的播放，完播率 '+pct(most[11])+'。':''}${follow?.[5]>0?(follow===most?'这条也带来 '+follow[5]+' 个关注。':'《'+brief(follow,15)+'》带来 '+follow[5]+' 个关注。'):' 缺少可确认的涨粉样本，下一轮单独记录关注动作。'}`
 const contrastResult=most&&best&&most!==best?`播放最高的是《${brief(most,16)}》，完播率最高的是《${brief(best,16)}》（${pct(best[11])}）。下轮分别回看前者的第一句话和后者的叙事顺序，分两次测试，避免同时改动两个环节。`:'从播放靠前的作品选一条做对照。锁定题材和时长，复拍一版只改变第一镜的片子，再决定下一轮要不要调整中段。'
 const lead=focus
 const body=`<div class="diagnostic">
 <div class="diTop"><small>${activePeriod}　 /　${a.length} 条公开作品　 /　数据截至 ${last}</small><h1>${esc(src.name)} · ${long?'近三个月':'近 30 天'}视频分析</h1><p class="lead">${d.thesis}</p><strong>${lead}</strong></div>
 <div class="links"><a href="#signals">数据问题</a><a href="#seven">七项诊断</a><a href="#length">时长</a><a href="#action">执行方案</a><a href="#calendar">下月选题</a><a href="#raw">作品明细</a></div>
 <section id="signals"><h2>一、先看观众在哪些作品里没有留下来</h2>
 ${group(['数据表现','作品数量','占有效样本'],metrics.map((m,i)=>[m,counts[i]+' 条',rate(counts[i])]))}
 <p>${v?intro:'无有效播放或留存字段不完整。'}</p>
 <p>${result}</p><small>作品涨粉未扣取关。有效样本 ${v} 条，剔除零播放或缺少留存指标的 ${a.length-v} 条。四行可重叠，阈值沿用参考报告。${v<10?'样本不足 10 条，以下判断只供试拍。':''}没有逐秒留存曲线，不能定位到某个镜头导致流失。</small></section>
 <div id="seven"><h2>二、从策划到后期，七个环节分别怎么改</h2><small>星级表示建议投入的优先程度。${stamp} 以下问句为改写示例，使用前先核实真实情况。</small>
 ${job(1,'开头先给观众一个留下来的理由',counts[0]?5:3,`<p>${d.source}</p><small>${opener}</small>${group(['日期',ref?'样例中的画面':'回看作品','2 秒跳出','完播率'],opening)}
 <h4>同一个题材，第一句话换个问法</h4>${group(['原表达方向','建议开场'],d.hooks.map(([x,y])=>[x,'<mark>'+y+'</mark>']))}<p>剪两版，只换前三秒，保留相同正文。先比 2 秒跳出，再看 5 秒完播有没有一起改善。</p>`)}
 ${job(2,'开场提的问题，到中段还在回答吗？',counts[1]?5:3,`<p>${contrast}</p>${listStory}<p>${d.story}</p><div class="noteBox">剪辑时把问题写在时间线上。每次转场前都问一句，下一镜能让观众知道哪件刚才还不知道的事？如果只重复态度，先试着删掉。</div>`)}
 ${job(3,'相近的选题，下一条还能提供什么新信息？',5,`${themesTable}<p>${work}</p><p>${d.variation}</p><h4>现场多追问三句</h4><ul>${d.questions.map(x=>`<li>${x}</li>`).join('')}</ul>`)}
 ${job(4,`${p.id}在镜头里最值得保留的三个动作`,4,`<p>${bestLine+' 这条可作为团队回看的起点。对照下表，标出哪一刻能看见本人在做判断，哪一段换个人来也能说。'}</p>${group(['人物角色','值得留下的动作'],d.roles)}<p>${d.ending}</p>`)}
 ${job(5,'一句判断，要让观众看见什么？',4,`<p>摄影师先听清 ${p.id} 要验证哪件事，再确定机位。留一条连续动作，即使关掉声音，也能看懂发生了什么变化。</p>${group(['现场要表达的事','摄影师补拍'],d.shots)}<p>补拍时保持机位、焦距和参照物一致。还没有处理结果的，片尾写清下一次复查时间。</p>`)}
 ${job(6,'字幕和特效有没有挡住关键信息？',4,`<p>${d.edit}</p>${group(['场景','剪辑决定'],[['人物对话','统一对白样式，叙述有停顿时保留表情。'],['现场判断',d.shots[0][1]+' 箭头出现一次，避开手和接缝。'],['展示结果','同角度并排，只强调前后改变的那一点。'],['业主说顾虑','取消问号、笑声音效和插入式宣传片段。']])}<p>输出一版关闭所有装饰字幕的粗剪。若仍然能说清问题、过程和结果，再逐项加回必要标注。</p>`)}
 ${job(7,'哪些声音应该留在音乐前面？',3,`<p>${d.sound}</p>${group(['内容','现场收音与混音'],[['人物采访','单独录清提问和回答。关键原话前压低音乐，保留迟疑与笑声。'],['现场验证',d.shots[1][1]+' 同步收音，动作发生时不叠转场声。'],['结果反馈','先听当事人的反应，音乐随后进入。']])}`)}
 </div>
 <section class="chapter" id="length"><h2>三、时长到底是不是问题？</h2>${durations}
 <p>${precise.length?'按已提供秒数的 '+precise.length+' 条有效作品统计。':'按平台体裁分档，未用平均播放时长代替片长。样本量和题材分布不一致，不能据此给所有作品定一个秒数。'}</p>
 <p>先把重复交代背景、重复夸奖和重复总结的时间剪掉。每次切镜都检查有没有新信息。以下时长只作为试拍起点。</p>
 ${group(['内容','试拍长度','何时结束'],[['报价与避坑','25–45 秒','把一笔费用算清'],['单项工艺','30–50 秒','完成一次验证'],['业主决策','45–70 秒','说清取舍和代价'],['问题处理','60–90 秒','看到复查结果或明确下一步'],['人物纪实','90–150 秒','人物完成开头的任务']])}</section>
 <section class="chapter" id="action"><h2>四、下一条先从哪一步改？</h2>
 <p>${focus} 开拍前先明确一个问题、一个能说明问题的动作和一个可验证的结果。</p>
 ${group(['优化环节','精力建议','开拍前后要交付什么'],[['选题策划','30%','一个真实的业主难题'],['文案结构','25%','开场问题和最后的答案'],['人物与采访','20%','三句追问和本人判断'],['摄影','15%','问题、操作和结果同机位'],['剪辑与声音','10%','同一正文的两版开场']])}
 <small>比例是团队制作建议，不能解读为各因素对流失的贡献。</small>
 <h3>60 秒试拍　${d.pilot}</h3>${group(['时间','画面与动作','目的'],d.timeline.map((x,i)=>[scene[i],x,goal[i]]))}
 <p>第一轮只换开场，第二轮保留开场只改中段。发布满 7 天后按同题材、相近片长和相同推广条件对照，记录跳出、完播、主页访问及有效咨询。缺项留空。</p>
 </section><section class="endnote"><h2>我对${p.id}账号的核心判断</h2><p>${d.ending}</p><p>${contrastResult}</p><h4>下次开机前，先把这三件事定下来</h4><ol><li>编导只留一个问题。试拍题为“${d.pilot}”</li><li>摄影确认画面能验证答案。${d.timeline[4]}</li><li>剪辑先保留人物原话和结果，把不推动这个问题的内容移出第一版。</li></ol><small>${stamp} 未重新逐条观看或听写成片。部分作品可能有投放，改法需通过后续对照验证。</small></section></div>`
 return body
}


