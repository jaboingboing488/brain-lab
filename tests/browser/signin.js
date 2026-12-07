/* When the database asks for sign-in, the app says so, keeps practice safe, and the parent can sign in. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
S.home='iPad';store.set('bl.home','iPad');
await wait(3200);IDB.all=async()=>[];IDB.put=async()=>{};IDB.getMeta=async()=>0;IDB.setMeta=async()=>{};
const denied=()=>Object.assign(new Error('denied'),{code:'permission-denied'});let calls=[],right=false;
loadFirestore=async()=>({canSignIn:true,user:()=>'',signOut:async()=>{},
  signIn:async(e,p)=>{calls.push([e,p]);if(!right)throw Object.assign(new Error('no'),{code:'auth/invalid-credential'})},
  fetchPage:async()=>{throw denied()},since:(ts,ok,err)=>setTimeout(()=>err(denied()),0),save:async()=>{throw denied()},
  profile:(ok,err)=>setTimeout(()=>err(denied()),0),saveProfile:async()=>{throw denied()},oldSessions:async()=>{throw denied()},oldProfile:async()=>{throw denied()}});
await initDb();await wait(200);
need(S.sync==='signin','asks for sign-in: '+S.sync);need(syncPill().includes('Sign in needed'),'the pill says so');
saveSession({ts:nowMs(),mode:'smart',home:'iPad',total:1,correct:1,secs:5,stars:6,items:[{t:'mean',ok:1,h:0}]});await wait(100);
const id=S.sessions[0].id;need(pending.has(id)&&S.sync==='signin','practice is kept to send later');
S.view='parent';S.unlocked=false;render();
need(!document.getElementById('pin')&&!/PIN/.test(document.getElementById('app').textContent),'there is no PIN anywhere');
need(!!document.getElementById('signEmail')&&!!document.getElementById('signPass'),'the Parent area opens with email and password');
need(!document.getElementById('famcard')&&!document.getElementById('examLen'),'nothing else shows before signing in');
need(document.getElementById('signPass').type==='password','the password is hidden');
document.getElementById('signEmail').value=' family@example.com ';document.getElementById('signPass').value='wrong';act('famsign');await wait(100);
need(calls.length===1&&calls[0][0]==='family@example.com','sends what was typed');need(!S.unlocked,'a wrong password keeps the Parent area shut');
need(document.getElementById('app').textContent.includes('That email or password is not right.'),'a plain error message');
need(!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('wrong')),'the password is never stored by the page');
const csp=document.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
need(csp.includes('identitytoolkit.googleapis.com')&&csp.includes('securetoken.googleapis.com'),'the page may reach the sign-in service');
/* sign-in lives in the Parent area only */
let who='';db={canSignIn:true,user:()=>who,signIn:async(e,p)=>{calls.push([e,p]);throw Object.assign(new Error('x'),{code:'auth/app-not-authorized'})}};
const box=()=>document.getElementById('signPass'),mail=()=>document.getElementById('signEmail');
S.signMsg='';S.unlocked=false;
for(const v of ['home','math','room','more']){S.view=v;render();need(!box()&&!mail(),'no sign-in box outside the Parent area: '+v)}
S.view='parent';S.unlocked=false;render();
need(document.querySelectorAll('#signPass').length===1,'one sign-in box');
mail().value='second@example.com';box().value='typed-secret';box().focus();render();
need(mail().value==='second@example.com'&&box().value==='typed-secret'&&document.activeElement===box(),'a redraw keeps what is being typed');
box().dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await wait(100);
need(calls.length===2&&calls[1][0]==='second@example.com','Enter signs in');
need(document.getElementById('app').textContent.includes('(auth/app-not-authorized)'),'an unknown problem shows its code');
need(!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('typed-secret')),'the password is never stored');
who='second@example.com';noteSignIn();S.tab='settings';S.unlocked=false;S.sync='live';render();need(!box()&&document.getElementById('app').textContent.includes('Signed in as'),'once signed in the form is replaced');
/* without sign-in available, nothing about syncing changes */
db={canSignIn:false,user:()=>''};S.sync='live';
S.view='parent';S.unlocked=false;render();need(!document.getElementById('signEmail'),'no form when sign-in is unavailable');
need(document.getElementById('app').textContent.includes('needs an internet connection'),'it says why');
/* a right password opens the Parent area, and the account learns the family key */
let tag='',reloads=0;const saved=[],key=FAM;reloadPage=()=>{reloads++};
const account=o=>Object.assign({canSignIn:true,user:()=>who,signIn:async()=>{who='family@example.com'},signOut:async()=>{who=''},familyKey:()=>famFrom(tag),saveFamily:async k=>{saved.push(k);tag=famTag(k)}},o);
const type=()=>{mail().value='family@example.com';box().value='right-secret';act('famsign')};
who='';db=account();S.sync='live';S.signMsg='';S.signReady=true;S.unlocked=false;S.view='parent';render();
type();await wait(150);
need(S.unlocked&&!!document.getElementById('examLen'),'the right password opens the Parent area');
need(saved.join()===key&&reloads===0,'the account is given the family key once: '+saved.length);
need(document.getElementById('signshare').textContent.includes('can now connect'),'Settings says new devices can sign in');
shareFamily();await wait(50);need(saved.length===1,'it is not written again');
act('nav','home');act('nav','parent');need(S.unlocked&&!box(),'a signed-in device opens the Parent area without a password');
need(!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('right-secret')),'a right password is never stored either');
/* nothing is written to the account until the database has accepted this device's key */
tag='';saved.length=0;S.sync='local';shareFamily();await wait(50);need(!saved.length,'no key is saved without a working sync');
/* a locked database: sign in, reload, and come back to the Parent area */
S.sync='signin';S.view='parent';S.unlocked=false;render();type();await wait(150);
need(reloads===1&&sessionStorage.getItem('bl.openParent')==='1','after a locked sync it reloads into the Parent area');
sessionStorage.removeItem('bl.openParent');
/* it still opens with no connection */
rememberParent(true);db=null;SIGNER=null;S.sync='local';act('nav','home');act('nav','parent');need(S.unlocked&&!box(),'a signed-in device opens it offline too');
/* Sign out shuts it */
who='family@example.com';db=account();S.sync='live';act('famout');await wait(80);act('nav','home');act('nav','parent');
need(who===''&&!S.unlocked&&!!box(),'after Sign out it asks again');
/* if the sign-in service says this device is signed out, the memory is dropped */
rememberParent(true);S.unlocked=true;noteSignIn();need(!parentRemembered()&&!S.unlocked,'a signed-out device is not remembered');
/* a database that refuses this device asks for sign-in even when remembered */
rememberParent(true);S.sync='signin';act('nav','home');act('nav','parent');need(!S.unlocked&&!!box(),'a refused device asks again');
rememberParent(false);S.sync='live';
/* a signed-out device with no family link: the form is there, and the account brings the key */
need(famFrom(famTag(key))===key&&famFrom('https://example.com/photo.png')===''&&famFrom(null)==='','the key is read only from the family tag');
