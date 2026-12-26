const fs=require('fs')
const tags={
'旭满哥':'案回回工工工回工工回回人 预人案案案案开预回人案案案工案案',
'谢姐':'人案案回案人预回案案案人 人回案案案案人工',
'小林总':'回工人回人案预工预工工预工预人回案回回案案预回人预工回预回预回案人案案回案',
'小易哥':'案案回工案案工开工人工案人案回工案工回工回案回工预回工工工人预工回',
'利姐':'人人人人回工工预人开人工人开案回回工工人工回回开回回案工工回案回预',
'k总':'案工案人工人案人案人人预回案预人案工案人案案案案'}
let index={}
for(const path of fs.globSync('../IP专属选题助手/*/02-公开*.json')){
 const key=Object.keys(tags).find(k=>path.includes(k))
 if(!key)continue
 const a=JSON.parse(fs.readFileSync(path,'utf8').replace(/^\uFEFF/,'')).filter(x=>x.发布时间>='2026-09-22')
 const tag=tags[key].replace(/ /g,'')
 if(tag.length!==a.length)throw Error(key)
 console.log(key)
 a.forEach((r,i)=>{
 const t={案:'案例',回:'回访',工:'工地',开:'开工',人:'人物',预:'预算'}[tag[i]]
 index[r.发布时间+'|'+r.作品名称.slice(0,10)]=t
 if(r.发布时间>='2026-11-22')console.log(t,r.作品名称.slice(0,10),r.播放量,r.粉丝增量,r.评论量,r.主页访问量,Math.round(r.完播率*1000)/10)
 })
}
fs.writeFileSync('review-tags.json',JSON.stringify(index,null,1))
