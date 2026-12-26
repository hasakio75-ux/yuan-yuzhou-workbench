const fs=require('fs'),cp=require('child_process'),path=require('path')
process.chdir(__dirname)
const entry=path.resolve('../脚本工作台-线上入口.txt')
async function run(){
 if(process.argv.includes('stop')){fs.writeFileSync('.online-stop','1');return}
 cp.execFileSync(process.execPath,['launch-team.cjs','--check'],{windowsHide:true})
 function running(){try{process.kill(Number(fs.readFileSync('.online-pid')),0);return true}catch{return false}}
 if(!running()){
 fs.writeFileSync(entry,'正在启动…')
 cp.spawn(process.execPath,['online.cjs'],{detached:true,stdio:'ignore',windowsHide:true}).unref()
 }
 for(let i=0;i<45;i++){await new Promise(r=>setTimeout(r,500));if(fs.readFileSync(entry,'utf8').includes('https://')&&running())break}
 cp.spawn('notepad.exe',[entry],{detached:true,stdio:'ignore'}).unref()
}
run()
