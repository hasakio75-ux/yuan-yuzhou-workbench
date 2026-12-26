
let session=null,pending=null,revision=0
const cleanKey=k=>k.trim().replace(/\s/g,'').replace(/秒/g,'s').replace(/（%）|\(%\)/g,'').toLowerCase()
function csvData(text){
 let quoted=false,row=[],v='',out=[]
 const sep=text.split(/\r?\n/)[0].includes('\t')?'\t':','
 for(let i=0;i<=text.length;i++){
 const c=text[i]??'\n'
 if(c==='"'){if(quoted&&text[i+1]==='"'){v+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===sep||c==='\n')){row.push(v.trim());v='';if(c==='\n'){if(row.some(Boolean))out.push(row);row=[]}}
 else v+=c
 }
 if(quoted)throw Error('CSV 引号未闭合')
 return out
}
async function xlsxData(buf){
 const z=await JSZip.loadAsync(buf)
 if(Object.values(z.files).reduce((s,x)=>s+(x._data?.uncompressedSize||0),0)>60000000)throw Error('工作簿太大，请另存为 CSV')
 const xml=async path=>new DOMParser().parseFromString(await z.file(path).async('string'),'application/xml')
 const strings=z.file('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(x=>x.textContent):[]
 const book=await xml('xl/workbook.xml')
 const id=book.querySelector('sheet').getAttribute('r:id')
 const path=[...(await xml('xl/_rels/workbook.xml.rels')).querySelectorAll('Relationship')].find(x=>x.getAttribute('Id')===id).getAttribute('Target')
 const sheet=await xml(path.startsWith('/')?path.slice(1):'xl/'+path)
 return [...sheet.querySelectorAll('sheetData row')].map(row=>{
 const arr=[]
 for(const c of row.querySelectorAll('c')){
 let i=0
 for(const ch of c.getAttribute('r').match(/^[A-Z]+/)[0])i=i*26+ch.charCodeAt(0)-64
 if(i>256)continue
 let v=c.querySelector('v')?.textContent??''
 arr[i-1]=c.getAttribute('t')==='s'?strings[+v]:c.getAttribute('t')==='inlineStr'?c.querySelector('is')?.textContent:v
 }
 return arr
 })
}
async function readFile(file){
 if(file.size>12000000)throw Error('文件超过 12 MB，请分期导出')
 const buf=await file.arrayBuffer()
 let data
 if(/\.xlsx$/i.test(file.name))data=await xlsxData(buf)
 else{
 let txt=new TextDecoder().decode(buf)
 if(txt.includes('\ufffd'))txt=new TextDecoder('gb18030').decode(buf)
 if(/\.json$/i.test(file.name)){const j=JSON.parse(txt);return Array.isArray(j)?{works:j}:j}
 data=csvData(txt)
 }
 const i=data.findIndex(row=>row.some(k=>/发布时间|发布日期|作品发布时间/.test(k)))
 if(i<0)throw Error('未找到发布时间列，请检查首张工作表')
 return {works:data.slice(i+1).map(r=>Object.fromEntries(Array.from(data[i],(k,n)=>[k||'',r[n]??''])))}
}
function parseTime(raw){
 const val=String(raw??'').trim()
 if(/^\d{5}(\.\d+)?$/.test(val))return new Date(Math.round((+val-25569)*86400)*1000).toISOString().slice(0,19).replace('T',' ')
 const m=val.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:[ T](\d{1,2}):(\d\d)(?::(\d\d))?)?$/)
 if(!m)return ''
 const [y,mo,d,h,mi,s]=m.slice(1).map(x=>+(x||0))
 const t=iso(Date.UTC(y,mo-1,d))
 if(+t.slice(5,7)!==mo||+t.slice(8)!==d||h>23||mi>59||s>59)return ''
 return t+' '+[h,mi,s].map(x=>String(x).padStart(2,'0')).join(':')
}
function normalize(payload,i,file){
 if(!Array.isArray(payload?.works)||!payload.works.length)throw Error('未找到作品记录')
 const name=sources[i].name,seen=new Set(),list=[],issues=[],missing={}
 if(payload.account&&payload.account!==name)throw Error('文件账号与所选 IP 不一致')
 const aliases=['播放','涨粉|吸粉|增粉|新增粉丝|涨粉量','主页访问|主页访客量','点赞|点赞数','评论|评论数','收藏|收藏数','分享|分享数','视频完播率','5秒播放完成率','两秒跳出率','平均播放时长(秒)']
 for(const [n,row] of payload.works.entries()){
 const data=new Map(Object.entries(row).map(([k,v])=>[cleanKey(k),String(v??'').trim()]))
 const get=keys=>keys.split('|').map(k=>data.get(cleanKey(k))).find(x=>x!==undefined&&x!=='')
 const skip=reason=>issues.push('记录 '+(n+1)+' · '+reason)
 const acct=get('账号|IP|账号名称')
 if(acct&&acct!==name)throw Error('记录 '+(n+1)+' 的账号与所选 IP 不一致，请按账号拆分')
 const status=get('审核状态|可见性|权限')
 if(status&&!['公开','公开可见','所有人可见'].includes(status)){skip('非公开或状态待核实');continue}
 const time=parseTime(get('发布时间|发布日期|作品发布时间')),title=get('作品名称|作品标题|标题|文案|作品描述')
 if(!title||!time){skip('标题或日期无效');continue}
 const key=get('作品ID')||time+'|'+title
 if(seen.has(key)){skip('重复作品');continue}
 const nums=fields.map((k,j)=>{
 const raw=get(k+'|'+aliases[j])
 if(!raw||!/[0-9]/.test(raw))return null
 let val=Number(raw.replace(/[,，%％]/g,''))
 if(!Number.isFinite(val)||val<0&&j!==1)return null
 if(j>=7&&j<=9){if(/[%％]/.test(raw)||val>1)val/=100;if(val>1)return null}
 return val
 })
 if(nums[0]==null){skip('缺少有效播放量');continue}
 nums.forEach((v,k)=>{if(v==null)missing[fields[k]]=(missing[fields[k]]||0)+1})
 seen.add(key)
 const duration=Number(get('视频时长|视频时长(秒)|视频时长（秒）|时长秒'))
 list.push([name,time,title,get('体裁')||'未标注',...nums,null,duration>0&&Number.isFinite(duration)?duration:null])
 }
 if(!list.length)throw Error('没有可分析作品。请核对作品名称、发布时间、播放量和公开状态。'+issues.slice(0,2).join('；'))
 list.sort((a,b)=>b[1].localeCompare(a[1]))
 return {i,name,file,list,issues,missing,latest:list[0][1].slice(0,10),earliest:list.at(-1)[1].slice(0,10)}
}
function preview(){
 const x=pending
 $('go').disabled=true
 if(!x)return
 const end=$('asOf').value,start=$('windowSize').value==='3'?shift(dt(end||today,-3),1):shift(end||today,-29)
 const a=x.list.filter(r=>r[1].slice(0,10)>=start&&r[1].slice(0,10)<=end)
 $('preview').innerHTML=`<b>${esc(x.name)} · ${esc(x.file)}</b><p>${x.earliest} 至 ${x.latest}　｜　有效 ${x.list.length} 条 · 排除 ${x.issues.length} 条</p><p>所选周期 ${start} 至 ${esc(end)}　·　计入 ${a.length} 条，留存可用 ${a.filter(r=>r[4]>0&&r[11]!=null&&r[13]!=null).length} 条</p><small>${Object.entries(x.missing).map(([k,v])=>k+'缺 '+v+' 条').join('　')||'基础指标完整'}</small>${x.issues.length?'<details><summary>查看排除原因</summary>'+x.issues.slice(0,100).join('<br>')+'</details>':''}${!a.length?'<p>所选周期没有作品，请调整日期。</p>':''}`
 $('go').disabled=!a.length||!end||end>today
}
async function stage(load,file){
 const rev=++revision,i=+$('which').value
 pending=null;$('go').disabled=true;$('preview').textContent='正在校验…'
 try{
 const payload=await load()
 if(rev!==revision)return
 pending=normalize(payload,i,file)
 $('asOf').value=payload.asOf||pending.latest
 preview()
 }catch(e){if(rev===revision)$('preview').textContent='无法导入。'+e.message}
}
function chooseFile(f){
 if(!f)return
 stage(()=>readFile(f),f.name)
}
function changeIP(){
 revision++;pending=null;session=null;filtered=[];works=[];plan=[];selected=null;activePeriod='';monthName='';$('monthly').replaceChildren();$('content').replaceChildren();$('asOf').value=dayEnd;$('upload').value='';$('go').disabled=true;$('preview').textContent='上传后核对作品数量、日期范围和缺失指标。'
}
function begin(){
 if(!pending||pending.i!==+$('which').value||$('go').disabled)return
 session={...pending,end:$('asOf').value}
 report(session.i,$('windowSize').value==='3')
}

function importHome(){
 $('which').innerHTML=sources.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('')
 $('asOf').value=dayEnd;$('asOf').max=today
 const zone=$('drop')
 zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
 zone.ondragleave=()=>zone.classList.remove('over')
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');chooseFile(e.dataTransfer.files[0])}
}
window.AnalysisInput={
 async load(provider){
 const account=sources[+$('which').value].name
 return stage(()=>provider({account,asOf:$('asOf').value,period:$('windowSize').value==='3'?'3m':'30d'}),'API 数据')
 }
}


