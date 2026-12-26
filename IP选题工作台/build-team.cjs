const fs=require('fs')
let h=fs.readFileSync('index.html','utf8')
function range(a,b,v){let i=h.indexOf(a),j=h.indexOf(b,i+1);if(i<0||j<0)throw Error(a);h=h.slice(0,i)+v+h.slice(j)}
h=h.replace('新建拍摄需求','提交团队拍摄需求').replace('同一套素材可以选择多种拍法，每种类型生成一条脚本。','同一套素材可多选拍法。提交后由负责人统一出稿。').replace('<section><div class="row"><span class="num">01','<section><div class="row"><h2>提交人</h2><small>必填</small></div><input id="person" type="text" maxlength="30" aria-label="提交人" placeholder="姓名或团队昵称"></section><section><div class="row"><span class="num">01').replace('本机工作台','团队工作台').replaceAll('保存需求并复制指令 →','提交给负责人 →').replace('素材只复制到本机。将指令粘贴到本机 Codex 对话并发送，即可开始创作。','每次最多 60 个文件，共 5 GB。素材通过办公局域网传至负责人电脑，请先脱敏。提交时保持页面打开。').replace('本机素材','已选素材').replace('本机连接中断，请重新打开工作台','连接中断，请确认与负责人在同一办公网络').replace('本机服务已停止，请双击快捷方式重新打开。','请检查办公网络及负责人电脑是否在线。')
range('<dialog','<script>',`<dialog id="done"><h2>已提交给负责人</h2><p>请保留回执编号，方便查询进度。</p><p id="path" style="font:700 25px monospace;text-align:center;letter-spacing:3px"></p><button class="primary" id="fresh">新建下一单</button></dialog>
`)
h=h.replace("'__TOKEN__'","location.hash.slice(1)").replace("let files=[],urls=[]","let files=[],urls=[]; $('submit').disabled=true; $('person').value=localStorage.getItem('person')||''")
range("$('back').onclick","function upload","")
h=h.replace("if(!$('ip').value","if(!$('person').value.trim()){$('err').textContent='请填写提交人';$('person').focus();return}\n if(!$('ip').value").replace("api('/start',{ip:","api('/start',{person:$('person').value,ip:")
range("$('copy').value=result.cmd"," }catch(e){$('err')",`$('path').textContent=result.receipt;$('done').showModal();localStorage.setItem('person',$('person').value)
`)
range("$('state').textContent='团队工作台'","setInterval(",`$('state').textContent='团队工作台';$('submit').disabled=false;update()}).catch(e=>{$('state').textContent='请使用完整团队链接';$('err').textContent=e.message;document.querySelector('h1').textContent='请使用负责人提供的完整链接';document.querySelector('.grid').hidden=true;document.querySelector('.hint').textContent='请保留链接中 # 及其后面的访问凭证。';$('reset').hidden=true})
`)
new Function(h.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('team.html',h)

