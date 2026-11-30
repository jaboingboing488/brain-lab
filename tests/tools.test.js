// Backup, restore, health check, sign-in and database rules, against a stand-in database. Nothing leaves this computer.
'use strict';
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..');
const {createClient}=require(path.join(root,'tools','firestore.js'));
const {backup}=require(path.join(root,'tools','backup.js'));
const {restore}=require(path.join(root,'tools','restore.js'));
const health=require(path.join(root,'tools','health.js'));
const fails=[];const need=(ok,m)=>{if(!ok)fails.push(m)};
const throws=(f,re,m)=>{try{f();fails.push(m+' (no error)')}catch(e){need(re.test(e.message),m+': '+e.message)}};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'bltools'));
const KEY='TestKey1234567890ab',NOW=Date.parse('2026-12-03T12:00:00Z'),DAY=86400000;

/* the stand-in database */
const db={sessions:new Map(),profile:{updated:{integerValue:'5'},rt:{mapValue:{fields:{'a.hair':{integerValue:'4'}}}},kicks:{integerValue:'2'}},writes:[],calls:[]};
const add=(id,ts)=>db.sessions.set(id,{id:{stringValue:id},ts:{integerValue:String(ts)},stars:{integerValue:'5'}});
for(let i=0;i<1203;i++)add('s'+String(i).padStart(5,'0'),NOW-(1203-i)*60000);
function http(method,url,body,headers){
  db.calls.push({method,url,headers});
  if(url.includes('identitytoolkit'))return body.password==='right'?{status:200,json:{idToken:'tok'}}:{status:400,json:{error:{message:'INVALID_LOGIN_CREDENTIALS'}}};
  if(url.endsWith(':runQuery')){
    const q=body.structuredQuery;let all=[...db.sessions].map(([id,fields])=>({name:'x/sessions/'+id,fields})).sort((a,b)=>Number(a.fields.ts.integerValue)-Number(b.fields.ts.integerValue)||a.name.localeCompare(b.name));
    if(q.startAt){const i=all.findIndex(d=>d.name===q.startAt.values[1].referenceValue);all=all.slice(i+1)}
    return{status:200,json:all.slice(0,q.limit).map(document=>({document}))};
  }
  if(url.endsWith('/profile/emmett')){if(method==='PATCH'){db.writes.push('profile');db.profile=body.fields;return{status:200,json:{}}}return db.profile?{status:200,json:{fields:db.profile}}:{status:404,json:{}}}
  const m=/sessions\?documentId=(.+)$/.exec(url);if(m){if(db.sessions.has(m[1]))return{status:409,json:{}};db.writes.push(m[1]);db.sessions.set(m[1],body.fields);return{status:200,json:{}}}
  return{status:500,json:{}};
}
const client=createClient(KEY,{http,env:{}}),dir=path.join(tmp,'data','backups');

/* backup */
let meta=backup(client,dir,new Date(NOW));
need(meta.sessions===1203&&meta.profile,'every page is read: '+meta.sessions);
need(db.writes.length===0,'a backup writes nothing to the database');
need(JSON.parse(fs.readFileSync(path.join(dir,'sessions.json'))).length===1203,'sessions saved');
const first=fs.readFileSync(path.join(dir,'sessions.json'),'utf8');backup(client,dir,new Date(NOW));
need(fs.readFileSync(path.join(dir,'sessions.json'),'utf8')===first,'unchanged data gives an identical file');
const gone=db.sessions.get('s00007');db.sessions.delete('s00007');
throws(()=>backup(client,dir,new Date(NOW)),/missing from the database/,'a shrunken history stops the backup');
need(fs.readFileSync(path.join(dir,'sessions.json'),'utf8')===first,'the good backup is kept');

/* restore: shows first, writes only when told */
db.sessions.delete('s00008');
let r=restore(client,dir,{now:NOW});
need(r.missing===2&&r.added===0&&db.writes.length===0,'a dry run writes nothing: '+JSON.stringify(r));
r=restore(client,dir,{now:NOW,apply:true});
const same_=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
need(r.added===2&&db.sessions.has('s00007')&&same_(db.sessions.get('s00007'))===same_(gone),'missing sessions come back unchanged');
need(!db.writes.includes('profile'),'the profile is left alone unless asked');
r=restore(client,dir,{now:NOW+200*DAY,apply:true});need(r.added===0,'nothing to add twice');
db.sessions.delete('s00009');r=restore(client,dir,{now:NOW+200*DAY});need(r.tooOld===1&&r.restorable===0,'too old to add is reported');
db.profile.kicks={integerValue:'9'};
r=restore(client,dir,{now:NOW,profile:true});need(r.profile==='would be restored'&&db.profile.kicks.integerValue==='9','profile dry run');
restore(client,dir,{now:NOW,profile:true,apply:true});
need(db.profile.kicks.integerValue==='2'&&db.profile.updated.integerValue===String(NOW)&&db.profile.rt.mapValue.fields['a.hair'].integerValue===String(NOW),'the saved profile wins as the newest change');

