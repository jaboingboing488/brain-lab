// Daily health check. Reads only; fails (so GitHub sends an e-mail) when something is wrong.
//   node health.js site SITE_URL REPO_FOLDER      the published site matches the repository
//   node health.js data DATA_FOLDER               the backup and the weekly report are fresh
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const FILES=['index.html','sw.js','catalog.js','usmap.js','world.js','room3d.js','manifest.webmanifest','vendor/three/three.module.min.js'];
const DAY=86400000;
const sha=t=>crypto.createHash('sha1').update(t.replace(/\r/g,'')).digest('hex').slice(0,12);
function curlGet(url){
  return execFileSync('curl',['-sS','--fail','--max-time','60','-L',url+'?health='+Date.now()],{maxBuffer:50*1024*1024}).toString();
}
function site(base,repo,get){
  get=get||curlGet;const bad=[];
  FILES.forEach(f=>{
    let live;try{live=get(base.replace(/\/?$/,'/')+f)}catch(e){bad.push(f+' does not load');return}
    if(sha(live)!==sha(fs.readFileSync(path.join(repo,f),'utf8')))bad.push(f+' on the site differs from the repository');
  });
  return bad;
}
function data(dir,now){
  now=now||Date.now();const bad=[],read=f=>{try{return JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))}catch(e){return null}};
  const meta=read('backups/meta.json');
  if(!meta)bad.push('there is no backup');
  else{
    if(now-Date.parse(meta.at)>2*DAY)bad.push('the last backup is older than 2 days ('+meta.at.slice(0,10)+')');
    if(!meta.sessions)bad.push('the backup holds no sessions');
    const saved=read('backups/sessions.json');
    if(!saved||saved.length!==meta.sessions)bad.push('the backup file is damaged');
  }
  const rep=read('latest/report.json');
  if(!rep)bad.push('there is no weekly report');
  else if(now-Date.parse(rep.today+'T00:00:00Z')>9*DAY)bad.push('the weekly report is older than 9 days ('+rep.today+')');
  return bad;
}
module.exports={site,data,FILES};
if(require.main===module){
  const[cmd,a,b]=process.argv.slice(2);
  const bad=cmd==='site'?site(a,b||'.'):cmd==='data'?data(a||'.'):['usage: node health.js site URL REPO | data FOLDER'];
  if(bad.length){bad.forEach(x=>console.error('UNHEALTHY: '+x));process.exit(1)}
  console.log('healthy: '+cmd);
}
