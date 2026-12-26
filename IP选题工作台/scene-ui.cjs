const fs=require('fs')
let s=fs.readFileSync('studio.html','utf8')
fs.copyFileSync('studio.html',require('path').join(require('os').tmpdir(),'ds-before-scenes-PDxHRP','studio.html'))
s=s.replace('</style>',[
'#brief{width:min(720px,96vw)}#sceneTabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}#sceneTabs button{font-size:14px;padding:7px 12px;font-weight:500}#sceneTabs [aria-pressed=true]{background:#183847;color:#fff}',
'#types{display:grid;grid-template-columns:1fr 1fr;gap:7px}#types label{display:flex;align-items:center;gap:6px;border:1px solid #dce5ea;background:white;padding:9px;font-size:14px}#types label:has(:checked){border-color:#49a78d}#types input{width:16px;height:16px;flex:none}#selection{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#selection button{font-size:13px;padding:4px 9px;border-radius:6px;font-weight:500;color:#12674f;background:#e5f5ef}',
'#tips section{margin:8px 0;background:#f4f8fa;border-radius:9px;padding:10px 13px;color:#466073;font-size:14px}#tips strong{color:#147960}#sceneCount{font-size:13px;font-weight:normal}#other{margin-top:8px}@media(max-width:535px){#types{grid-template-columns:1fr}#sceneTabs{display:grid;grid-template-columns:1fr 1fr}#sceneTabs button{padding:6px}}','</style>'].join('\n'))
s=s.replace(/<label>02　视频类型.*\n/,'<div class="row" style="margin-top:16px"><b>02　拍摄场景</b><span id="sceneCount" aria-live="polite"></span></div><div class="hint">按拍法选择出镜组合，可跨组多选。每个场景生成一份 Word，调用一次。</div><div id="sceneTabs" role="group" aria-label="拍摄方式"></div><div id="types"></div><input hidden id="other" maxlength="99" placeholder="填写自定义场景、出镜人物和拍法"><div id="selection"></div><div id="tips"></div>\n')
s=s.replaceAll('视频类型','拍摄场景').replaceAll('减少类型','减少场景').replace('案例讲解重点说四套间，一镜到底配音突出信任。','设计师带看时讲四套间的取舍，一镜到底的旁白讲信任。')
s=s.replace(/ for\(const t of cfg.types\).*?\r?\n/,' buildScenes()\n')
s=s.replace("e.target.reset();$('other')","e.target.reset();updateScenes();$('other')").replace("$('brief').showModal()","updateScenes();$('brief').showModal();$('brief').scrollTop=0")
s=s.replace('async function init(){',String.raw_placeholder||[
"const choices=[],tabs=[]",
"function showGroup(group){for(const [g,b] of tabs)b.setAttribute('aria-pressed',String(g===group));for(const [scene,c] of choices)c.parentElement.hidden=scene.group!==group}",
"function updateScenes(){",
" const chosen=choices.filter(([,c])=>c.checked),custom=chosen.some(([x])=>x.name==='其他')",
" $('other').hidden=!custom;$('other').required=custom",
" $('sceneCount').textContent='已选 '+chosen.length+' 份 · 余 '+cfg.left+' 次';$('sceneCount').className=chosen.length>cfg.left?'msg':'hint'",
" $('selection').replaceChildren();$('tips').replaceChildren()",
" for(const [x,c] of chosen){const b=node($('selection'),'button',x.name+'  ×');b.type='button';b.setAttribute('aria-label','移除'+x.name);b.onclick=()=>{c.checked=false;updateScenes()}",
" const card=node($('tips'),'section');node(card,'strong',x.group+' · '+x.name);node(card,'div','核心要点　'+x.focus);node(card,'div','拍摄提醒　'+x.camera)}",
" for(const [g,b] of tabs){let n=chosen.filter(([x])=>x.group===g).length;b.textContent=g+(n?' · '+n:'')}",
"}",
"function buildScenes(){",
" for(const g of new Set(cfg.scenes.map(x=>x.group))){const b=node($('sceneTabs'),'button',g);b.type='button';b.onclick=()=>showGroup(g);tabs.push([g,b])}",
" for(const x of cfg.scenes){const l=node($('types'),'label'),c=node(l,'input');c.type='checkbox';c.value=x.name;l.append(x.name);l.title=x.focus+' '+x.camera;c.onchange=updateScenes;choices.push([x,c])}",
" showGroup(tabs[0][0]);updateScenes()",
"}","async function init(){"].join('\n'))
new Function(s.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('studio.html',s)
