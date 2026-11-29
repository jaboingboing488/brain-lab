/* A prize won by mastery stays won after a later wrong answer, and after the word list is removed. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
S.home='iPad';store.set('bl.home','iPad');
let n=0;const mk=(d,mode,items)=>({id:'k'+(++n),ts:Date.parse(d+'T15:00:00-05:00')+n,mode,total:items.length,correct:items.filter(i=>i.ok).length,stars:20,home:'iPad',items});
const capital=(ab,ok)=>({t:'geo',g:'gtest',w:ab,ok,h:0}),word=(w,ok)=>({t:'sp',g:'test',w,ok,h:0}),spanish=(w,ok)=>({t:'es',g:'test',w,ok,h:0});
const words=Array.from({length:60},(_,i)=>'word'+String.fromCharCode(97+i%26)+String.fromCharCode(97+Math.floor(i/26))),es=ES_ALL.slice(0,60).map(x=>x.id);
const good=[mk('2026-11-01','geo',STATES.slice(0,20).map(s=>capital(s.ab,1))),mk('2026-11-01','geo',STATES.slice(20,30).map(s=>capital(s.ab,1))),
  mk('2026-11-01','spell',words.slice(0,20).map(w=>word(w,1))),mk('2026-11-01','spell',words.slice(20,40).map(w=>word(w,1))),mk('2026-11-01','spell',words.slice(40).map(w=>word(w,1))),
  mk('2026-11-01','es',es.slice(0,20).map(w=>spanish(w,1))),mk('2026-11-01','es',es.slice(20,40).map(w=>spanish(w,1))),mk('2026-11-01','es',es.slice(40).map(w=>spanish(w,1)))];
S.sessions=good.slice();
const gated=[];Object.entries(ROOMSLOTS).forEach(([k,[l,opts]])=>opts.forEach(o=>{if(o.need&&['caps','words','esw'].includes(o.need[0]))gated.push(['room',k,o])}));
ITEMS.forEach(x=>{if(x.need&&['caps','words','esw'].includes(x.need[0]))gated.push(['closet',x.id,x])});
const open=()=>gated.filter(([,,o])=>needMet(o)).map(g=>g[1]+':'+g[2].id);
const before=open();need(before.length>0,'some mastery prizes are won: '+before.length+' of '+gated.length);
S.sessions=[mk('2026-11-05','geo',[capital(STATES[0].ab,0),capital(STATES[24].ab,0)]),mk('2026-11-05','spell',[word(words[0],0)]),mk('2026-11-05','es',[spanish(es[0],0)]),...good];
const after=open();need(before.every(k=>after.includes(k)),'nothing locks again: lost '+before.filter(k=>!after.includes(k)).join(', '));
need(NEEDVAL.caps()===30&&NEEDVAL.words()===60&&NEEDVAL.esw()===60,'mastery counts keep everything ever proven: '+[NEEDVAL.caps(),NEEDVAL.words(),NEEDVAL.esw()]);
need(geoMastered().length<30,'the study screens still show what needs practice');
const room=gated.find(([t,k,o])=>t==='room'&&SLOTS[k]&&needMet(o));
if(room)need(ownedKeys().has(room[1]+':'+room[2].id),'the prize is still in the drawer');
/* answers with a hint outside a test never count */
S.sessions=[mk('2026-11-06','geo',[{t:'geo',g:'pcap',w:'FL',ok:1,h:0}])];need(NEEDVAL.caps()===0,'only an official test proves mastery');
R.won=before.length;
