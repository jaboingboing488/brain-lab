const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
S.home='iPad';store.set('bl.home','iPad');S.arrange=true;S.view='room';render();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<60&&!(R3.inst&&R3.inst.things().me);i++)await wait(100);
if(!R3.inst){R.fail.push('3D did not start: '+(window.__r3err||R3.err||R3.fail));return}
need(!R3.err,'3D error: '+R3.err);need(Object.keys(R3.inst.things()).length===Object.keys(layout()).length,'every thing is in the 3D room');
const ev=(t,p)=>{const cv=R3.inst.canvas;cv.setPointerCapture=()=>{};cv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,button:0,pointerId:1,isPrimary:true,clientX:p.x,clientY:p.y}))};
const drag=(key,to)=>{const f=R3.inst.screen(key);ev('pointerdown',f);ev('pointermove',{x:(f.x+to.x)/2,y:(f.y+to.y)/2});ev('pointermove',to);ev('pointerup',to)};
drag('me',R3.inst.point(-.25,.72,-.6));let L=layout();R.bed=L.me;need(L.me.on==='f:bed','3D: onto the bed '+JSON.stringify(L.me));
await wait(200);
drag('me',R3.inst.point(1.0,0,1.2));L=layout();R.floor=L.me;need(L.me.on===''&&L.me.y===0,'3D: back to the floor '+JSON.stringify(L.me));
await wait(200);
if(layout().tree){drag('tree',R3.inst.point(-1.7,0,1.3));await wait(200)}/* the full tree can hide the lamp, so move it aside first */
drag('lamp:basic',R3.inst.point(1.45,.7,-1.93));L=layout();R.lamp=L['lamp:basic'];need(L['lamp:basic'].on==='f:dresser','3D: lamp onto the dresser '+JSON.stringify(L['lamp:basic']));
