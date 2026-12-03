/* A phone with no family link: email and password are all it needs. Cloud off; the account is a stand-in. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
S.home='iPad';store.set('bl.home','iPad');
await wait(300);
need(!FAM,'this run starts with no family link');
let who='',tag='',reloads=0,outs=0;reloadPage=()=>{reloads++};
SIGNER={canSignIn:true,user:()=>who,signIn:async(e,p)=>{if(p!=='right-secret')throw Object.assign(new Error('no'),{code:'auth/invalid-credential'});who=e},
  signOut:async()=>{who='';outs++},familyKey:()=>famFrom(tag),saveFamily:async()=>{throw new Error('a new device must not write the account')}};
S.signReady=true;act('nav','parent');
const box=()=>document.getElementById('signPass'),mail=()=>document.getElementById('signEmail'),text=()=>document.getElementById('app').textContent;
need(!!mail()&&!!box(),'email and password are on the first Parent screen');
need(!document.getElementById('pin')&&!document.getElementById('linkIn'),'no PIN and no family link to paste');
const type=async p=>{mail().value='family@example.com';box().value=p;act('famsign');await wait(150)};
await type('wrong');need(text().includes('That email or password is not right.')&&!S.unlocked&&!store.get('bl.fam',null),'a wrong password does nothing');
await type('right-secret');
need(text().includes('not connected to the family yet')&&outs===1&&!S.unlocked&&!store.get('bl.fam',null)&&reloads===0,'an account without the family says what to do');
const key='K'.repeat(28);tag=famTag(key);
await type('right-secret');
need(store.get('bl.fam',null)===key,'signing in links the device');
need(reloads===1&&sessionStorage.getItem('bl.openParent')==='1','then it reloads straight into the Parent area');
sessionStorage.removeItem('bl.openParent');
need(!Object.keys(localStorage).some(k=>String(localStorage.getItem(k)).includes('right-secret')),'the password is never stored');
