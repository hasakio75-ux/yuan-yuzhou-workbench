const {spawn}=require('node:child_process'),fs=require('node:fs')
const url='http://127.0.0.1:17371/'
async function check(){try{return (await (await fetch(url+'health',{signal:AbortSignal.timeout(1600)})).json()).app==='ds-local-v1'}catch{return false}}
async function run(){
 if(!await check()){
  spawn(process.execPath,['local.cjs'],{cwd:__dirname,detached:true,windowsHide:true,stdio:'ignore'}).unref()
  for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,200));if(await check())break}
  if(!await check())throw Error('Local server unavailable on port 17371')
 }
 if(process.argv.includes('--check'))return console.log('OK')
 const app=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(x=>fs.existsSync(x))
 spawn(app||'explorer.exe',app?['--app='+url,'--window-size=1160,960']:[url],{detached:true,stdio:'ignore'}).unref()
}
run().catch(e=>{console.error(e);process.exitCode=1})

