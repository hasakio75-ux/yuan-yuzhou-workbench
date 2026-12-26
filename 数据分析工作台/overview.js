
function overview(a,src,p,end,start,ref,long,cats){
 const s=stats(a),best=topBy(a,4),fan=topBy(a,5),medianV=median(a,4)
 const history=session.list
 const periodsData=[2,1,0].map(j=>{
 const l=long?shift(dt(end,-j-1),1):shift(start,-30*j),h=long?dt(end,-j):shift(end,-30*j)
 const list=history.filter(r=>r[1].slice(0,10)>=l&&r[1].slice(0,10)<=h)
 const base=[short(l)+' – '+short(h)]
 return [...base,list.length||'—',...([4,7,8,10,5].map(k=>list.length?fmt(sum(list,k)):'—')),fmt(median(list,4)),pct(median(list,11))]
 })
 const head=['发布期','新作','播放合计','点赞','评论','分享','作品涨粉','播放中位','完播中位']
 const main=cats.filter(g=>g.t!=='其他')[0]||cats[0]
 const runner=cats.filter(g=>g.list.length>=2&&median(g.list,11)!=null).sort((x,y)=>median(y.list,11)-median(x.list,11))[0]
 const rest=a.filter(r=>r!==best)
 const labelOf=t=>ref&&t==='人物'?'开工、活动与个人经历':label[t]
 const summary=(t,l)=>[t,l.length,approx(l)+fmt(sum(l,4)),fmt(median(l,4)),pct(median(l,11)),fmt(sum(l,8)),fmt(sum(l,5))]
 const lead=`优先试拍「${labelOf(main.t)}」。${prompts[main.t]}${main.list.length<3?'同类样本不足三条，先做一组对照。':''}`
 const items=[...new Set([best,fan&&fan[5]>0?fan:null,topBy(a,11),topBy(a,8),...a].filter(Boolean))].slice(0,4)

 return `<div id="overview"><div class="coverReport"><small>${activePeriod} · ${'本次导入'} · ${a.length} 条公开作品</small><h1>${esc(src.name)} · ${long?'三个月':'近 30 天'}内容复盘</h1><p>${lead}</p><div class="numbers">${[...([['作品播放',approx(a)+fmt(s[1])],['作品涨粉',fmt(s[2])]]),['播放中位数',fmt(medianV)],['完播率中位数',pct(median(a,11))]].map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('')}</div></div>
 <article><h2>01　播放和涨粉来自哪里？</h2>
 <p>${`作品累计播放 ${fmt(s[1])}，带来 ${fmt(s[2])} 个关注、${fmt(s[5])} 次主页访问。互动率 ${pct(s[7])}，万播涨粉 ${show(s[4],4)}。`}</p>
 ${table(head,periodsData)}
 <p>《${brief(best)}》有 ${fmt(best[4])} 次播放，占样本 ${pct(div(best[4],s[1]))}。${rest.length?'去掉这条，剩余作品播放中位数为 '+fmt(median(rest,4))+'。':''}${fan&&fan[5]>0?(fan===best?'这条也带来 '+fan[5]+' 个关注。':'涨粉领先的是《'+brief(fan)+'》，带来 '+fan[5]+' 个关注。'):s[2]===0?'目前没有作品带来关注，建议下一条结尾预告一次具体复查。':'涨粉字段不足，暂不判断。'}</p>
 <small>按发布日分组，累计值受发布时间和投放影响。作品涨粉未扣取关。缺数据标为 —，缺失日期不能推断停更。${session?'来源为 '+esc(session.file)+'。':''}</small></article>
 <article id="topics"><h2>02　哪些内容值得继续拍？</h2>
 ${table(['主选题','条数','累计播放','播放中位','完播中位','评论','吸粉'],[...cats.map(g=>summary(labelOf(g.t),g.list)),summary('整体',a)])}
 <p>${`「${labelOf(main.t)}」有 ${main.list.length} 条，累计涨粉 ${fmt(main.s[2])}。${main.list.length>1?'剔除组内播放最高的一条后，播放中位数为 '+fmt(median(main.list.filter(r=>r!==topBy(main.list,4)),4))+'。':''}${runner?'至少两条的分组中，完播中位数最高的是「'+labelOf(runner.t)+'」，达到 '+pct(median(runner.list,11))+'。':''}`}</p>
 <div class="caseGrid">${items.map(r=>{
 const example=null
 return `<section><b>${short(r[1].slice(0,10))} · ${brief(r,28)}</b><p>${fmt(r[4])} 播放、${fmt(r[8])} 评论、${fmt(r[5])} 涨粉。完播 ${pct(r[11])}，两秒跳出 ${pct(r[13])}。</p>${example?example[2]:`${r[13]>.5?'先换开头。':r[11]!=null&&r[11]<.03?'回看中段是否兑现开场问题。':'建议用同类作品复测。'}${prompts[theme(r)]}`}</section>`
 }).join('')}</div><small>主类按文案归类。选题建议结合 IP 档案，不代表已核看全部视频。</small></article></div>`
}
function switchPaper(type){
 const video=type==='video'
 $('overview').hidden=video;$('videoPaper').hidden=!video
 $('paper').classList.toggle('videoMode',video)
 $('tabA').classList.toggle('active',!video);$('tabB').classList.toggle('active',video)
 document.title=sources[selected].name+'-'+(video?'视频分析':'内容复盘')+'-'+activePeriod
 $('printOne').textContent='打印 / 保存'+(video?'视频分析':'内容复盘')+' PDF'
}

