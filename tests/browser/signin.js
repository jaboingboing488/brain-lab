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
S.view='parent';S.settings.pin='1234';S.unlocked=false;render();need(!document.getElementById('signEmail'),'the sign-in boxes are behind the parent PIN');
S.unlocked=true;S.tab='settings';render();
need(!!document.getElementById('signEmail')&&!!document.getElementById('signPass'),'sign-in form in Parent area > Settings');
need(document.getElementById('signPass').type==='password','the password is hidden');
document.getElementById('signEmail').value=' family@example.com ';document.getElementById('signPass').value='wrong';act('famsign');await wait(100);
need(calls.length===1&&calls[0][0]==='family@example.com','sends what was typed');
need(document.getElementById('app').textContent.includes('That email or password is not right.'),'a plain error message');
need(!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('wrong')),'the password is never stored by the page');
const csp=document.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
need(csp.includes('identitytoolkit.googleapis.com')&&csp.includes('securetoken.googleapis.com'),'the page may reach the sign-in service');
/* a device that is not signed in asks on the home screen: no PIN, no menus */
let who='';db={canSignIn:true,user:()=>who,signIn:async(e,p)=>{calls.push([e,p]);throw Object.assign(new Error('x'),{code:'auth/app-not-authorized'})}};
S.signMsg='';S.unlocked=false;S.view='home';render();
const box=()=>document.getElementById('signPass'),mail=()=>document.getElementById('signEmail');
need(!!box()&&!!mail(),'the sign-in box is on the home screen');need(document.getElementById('app').textContent.includes('Grown-ups: sign in once'),'it says who it is for');
need(document.querySelectorAll('#signPass').length===1,'only one sign-in box');
mail().value='second@example.com';box().value='typed-secret';box().focus();render();
need(mail().value==='second@example.com'&&box().value==='typed-secret'&&document.activeElement===box(),'a redraw keeps what is being typed');
box().dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await wait(100);
need(calls.length===2&&calls[1][0]==='second@example.com','Enter signs in');
need(document.getElementById('app').textContent.includes('(auth/app-not-authorized)'),'an unknown problem shows its code');
need(!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('typed-secret')),'the password is never stored by the home screen');
who='second@example.com';render();need(!box(),'the box goes away once signed in');
/* without sign-in available, nothing about syncing changes */
db={canSignIn:false,user:()=>''};S.sync='live';S.view='home';render();need(!document.getElementById('signEmail'),'no home box when sign-in is unavailable');
S.view='parent';S.unlocked=true;render();need(!document.getElementById('signEmail'),'no form when sign-in is unavailable');
