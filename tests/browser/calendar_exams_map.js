const R=window.RESULT;R.fail=[];const bad=m=>R.fail.push(m);S.home='iPad';
const at=(d,mode,g)=>({id:'c'+d+mode+g,ts:new Date(`2026-11-${d}T17:00:00-05:00`).getTime(),mode,home:'iPad',correct:7,total:10,secs:300,stars:20,items:[{t:mode==='es'?'es':'add',g,w:'x',ok:true,h:0}]});
S.sessions=[at('03','smart','a'),at('03','spell','cards'),at('03','es','es2en'),at('03','geo','wcap'),at('03','nfl','quiz'),at('04','exam','a')].sort((a,b)=>b.ts-a.ts);
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
/* calendar: one colored dot per subject, a legend underneath, a day opens when tapped */
S.view='home';render();
const day=n=>$$('.calgrid .cd:not(.blank)')[n-1];
const dots=n=>[...day(n).querySelectorAll('.dots i')];
if(dots(3).length!==5)bad('five subjects on one day should show five dots, got '+dots(3).length);
if(new Set(dots(3).map(i=>i.style.backgroundColor)).size!==5)bad('each subject needs its own dot color');
if(dots(4).length!==1||dots(4)[0].dataset.s!=='math')bad('a math exam shows one math dot');
const legend=$('.callegend');
['Math','Spelling','Spanish','Geography','Football'].forEach(n=>{if(!legend.textContent.includes(n))bad('legend is missing '+n)});
CALDOT.forEach(([k,,c])=>{const d=dots(3).find(i=>i.dataset.s===k),l=$$('.callegend i').find(i=>i.style.backgroundColor===(d&&d.style.backgroundColor));if(!l)bad('the legend color does not match the dot for '+k)});
if(!($('.calgrid').compareDocumentPosition(legend)&Node.DOCUMENT_POSITION_FOLLOWING))bad('the legend sits under the days');
day(3).click();
if(!/November 3/.test($('.calday').textContent)||!/5 sessions and 100 stars/.test($('.calday').textContent))bad('tapping a day shows what was practiced: '+$('.calday').textContent);
day(26).click();
if(!/Thanksgiving/.test($('.calday').textContent))bad('tapping a holiday names it');
if(!/Veterans Day/.test($('.calev').textContent))bad('the month lists its holidays');
$('[data-act="calmo"][data-v="0"]').click();
if(!/November 29/.test($('.calday').textContent))bad('back to today');
S.settings.football=false;render();
if($('.callegend').textContent.includes('Football')||dots(3).length!==4)bad('football off hides its dot and legend');
S.settings.football=true;
/* the test for each subject is the first thing to tap on its screen */
const first=(view,act,v,name)=>{S.view=view;render();
  const b=$('#app .mode, .mode');
  if(!b||b.dataset.act!==act||b.dataset.v!==v){bad(view+': the first activity should be the test, got '+(b&&b.dataset.act+':'+b.dataset.v));return}
  if(!b.classList.contains('examtop')||!b.querySelector('h3').textContent.startsWith(name))bad(view+': test button label '+b.querySelector('h3').textContent);
  if($$(`[data-act="${act}"][data-v="${v}"]`).length!==1)bad(view+': the test should appear once');
  const other=$$('.skill,.pagehero,.esbanner,.bracelet').find(e=>e.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);/* the small stats banner and the review card may sit above the test */
  if(other)bad(view+': something large sits above the test: '+other.className);
};
first('math','start','exam','Practice Exam');
if($$('.topexam .mode').map(b=>b.dataset.v).join()!=='exam,smart,guided')bad('math: exam, smart and guided belong together at the top');
first('spell','spgame','test','Spelling Practice Exam');
S.splist=LESSONS[1].id;first('lesson','spstart','test','Spelling Practice Exam');
first('es','esgame','test','Spanish Test');
first('geo','gstart','gtest','Capitals Test');
S.view='spell';render();$('.examtop').click();
if(S.view!=='sprun'||sp.game!=='test')bad('the spelling exam button starts the exam');
/* geography: one map, no yellow states, white letters */
S.view='geo';render();
if($('.gmap'))bad('the second map is gone from Geography');
if(!$('.usmap'))bad('the real map stays');
S.sessions=[at('05','geo','wcap')];S.sessions[0].items=[{t:'geo',g:'wcap',w:'FL',ok:true,h:0},{t:'geo',g:'gtest',w:'GA',ok:true,h:0}];
['light','dark'].forEach(th=>{document.documentElement.dataset.theme=th;render();
  const lum=c=>{const [r,g,b]=c.match(/\d+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
  const text=getComputedStyle($('.usmap text')).fill;
  [['new','.usmap .st:not(.l):not(.m)'],['learning','.usmap .st.l'],['mastered','.usmap .st.m']].forEach(([n,q])=>{
    const e=$(q);if(!e){bad('no '+n+' state to check');return}
    const f=getComputedStyle(e).fill,[r,g,b]=f.match(/\d+/g).map(Number),ratio=(lum(text)+.05)/(lum(f)+.05);
    if(ratio<4.5)bad(th+' '+n+': letters hard to read, contrast '+ratio.toFixed(2));
    if(r>180&&g>130&&b<120)bad(th+' '+n+': still yellow '+f);
  });
});
