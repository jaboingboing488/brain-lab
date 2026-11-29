/* The whole history loads however long it is, and late uploads from another home are picked up the next day. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
S.home='iPad';store.set('bl.home','iPad');
/* let the page's own start-up finish, then give each visit a simple stand-in for the on-device store */
await wait(3200);
const disk=new Map(),meta=new Map();IDB.all=async()=>[...disk.values()];IDB.put=async l=>l.forEach(x=>disk.set(x.id,x));IDB.getMeta=async k=>meta.get(k);IDB.setMeta=async(k,v)=>meta.set(k,v);
const N=3700,all=Array.from({length:N},(_,i)=>({id:'h'+String(i).padStart(5,'0'),ts:nowMs()-i*3600000,mode:'smart',home:'iPad',total:1,correct:1,secs:5,stars:1,items:[{t:'mean',ok:1,h:0}]}));
const doc=s=>({id:s.id,metadata:{},data:()=>{const o=Object.assign({},s);delete o.id;return o}});
let server=all.slice(),pages=0,sizes=[];
async function visit(){
  loadFirestore=async()=>({
    fetchPage:async(after,size)=>{pages++;sizes.push(size);const from=after?server.findIndex(s=>s.id===after.id)+1:0;return server.slice(from,from+size).map(doc)},
    since:(ts,ok)=>ok({docs:server.filter(s=>s.ts>=ts).map(doc)}),save:async()=>{},profile:()=>{},saveProfile:async()=>{},oldSessions:async()=>({docs:[]}),oldProfile:async()=>({exists:()=>false})});
  if(typeof confirmed!=="undefined"){confirmed.clear();inflight.clear()}await initDb();await wait(300);
}
await visit();
need(S.sessions.length===N,'all '+N+' sessions load: '+S.sessions.length);
need(pages===Math.ceil((N+1)/500)&&sizes.every(x=>x===500),'read in pages: '+pages);
need(totalStars()===starsFrom(all)+0,'stars count the whole history');
pages=0;await visit();need(pages===0,'the same day reads only the recent week');
/* another home uploads a 20-day-old session late */
server.splice(481,0,{id:'late1',ts:nowMs()-20*86400000,mode:'spell',home:'iPad',total:1,correct:1,secs:5,stars:9,items:[{t:'sp',g:'test',w:'knee',ok:1,h:0}]});
window.__NOW=nowMs()+86400000;pages=0;await visit();
need(pages>0&&S.sessions.some(s=>s.id==='late1'),'a late upload arrives with the next day full read');
R.count=S.sessions.length;
