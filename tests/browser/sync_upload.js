/* Practice finished without a connection must reach the database later. The cloud here is a stand-in. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
S.home='iPad';store.set('bl.home','iPad');
/* let the page's own start-up finish, then give each visit a simple stand-in for the on-device store */
await wait(3200);
const disk=new Map(),meta=new Map();IDB.all=async()=>[...disk.values()];IDB.put=async l=>l.forEach(x=>disk.set(x.id,x));IDB.getMeta=async k=>meta.get(k);IDB.setMeta=async(k,v)=>meta.set(k,v);
const doc=(s,waiting)=>({id:s.id,metadata:{hasPendingWrites:!!waiting},data:()=>{const o=Object.assign({},s);delete o.id;return o}});
/* a visit: what the database holds, and whether there is a connection */
let sent=[],server=new Map();
async function visit(online){
  let listener=null;const queued=[];
  loadFirestore=async()=>({
    fetchPage:online?async()=>[...server.values()].map(s=>doc(s)):async()=>{throw Object.assign(new Error('offline'),{code:'unavailable'})},
    since:(ts,ok)=>{listener=ok;ok({docs:[...server.values()].map(s=>doc(s))})},
    save:s=>{sent.push(s.id);if(online){server.set(s.id,Object.assign({},s));return Promise.resolve()}
      /* with no network, the real library shows the write to listeners at once and the promise never settles */
      queued.push(s);setTimeout(()=>listener&&listener({docs:queued.map(x=>doc(x,true))}),0);return new Promise(()=>{})},
    profile:()=>{},saveProfile:async()=>{},oldSessions:async()=>({docs:[]}),oldProfile:async()=>({exists:()=>false})});
  /* a reload forgets everything held in memory */
  if(typeof confirmed!=="undefined"){confirmed.clear();inflight.clear()}pending.clear();store.get('bl.pending',[]).forEach(i=>pending.add(i));sessCache=new Map();dbSessions=null;S.sessions=store.get('bl.sessions',[]);
  await initDb();await wait(250);
}
const one=stars=>({ts:nowMs(),mode:'smart',home:'iPad',total:1,correct:1,secs:5,stars,items:[{t:'mean',ok:1,h:0}]});
await visit(false);
saveSession(one(6));await wait(250);const id=S.sessions[0].id;
need(pending.has(id),'still queued while only this device has it');
need((store.get('bl.pending',[])).includes(id),'the queue survives closing the app');
sent=[];await visit(true);
need(sent.includes(id)&&server.has(id),'sent on the next visit');
need(!pending.has(id),'leaves the queue once the database has it');
sent=[];await visit(true);need(sent.length===0,'nothing is sent twice');
/* something only this device holds, from before this fix: found by the daily full read */
const old=(i,days,home)=>Object.assign(one(5),{id:'old'+i,ts:nowMs()-days*86400000,home});
store.set('bl.sessions',[old(1,10,'iPad'),old(2,200,'iPad'),old(3,3,'TEST'),...store.get('bl.sessions',[])]);
window.__NOW=nowMs()+86400000;sent=[];await visit(true);
need(sent.includes('old1'),'a stranded session is sent');
need(!sent.includes('old2'),'older than the database accepts: not sent');
need(!sent.includes('old3'),'a TEST session is never sent');
R.sent=sent;
