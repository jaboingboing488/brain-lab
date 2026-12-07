/* Levels: Level 2 stays locked until enough is passed, never re-locks, and old mastered items return as refreshers. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
const day=86400000,now=nowMs();
S.home='iPad';store.set('bl.home','iPad');
/* 1. a fresh start: everything at Level 1 */
S.sessions=[];
need(!spOpen()&&!esOpen()&&!geoOpen()&&!fbOpen()&&!mathOpen(),'all Level 2 content is locked at the start');
need(!allWords().includes('telescope'),'locked spelling words are not in the mix');
need(!rulePool().some(r=>RULES2.includes(r)),'locked rules are not in the pool');
need(!activeTypes().includes('percent'),'locked math skills are not in the mix');
need(!esPool().some(w=>w.lv===2)&&(S.eslesson='all',!esPool().some(w=>w.lv===2)),'locked Spanish words are not in the mix');
for(const v of ['spell','es','geo','fb','math']){S.view=v;render();need(/Locked/.test(document.getElementById('app').textContent),v+': the Level 2 card says Locked')}
/* 2. pass 60% of the Grade 5 words on the exam and Level 2 opens, and stays open */
const ws=[...new Set(LESSONS.flatMap(l=>l.words))],n=Math.ceil(ws.length*.6);
S.sessions=[{id:'s1',ts:now-3*day,mode:'spell',total:n,correct:n,stars:10,items:ws.slice(0,n).map(w=>({t:'sp',g:'test',w,ok:1,h:0}))}];
need(spOpen(),'spelling Level 2 opens at 60%');
need(allWords().includes('telescope')&&spLists().some(l=>l.id==='g6roots'),'Grade 6 lessons join the lists');
S.sessions.push({id:'s2',ts:now-2*day,mode:'spell',total:n,correct:0,stars:0,items:ws.slice(0,n).map(w=>({t:'sp',g:'test',w,ok:0,h:0}))});
need(spOpen(),'a later miss never re-locks Level 2');
S.view='spell';render();need(/Grade 6 lessons/.test(document.getElementById('app').textContent),'the Grade 6 lessons show');
/* 3. every Grade 6 word has a sentence and every Level 2 Spanish word a pair */
need(GRADE6.every(l=>l.words.length===10&&l.words.every(w=>SENT[w]&&new RegExp('\\b'+w+'\\b','i').test(SENT[w]))),'Grade 6 words each have a sentence that contains the word');
need(new Set(GRADE6.flatMap(l=>l.words).concat(LESSONS.flatMap(l=>l.words))).size===LESSONS.flatMap(l=>l.words).length+GRADE6.flatMap(l=>l.words).length,'no word is in two lessons');
need(ES_LESSONS.filter(l=>l.lv===2).length===6&&ES_ALL.every(w=>w.es&&w.en&&w.lv),'Spanish Level 2 lessons exist');
/* 4. Spanish, geography, football and math open at their own marks */
const es1=ES_ALL.filter(w=>w.lv===1),m=Math.ceil(es1.length*.6);
S.sessions=[{id:'e',ts:now-day,mode:'es',total:m,correct:m,stars:5,items:es1.slice(0,m).map(w=>({t:'es',g:'test',w:w.id,ok:1,h:0}))}];
need(esOpen(),'Spanish Level 2 opens');S.eslesson='all';need(esPool().some(w=>w.lv===2),'Spanish Level 2 words join the mix');S.eslesson=ES_LESSONS[0].id;
const g=Math.ceil(STATES.length*.6);
S.sessions=[{id:'g',ts:now-day,mode:'geo',total:g,correct:g,stars:5,items:STATES.slice(0,g).map(x=>({t:'geo',g:'gtest',w:x.ab,k:x.r,ok:1,h:0}))}];
need(geoOpen(),'Geography Level 2 opens');
for(const game of ['abbr','rgn']){const qs=geoBuild(game,'all');
  need(qs.length===10&&qs.every(q=>q.kind==='mc'&&q.choices.includes(q.ans)&&new Set(q.choices).size===q.choices.length&&q.choices.length===4),game+': ten four-choice questions with the answer included');}
geoStart('abbr');const q0=geo.qs[0];geoSubmit(q0.ans);need(geo.st[0].ok,'a right abbreviation scores');
S.view='geo';render();need(/State Abbreviations/.test(document.getElementById('app').textContent),'the Level 2 geography games show');
const rk=Math.ceil(RULES.length*.6);
S.sessions=[{id:'f',ts:now-day,mode:'nfl',total:rk,correct:rk,stars:5,items:RULES.slice(0,rk).flatMap(r=>[{k:'r:'+r.id,c:'rules',ok:1,h:0},{k:'r:'+r.id,c:'rules',ok:1,h:0}])}];
need(fbOpen(),'Pro Rules open after 60% of the Rookie Rules');
need(RULES2.length===12&&RULES2.every(r=>r.opts.includes(r.a)&&new Set(r.opts).size===r.opts.length),'Pro Rules are well formed');
need(RULES2.every(r=>!RULES.some(x=>x.id===r.id)),'Pro Rules ids are new');
S.sessions=[{id:'m',ts:now-day,mode:'smart',total:99,correct:99,stars:5,items:G5.slice(0,9).flatMap(t=>[1,2,3,4,5].map(()=>({t,ok:1,h:0})))}];
need(mathOpen()&&activeTypes().includes('percent'),'Grade 6 math opens after 5 clean answers on 9 skills');
/* 5. the five Grade 6 skills make good questions */
for(const t of G6.types){for(let i=0;i<150;i++){const q=makeQ(t,'mc');
  if(q.choices.length!==4||new Set(q.choices).size!==4||!q.choices.includes(q.ans)||!q.steps.length||/NaN|undefined|Infinity/.test(q.text+q.ans+q.choices.join())){need(false,t+': a bad question '+JSON.stringify(q).slice(0,160));break}}}
/* 6. refreshers: a mastered word returns after 2 weeks, then 1 month, then 3 months; a miss puts it on the short schedule */
const mk=(ts,ok)=>({id:'r'+ts,ts,mode:'spell',total:1,correct:ok?1:0,stars:1,items:[{t:'sp',g:'test',w:'knee',ok:ok?1:0,h:0}]});
S.sessions=[mk(now-15*day,1),mk(now-16*day,1)];need(srsDueNow('spell').some(x=>x.key==='knee'),'two clean answers come back after 14 days');
S.sessions=[mk(now-10*day,1),mk(now-11*day,1)];need(!srsDueNow('spell').some(x=>x.key==='knee'),'not yet at 10 days');
S.sessions=[mk(now-20*day,1),mk(now-34*day,1),mk(now-35*day,1)];need(!srsDueNow('spell').some(x=>x.key==='knee'),'after three clean answers it waits 30 days');
S.sessions=[mk(now-31*day,1),mk(now-45*day,1),mk(now-46*day,1)];need(srsDueNow('spell').some(x=>x.key==='knee'),'three clean answers come back after 30 days');
S.sessions=[mk(now-2*day,0),mk(now-15*day,1),mk(now-16*day,1)];need(srsDueNow('spell').some(x=>x.key==='knee'&&x.streak===0),'a miss puts the word on the short schedule');
S.sessions=[mk(now-1*day,1)];need(!srsDueNow('spell').some(x=>x.key==='knee'),'one clean answer is not mastered yet');
