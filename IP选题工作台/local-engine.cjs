const path=require('path'),fs=require('fs'),{spawnSync}=require('child_process')
const py=path.resolve(path.dirname(process.execPath),'../../python/python.exe')
const voices=[
['小易','小易哥','我就问一句，这笔钱花下去，你每天能用上几回？','咱们把常用的和偶尔才用的分开，再看钱花在哪儿。'],
['利姐','利姐','一家人意见不一样，我想先听听平时用得最多的那个人。','你把一天里最不方便的那个时候讲给我听，我们从那里慢慢理。'],
['小林','小林总','这套房原来交付的东西，哪些值得留下来？','把原始户型图摊开，咱们沿着每天走的路线画一遍。'],
['强哥','强哥','你把家交给我们，最想提前问清楚的是哪一步？','这件事谁跟进，什么时候给你回话，咱们今天把它说清楚。'],
['谢姐','谢姐','这笔费用，你在报价单上找到对应的那一行了吗？','把做法、数量和包含范围一项项对上，再问什么情况下费用会变。'],
['旭满','旭满哥','你指一下，最担心的是哪一处？','我们先到现场看，能当场核实的就核实，需要再确认的记下来。'],
['k总','K总','这张效果图里，你最舍不得改掉的是哪一处？','我们换到你平时坐的位置看一眼，再定这个细节怎么收。']]
const questions=['你每天回家，走到哪一步最不顺手？','你最希望家里人在哪儿多待一会儿？','这张图里，你最想在实景里保留哪个细节？','这一处，要怎么试才知道用起来顺不顺？','原来的装修，你最想留下什么？','这一笔，做完到底包含哪些东西？']
module.exports=({ledger,scenes})=>{
function draft(ip,kind,notes){
 const s=scenes.find(x=>x.name===kind)||scenes.at(-1),[key,who,open,reply]=voices.find(v=>ip.includes(v[0]))||['','负责人','你最关心什么？','我们现场确认一下。']
 const code=s.topic.slice(0,3),title=s.label==='其他'?kind:s.topic.slice(4)+' · '+s.label
 const tag=notes.match(/玄关|厨房|餐厅|餐桌|柜门|客厅|卧室|卫生间|衣帽间|地下室|阳台|收纳|采光|预算|增项|售后|动线|电梯|咖啡角|背景墙/)?.[0]||'这一处'
 const ask=code[0]==='B'?questions[Number(code.slice(1))-1]:({A01:'搬进来以后，哪件事你想做得更顺手？',A02:'今天到店，最想先解决哪个疑问？',A03:'今天开工，你最希望哪件事提前交代好？',A04:'这一项验收，咱们要看什么才能放心？',A05:'房子交到手上，你最想先试试哪儿？',A06:'住进来以后，哪个地方跟你原来想得不一样？',C01:'同一个小区，这几家现在分别做到哪一步了？',C02:'今天来工地，最想看看哪一处？',C03:'师傅，你做这一步时，最费功夫的地方在哪儿？',C04:'这个问题怎么复核，谁来跟进？',C05:'这一步对以后住进来有什么影响？',D01:'在长沙准备装修，你最想先问清楚什么？',D02:'住了一阵子，你觉得哪个决定最值？',D03:'这套房的改动，哪一处跟日常生活关系最大？',D04:'跟着老板看方案，我最想知道他为什么会停下来。',D05:'签字之前，有哪件事得先确认？',E01:'业主自己怎么判断这一步做得合不合适？',E02:'两个做法都能选，什么情况下你会改主意？',E03:'最近哪一次沟通让你重新考虑了原来的想法？',F01:'刚入行的时候，有哪件事你到现在还记得？',F02:'今天你花时间最多的一件事是什么？',F03:'当两种方案都说得通的时候，你怎么做决定？'})[code]||kind.slice(6)
 let script=[who+'　'+ask,who+'　'+open,who+'　'+reply,'现场补充　围绕'+tag+'，结合真实记录讲一个具体选择和原因。',code[0]==='D'?'准备在长沙装修的朋友，私信说说你家的面积和装修阶段。':'换成你家，你会怎么选？']
 const l=s.label
 if(/采访|回访|互动|访谈|跟拍|沟通|谈单|快答|交底|讲解＋|共同讲解/.test(l))script=[(/小助理|快答/.test(l)?'运营':/客户讲解/.test(l)?'客户带看提示':who)+'　'+ask,'现场原声　让对方指向'+tag+'，保留真实回答。','追问　你刚才说的这个细节，当时还有别的选择吗？',who+'　'+reply,'补拍　用现场动作或经授权的资料核对刚才的说法。']
 if(l.includes('设计师单人'))script=['设计师　'+ask,'设计师　咱们顺着平时走的路线看一遍。','指向'+tag+'，说明原有条件、调整依据和适用边界。']
 if(l.includes('客户＋设计师共同'))script=['客户带看　'+ask,'客户原声留位，拍实际使用动作。','设计师　当时您最想保留的是什么？','设计师结合图纸说明'+tag+'的方案取舍。']
 if(/字幕|连续运镜/.test(s.heading))script=['起幅　空间全貌','移动　靠近'+tag,'停留　展示实际细节','收幅　回到日常视角，保留环境音']
 if(s.heading.includes('配音'))script=[ask,open,reply,'房子最后要照顾的，是住在这里的人每天的习惯。']
 if(s.heading.includes('助理旁白'))script=[ask,'我想听听'+who+'当时是怎么考虑的。','从一张图到现场，中间有多少次选择，得从一个细节说起。']
 return {kind,title,cover:ask,duration:'约 45 秒',direction:s.camera,script,shots:['开场','交代现场','核心细节','收尾'].map((scene,i)=>({scene,time:['0–4 秒','4–14 秒','14–35 秒','35–45 秒'][i],action:[s.camera,'交代'+tag+'和周围环境。',s.focus,'停留在刚才谈到的位置，留两秒画面。'][i]})),checks:['运营备注　'+(notes||'详见本机素材'),'本机模板草稿，核实人物、数据、现场动线和授权后再使用。'],scene:s}
}
return {info:()=>({active:true,provider:'local',model:'本机模板',left:scenes.length}),quota:{stats:()=>({left:scenes.length})},job:id=>ledger().find(j=>j.id===id),view:({id,ip,person,stamp,kinds,outputs,note})=>({id,ip,person,stamp,kinds,outputs,note,phase:'ready',model:'本机模板'}),
init(j,files){j.outputs=j.kinds.map(k=>draft(j.ip,k,j.note));j.files=files;return 'local'},
file(j,n){let data=j.outputs[n];const r=spawnSync(py,['制作.py'],{cwd:__dirname,windowsHide:true,env:{...process.env,PYTHONUTF8:'1'},input:JSON.stringify({op:'render',dir:j.dir,ip:j.ip,kind:data.kind,reference:'本机试跑 '+j.id.slice(0,8),data,scene:data.scene}),maxBuffer:5000000});if(r.status!==0)throw Error(String(r.stderr||r.error));return r.stdout}}
}


