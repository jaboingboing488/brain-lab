// The app must open with no connection straight after installing or updating.
// Runs the real sw.js in Node with a stand-in browser cache and network.
const fs=require('fs'),vm=require('vm'),path=require('path');
const repo=path.join(__dirname,'..'),code=fs.readFileSync(path.join(repo,'sw.js'),'utf8'),html=fs.readFileSync(path.join(repo,'index.html'),'utf8');
const ORIGIN='https://site.test/app/',abs=u=>new URL(typeof u==='string'?u:u.url,ORIGIN).href;
const wanted=[...html.matchAll(/(?:src="|import\(')\.?\/?([\w.\/-]+\.js\?v=[\w-]+)/g)].map(m=>m[1]);
async function scenario(name,previous){
  let online=true;const stores=new Map(),res=u=>({url:u,clone(){return res(u)}});
  const net=async r=>{if(!online)throw new Error('offline');const u=abs(r),p=new URL(u).pathname.replace('/app/','');if(p&&!fs.existsSync(path.join(repo,p)))throw new Error('no such file '+p);return res(u)};
  const api=n=>{if(!stores.has(n))stores.set(n,new Map());const m=stores.get(n);return{addAll:async l=>{for(const u of l)m.set(abs(u),await net(u))},put:async(k,v)=>m.set(abs(k),v),match:async k=>m.get(abs(k))}};
  const caches={open:async n=>api(n),keys:async()=>[...stores.keys()],delete:async n=>stores.delete(n),match:async k=>{for(const m of stores.values()){const v=m.get(abs(k));if(v)return v}}};
  const on={},self={addEventListener:(t,f)=>on[t]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
  vm.runInNewContext(code,{self,caches,fetch:net,location:new URL(ORIGIN),URL,Promise});
  const wait=async t=>{let p;on[t]({waitUntil:x=>p=x});await p};
  /* during an update the previous worker stores the new page's files in its own cache, which the new one then removes */
  if(previous){const c=await caches.open('brainlab-previous');for(const u of wanted)await c.put(u,res(u))}
  await wait('install');await wait('activate');online=false;
  const get=async(u,mode)=>{let p;on.fetch({request:{url:abs(u),method:'GET',mode:mode||'no-cors'},respondWith:x=>p=x});try{return!!(await p)}catch(e){return false}};
  const missing=[];
  if(!await get('index.html','navigate'))missing.push('page');
  for(const u of wanted.concat(['vendor/three/three.module.min.js','manifest.webmanifest']))if(!await get(u))missing.push(u);
  console.log(name+': '+(missing.length?'MISSING offline: '+missing.join(', '):'everything opens offline'));
  return missing.length;
}
(async()=>{
  if(wanted.length<4){console.log('expected at least 4 versioned scripts, found '+wanted.length);process.exit(1)}
  const bad=await scenario('first install',false)+await scenario('after an update',true);
  process.exit(bad?1:0);
})().catch(e=>{console.log(e.message);process.exit(1)});
