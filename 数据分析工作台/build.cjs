const fs=require('fs')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const sources=['湖南强哥聊装修','点石k总带你搞装修','点石利姐聊装修','点石小易哥聊装修','点石小林总讲装修','点石谢姐聊装修','长沙旭满哥策装修'].map(name=>({name}))
const fields=['播放量','粉丝增量','主页访问量','点赞量','评论量','收藏量','分享量','完播率','5s完播率','2s跳出率','平均播放时长']
const page=read('template.htm').replace('/*DATA*/',()=>JSON.stringify({sources,fields}))
.replace('/*ZIP*/',()=>read('jszip.min.js'))
.replace('/*MONTHCSS*/',()=>['monthly','paper','diagnose','upload'].map(k=>read(k+'.css')).join('\n'))
.replace('/*MONTHJS*/',()=>['monthly','diagnose','import','overview','paper'].map(k=>read(k+'.js')).join('\n'))
fs.writeFileSync('index.html',page)

