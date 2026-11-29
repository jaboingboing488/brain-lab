// Put things back from a backup. It only SHOWS what it would do unless --apply is given.
//   node restore.js FAMILY_KEY BACKUP_FOLDER                     what is missing or different
//   node restore.js FAMILY_KEY BACKUP_FOLDER --apply             add the missing sessions
//   node restore.js FAMILY_KEY BACKUP_FOLDER --profile --apply   also put the saved profile back
// It never deletes or changes a session. Restoring the profile replaces the look, rooms and lists with the saved
// ones, and stamps them as the newest change so open devices take them.
'use strict';
const fs=require('fs'),path=require('path');
const {createClient}=require('./firestore.js');
const TOO_OLD=89*86400000;                      // the database accepts nothing older than 90 days
const num=v=>v&&Number(v.integerValue!==undefined?v.integerValue:v.doubleValue);

function restore(client,dir,opt){
  const now=opt.now||Date.now(),saved=JSON.parse(fs.readFileSync(path.join(dir,'sessions.json'),'utf8'));
  const have=new Set(client.sessions().map(s=>s.id)),missing=saved.filter(s=>!have.has(s.id));
  const can=missing.filter(s=>now-num(s.fields.ts)<TOO_OLD),old=missing.length-can.length;
  const out={missing:missing.length,restorable:can.length,tooOld:old,added:0,profile:'unchanged'};
  if(opt.apply)can.forEach(s=>{if(client.createSession(s))out.added++});
  if(opt.profile){
    const p=JSON.parse(fs.readFileSync(path.join(dir,'profile.json'),'utf8'));
    const stamp={integerValue:String(now)},rt=((p.rt||{}).mapValue||{}).fields||{};
    p.updated=stamp;
    if(p.rt)p.rt={mapValue:{fields:Object.keys(rt).reduce((o,k)=>(o[k]=stamp,o),{})}};
    if(opt.apply){client.saveProfile(p);out.profile='restored'}else out.profile='would be restored';
  }
  return out;
}
module.exports={restore};
if(require.main===module){
  const args=process.argv.slice(2),[key,dir]=args.filter(a=>!a.startsWith('--')),apply=args.includes('--apply');
  try{
    if(!dir)throw new Error('usage: node restore.js FAMILY_KEY BACKUP_FOLDER [--profile] [--apply]');
    const r=restore(createClient(key),dir,{apply,profile:args.includes('--profile')});
    console.log(`${apply?'DONE':'DRY RUN (nothing written)'}: ${r.missing} session(s) missing, ${r.restorable} can be added, ${r.tooOld} too old to add, ${r.added} added. Profile: ${r.profile}.`);
  }catch(e){console.error('RESTORE FAILED: '+e.message);process.exit(1)}
}
