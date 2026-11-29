/* Rebuilding the 3D room many times must not pile up graphics memory. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
S.home='iPad';store.set('bl.home','iPad');S.view='room';render();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<60&&!(R3.inst&&R3.inst.things().me);i++)await wait(100);
if(!R3.inst){R.fail.push('3D did not start: '+(window.__r3err||R3.err||R3.fail));return}
const move=k=>{savePut({me:{room:'home',x:-1+k*.05,y:0,z:1,on:''}});render()};
for(let k=0;k<3;k++){move(k);await wait(120)}const first=R3.inst.stats();
for(let k=3;k<15;k++){move(k);await wait(120)}const last=R3.inst.stats();
R.first=first;R.last=last;
need(last.textures<=first.textures+1,'textures stay level: '+first.textures+' then '+last.textures);
need(last.geometries<=first.geometries+2,'shapes stay level: '+first.geometries+' then '+last.geometries);
