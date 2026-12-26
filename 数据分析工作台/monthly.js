const now=new Date(),today=iso(now.getTime()-now.getTimezoneOffset()*60000)
const shift=(d,n)=>iso(Date.parse(d)+n*day)
const themes=[
 ['人物',/生日|感恩季|来时路|长跑|跑步|乒乓|团队日常|一年收官|人生|创业/],
 ['开工',/开工大吉|开工仪式|开工啦|新家开工/],
 ['预算',/预算|增项|报价|清单|平替|合同|花钱|价格|明细|省钱/],
 ['工地',/巡检|工地|工艺|施工|师傅|验收|油漆|吊顶|检查|工序|把关|交付前|木工/],
 ['回访',/回访|老客户|养老房|转介绍|反馈|口碑|满意|入住|住进去|推荐过来|还原度/],
 ['案例',/案例|精装|房子|空间|风格|落地|设计|改造|质感|户型|婚房|极简|简约|轻奢|复古|中古|法式|意式|阳台|厨房|客厅|全景窗|装修实景|好住|好不好住|材质/]
]
function theme(r){
 const title=r[2].split('#')[0]
 return (themes.find(t=>t[1].test(title))||themes.find(t=>t[1].test(r[2]))||['其他'])[0]
}
function brief(r,len=22){const t=(r[2].split('#')[0].trim()||r[2]).replace(/\s+/g,' ');return esc([...t].slice(0,len).join('')+([...t].length>len?'…':''))}
function view(id){for(const k of ['home','monthly'])$(k).hidden=k!==id;window.scrollTo(0,0)}
function home(){document.title='点石 · 数据分析工作台';changeIP();view('home')}
function topBy(a,i){return a.filter(r=>r[i]!=null).sort((a,b)=>b[i]-a[i]||b[4]-a[4])[0]}
function buckets(a){
 return [...new Set(a.map(theme))].map(t=>{
 const list=a.filter(r=>theme(r)===t)
 return {t,list,s:stats(list)}
 }).sort((a,b)=>b.s[2]-a.s[2]||b.s[17]-a.s[17])
}
const prompts={
 案例:'用实景和原图同角度对照，解释一个设计取舍。',
 工地:'把检查结果放到首帧，再让师傅演示如何判断。',
 回访:'开头先给使用动作，保留一句真实的业主反馈。',
 开工:'从交底清单中挑一项，拍清谁负责、怎么查。',
 预算:'把两版脱敏报价摆在一起，只拆一项差价。',
 人物:'保留一个真实动作，结尾落到它如何影响业主体验。',
 其他:'让标题先说清具体房间、人物或问题，再用一处现场细节回答。'
}
const ctas={案例:'你家最难安排的是哪个空间？',工地:'下次想跟我检查哪个位置？',预算:'你看报价最拿不准的是哪一项？',人物:'如果是你，会先问我什么？',开工:'你家开工前还有哪件事没定？',回访:'入住后你最想重新选什么？'}



const ideaBank={
 案例:['这间房最绕路的地方在哪里？','同一户型两种布局，哪套用起来顺手？','住进去以后，哪一处设计最想改？','少做一组柜子，会影响日常收纳吗？'],
 预算:['同一项工程为什么报价不同？','费用变更之前，先核对哪一行？','同样的材料，按件和按面积怎么比？','预算有限，哪一项适合等入住后再决定？'],
 工地:['封板之前，业主应该确认什么？','同一处收口，从侧面能看见什么？','柜门调完，怎么确认不再擦碰？','验收记录写完成，现场能对得上吗？'],
 回访:['当初差点让你放弃的是什么？','如果再装一次，你最想换掉什么？','入住以后，哪个决定最省心？','上次提的问题，复查结果如何？'],
 人物:['做这一行，哪一个习惯一直没改？','第一次陪客户看房，最容易漏问什么？','你最近一次改变主意是因为什么？','带新人到现场，你会先看哪里？'],
 开工:['开工当天，谁来核对最后一版图？','业主不在现场，哪些记录要留下？','同一种颜色，现场看为什么不同？','开工交底后，第一项由谁验收？'],
 其他:['这条作品里的问题，换个户型还成立吗？','业主最在意的使用细节是什么？','现场条件改变后，方案该怎么调整？','一个月后再看，当时的选择合适吗？']
}
function profile(src,cats){
 const keys=[...new Set([...cats.map(x=>x.t),...Object.keys(ideaBank)])].slice(0,3)
 const ideas=Array.from({length:4},(_,n)=>keys.map(theme=>({theme,title:ideaBank[theme][n],shot:prompts[theme]}))).flat()
 return {id:src.name,host:src.name,ideas}
}
function guidance(a,p){
 const key=p.ideas[0].theme,subject=brief(a.find(r=>theme(r)===key)||a[0],22)
 const shots=p.ideas.slice(0,3).map(x=>[label[x.theme],x.shot])
 return {thesis:`从本期《${subject}》入手，先复测「${label[key]}」的表达。`,ending:`建议围绕「${label[key]}」做一轮同题对照。${prompts[key]}`,source:'按上传数据筛选待回看的作品。',hooks:p.ideas.filter(x=>x.theme===key).map(x=>[label[key],x.title]),story:`回看《${subject}》时，找出第一个问题和回答它的镜头。`,variation:prompts[key],questions:ideaBank[key].slice(1),roles:[['倾听者','听完顾虑再追问。'],['判断者',prompts[key]],['跟进者','拍清复查结果。']],shots,edit:'只强调需要观众记住的一个结果。',sound:'先录清现场对白，关键判断前压低配乐。',pilot:ideaBank[key][0],timeline:[ideaBank[key][0],'交代真实使用者和现场限制。','给出细节近景。',prompts[key],'同一机位核对结果，保留当事人反馈。','总结一个可复查的判断。']}
}

