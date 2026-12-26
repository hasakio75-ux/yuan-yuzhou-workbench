const dayEnd=shift(today,-1)
const label={回访:'业主选择与评价',工地:'巡检、工艺与整改',案例:'实景交付与设计',预算:'报价与选人',人物:'人物与活动',开工:'开工交底',其他:'其他'}
const median=(a,i)=>{const q=a.map(x=>x[i]).filter(v=>v!=null).sort((a,b)=>a-b);return q.length?(q[Math.floor(q.length/2)]+q[Math.floor((q.length-1)/2)])/2:null}
const table=(h,a)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${a.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`

const short=d=>d.slice(5).replace('-','.')
const approx=()=>''
const dt=(d,n)=>{const t=new Date(d),m=t.getUTCMonth()+n,y=t.getUTCFullYear();return iso(Date.UTC(y,m,Math.min(t.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate())))}
let selected,plan=[],monthName,activePeriod
function report(i,long=false){
 if(!session||session.i!==i||!session.list.length||i!==+$('which').value)return home()
 selected=i
 const src=sources[i],ref=false,q=false
 const end=session.end,start=long?shift(dt(end,-3),1):shift(end,-29),last=end
 const a=session.list.filter(r=>r[1].slice(0,10)>=start&&r[1].slice(0,10)<=last)
 view('monthly')
 filtered=a;works=[];activePeriod=start+' 至 '+end
 $('monthly').innerHTML=`<div class="row controls"><button onclick="home()">← 首页</button><strong>${esc(src.name)}</strong>
 <button class="${!long?'active':''}" onclick="report(${i},false)">近 30 天</button><button class="${long?'active':''}" onclick="report(${i},true)">近三个月</button>
 </div>
 <div id="paper"></div>`
 if(!a.length){$('paper').innerHTML='<article class="empty">本期无可统计作品，请返回首页调整日期并重新上传。</article>';return}

 const cats=buckets(a),p=profile(src,cats),story={shoot:"按本次文件的内容方向安排试拍。"}
 const name=t=>ref&&t==='人物'?'开工、活动与个人经历':label[t]
 
 $('paper').insertAdjacentHTML('beforebegin','<div class="row fileTabs"><button id="tabA" onclick="switchPaper(&quot;content&quot;)">01　内容复盘</button><button id="tabB" onclick="switchPaper(&quot;video&quot;)">02　视频分析</button><button id="printOne" class="push" onclick="window.print()"></button></div>')
 $('paper').innerHTML=overview(a,src,p,end,start,ref,long,cats)+'<div id="videoPaper">'+diagnosis(a,p,src,long,ref,cats,last)+'</div>'+calendar(p,cats,end,ref,story)+details(a,name,session?{...src,file:session.file}:src,q)
 switchPaper('content')
 works=a.map(r=>({r,s:stats([r])}))
}

const aim={其他:'延伸选题',回访:'业主选择',工地:'巡检整改',案例:'实景案例',预算:'报价取舍',人物:'人物故事',开工:'开工交底'}
function calendar(p,cats,end,ref,story){
 const month=shift(end.slice(0,7)+'-01',32).slice(0,7)
 monthName=month
 const rank=t=>cats.findIndex(g=>g.t===t)
 const pool=p.ideas.slice()
 const count=pool.length/4
 plan=[]
 for(let w=0;w<4;w++){
 const used=[]
 for(let j=0;j<count;j++){
 const i=Math.max(0,pool.findIndex(x=>!used.includes(x.theme)))
 const x=pool.splice(i,1)[0],g=cats.find(g=>g.t===x.theme)
 used.push(x.theme)
 const t=x.theme,evidence=g?`本期 ${g.list.length} 条，播放中位 ${fmt(median(g.list,4))}，吸粉 ${fmt(g.s[2])}`:'本期无同类样本，试拍'
 const date=shift(month+'-01',w*7+(count===3?[1,3,6]:[2,5])[j])
 plan.push({...x,host:p.host,date,evidence,target:({其他:'完播率',回访:'有效咨询 / 千次播放',工地:'完播率与量房预约',预算:'有效咨询与收藏',案例:'主页访问与量房预约',人物:'访问与关注',开工:'2 秒跳出率'})[t],cta:ctas[t]||"你还想看哪个细节？",execution:['先给问题','同机位对照','跟进处理','回访验证'][w],type:aim[t]})
 }}
 const types=[...new Set(plan.map(x=>x.theme))],mix=types.map(t=>plan.filter(x=>x.theme===t).length+' 条'+aim[t]).join('、')
 return `<article id="calendar"><div class="row"><h2>03　接下来四周，先试 ${plan.length} 条</h2><button class="push" onclick="exportPlan()">导出排期与跟踪表</button></div>
 <p><b>${mix}。</b> ${story.shoot}</p>
 ${table(['安排','首条选题','需要拍到的证据'],types.map(t=>{const items=plan.filter(x=>x.theme===t);return [items.length+' 条'+aim[t],items[0].title,items[0].shot]}))}
 <p>发布满 7 天再比较。分开记录自然和推广作品，核对 2 秒跳出率、完播率、湖南观众占比、每千次播放有效咨询和预约量房数。有效咨询按服务区域内、已确认城市和装修需求的客户去重。相同方向连续两轮有改善再加拍。</p>
 <small>缺少可核实的逐条咨询、量房和签单数据。开拍前确认素材、授权和清单脱敏。</small>
 <details><summary>展开 ${month} 全部 ${plan.length} 条拍摄安排</summary>${plan.map(x=>`<div class="review"><div><small>${x.date} · ${x.host} · ${x.type}</small><b>${x.title}</b><small>${x.evidence}</small></div><div>${x.shot}<small>观察 ${x.target}　·　${x.cta}</small></div></div>`).join('')}</details></article>`
}
function exportPlan(){
 csv(sources[selected].name+'-'+monthName+'选题与复盘',[['发布日期','出镜','类型','选题','现场证据','试拍依据','结尾','观察项','是否推广','第7天播放','2秒跳出率','完播率','湖南观众占比','去重有效咨询','千播咨询','预约量房数'],...plan.map(x=>[x.date,x.host,x.type,x.title,x.shot,x.evidence,x.cta,x.target,...Array(8).fill('')])])
}
function details(a,name,src,q){
 return `<article id="raw"><div class="row"><h2>04　逐条作品明细 · ${a.length} 条</h2><input class="push" id="filterTitle" placeholder="搜索标题或分类" oninput="filterDetail(this.value)"><button onclick="downloadRows()">导出明细</button></div><small>点击作品摘要查看详情。搜索仅影响明细和导出。播放、互动和吸粉均为单条累计数。</small>
 ${table(['日期','作品摘要','播放','赞','评','分享','收藏','完播率','2秒跳出','吸粉'],a.map((r,i)=>[short(r[1].slice(0,10)),`<button class="workLink" onclick="showDetail(filtered[${i}],stats([filtered[${i}]]))">${brief(r,32)}<small>${name(theme(r))}</small></button>`,approx([r])+fmt(r[4]),fmt(r[7]),fmt(r[8]),fmt(r[10]),fmt(r[9]),pct(r[11]),pct(r[13]),fmt(r[5])]))}
 <p class="note">${'来源为 '+esc(src.name)+' / '+esc(src.file)+'。仅收录公开作品，按同一发布时间与标题去重，缺项用 — 标注。'}</p></article>`
}
importHome();home()


function filterDetail(query){
 const term=query.trim().toLowerCase()
 works=[]
 document.querySelectorAll('#raw tbody tr').forEach((tr,i)=>{
  const r=filtered[i]
  tr.hidden=!(r[2]+' '+tr.textContent).toLowerCase().includes(term)
  if(!tr.hidden)works.push({r,s:stats([r])})
 })
}