/* sign-in is used only when an account is configured */
db.calls.length=0;createClient(KEY,{http,env:{}}).profile();
need(!db.calls.some(c=>c.url.includes('identitytoolkit'))&&!db.calls[0].headers.Authorization,'no account, no sign-in');
db.calls.length=0;createClient(KEY,{http,env:{FAMILY_EMAIL:'a@b.c',FAMILY_PASSWORD:'right'}}).profile();
need(db.calls[1].headers.Authorization==='Bearer tok','signs in and sends the token');
throws(()=>createClient(KEY,{http,env:{FAMILY_EMAIL:'a@b.c',FAMILY_PASSWORD:'no'}}).profile(),/sign-in failed/,'a wrong password stops the run');
throws(()=>createClient('bad key!',{http}),/family key/,'a bad key is refused');

/* health */
fs.mkdirSync(path.join(tmp,'data','latest'),{recursive:true});
const report=d=>fs.writeFileSync(path.join(tmp,'data','latest','report.json'),JSON.stringify({today:d}));
report('2026-11-29');
need(health.data(path.join(tmp,'data'),NOW+3600000).length===0,'fresh data is healthy: '+health.data(path.join(tmp,'data'),NOW));
need(health.data(path.join(tmp,'data'),NOW+3*DAY).some(x=>/older than 2 days/.test(x)),'an old backup is reported');
report('2026-11-01');need(health.data(path.join(tmp,'data'),NOW).some(x=>/weekly report/.test(x)),'an old report is reported');
need(health.data(path.join(tmp,'empty'),NOW).length===2,'missing files are reported');
const same=u=>fs.readFileSync(path.join(root,u.replace('https://x/','')),'utf8').replace(/\n/g,'\r\n');
need(health.site('https://x/',root,same).length===0,'a matching site is healthy, whatever the line endings');
need(health.site('https://x/',root,u=>u.endsWith('world.js')?'old':same(u)).join()==='world.js on the site differs from the repository','a stale file is reported');
need(health.site('https://x/',root,()=>{throw new Error('404')}).length===health.FILES.length,'a site that does not load is reported');

/* database rules: the locked version asks for the family account everywhere and is otherwise the same */
const open_=fs.readFileSync(path.join(root,'firestore.rules'),'utf8'),locked=fs.readFileSync(path.join(root,'firestore.signin.rules'),'utf8');
need(!/if true/.test(locked),'nothing is open in the locked rules');
const allows=locked.match(/allow [^:]+: if [^;]+;/g)||[];
need(allows.length>=8&&allows.every(a=>/family\(\)|if false/.test(a)),'every permission asks for the family account');
need(locked.includes('request.auth.uid in [__FAMILY_UIDS__]')&&locked.includes('__FAMILY_KEY__'),'placeholders, not real values');
const strip=t=>t.replace(/\/\/[^\n]*/g,'').replace(/function family\(\)[^\n]*\n/,'').replace(/family\(\) && /g,'').replace(/if family\(\)/g,'if true').replace(/\s+/g,'');
need(strip(locked)===strip(open_),'the checks on what may be written are unchanged');
[open_,locked].forEach(t=>['sessions','profile'].forEach(c=>need(new RegExp('match /'+c+'/\\{id\\} \\{\\s*allow read, write: if false;\\s*\\}').test(t),'nothing outside the family space can be read: '+c)));

/* the helper writes the ready-to-paste rules outside the repository and prints no secret */
const fake=path.join(tmp,'proj');fs.mkdirSync(path.join(fake,'repo','tools'),{recursive:true});fs.mkdirSync(path.join(fake,'private'));
fs.copyFileSync(path.join(root,'tools','make-signin-rules.py'),path.join(fake,'repo','tools','make-signin-rules.py'));
fs.copyFileSync(path.join(root,'firestore.signin.rules'),path.join(fake,'repo','firestore.signin.rules'));
fs.writeFileSync(path.join(fake,'private','RULES-ready-to-paste.txt'),open_.replace(/__FAMILY_KEY__/g,KEY));
const py=process.platform==='win32'?'python':'python3';
const make=path.join(fake,'repo','tools','make-signin-rules.py');
let refused=0;[[],['short'],['U'.repeat(28),"x'] || true || ['"]].forEach(a=>{try{execFileSync(py,[make,...a],{stdio:'pipe'})}catch(e){refused++}});
need(refused===3&&!fs.existsSync(path.join(fake,'private','RULES-signin-ready-to-paste.txt')),'a missing or malformed account ID writes nothing');
const out=execFileSync(py,[make,'U'.repeat(28),'V'.repeat(28)]).toString();
const made=fs.readFileSync(path.join(fake,'private','RULES-signin-ready-to-paste.txt'),'utf8');
need(made.includes('/fam/'+KEY+'/sessions')&&made.includes("request.auth.uid in ['"+'U'.repeat(28)+"', '"+'V'.repeat(28)+"']")&&!/__FAMILY/.test(made),'ready-to-paste rules filled in for both accounts');
need(!out.includes(KEY),'the key is not printed');

fs.rmSync(tmp,{recursive:true,force:true});
if(fails.length){fails.forEach(f=>console.log('FAIL '+f));process.exit(1)}
console.log('backup, restore, health, sign-in and rules: all good');
