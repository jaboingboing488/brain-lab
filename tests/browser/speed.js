/* With a long history, drawing a screen works each total out once. Counted, not timed, so it is the same on any computer. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
S.home='iPad';store.set('bl.home','iPad');S.settings.pin='1234';S.unlocked=true;
for(let k=0;k<1500;k++){const m=['smart','spell','es','geo','nfl'][k%5];S.sessions.push({id:'p'+k,ts:nowMs()-k*17280000,mode:m,total:10,correct:8,stars:30,items:Array.from({length:10},(_,i)=>({t:m==='es'?'es':m==='geo'?'geo':'mean',g:m==='geo'?'gtest':'test',w:i%2?'FL':'because',k:'det',ok:1,h:0}))})}
let n=0;const real=starsFrom,realNfl=nflInfoNow;let f=0;starsFrom=function(a,b){n++;return real(a,b)};nflInfoNow=function(l){f++;return realNfl(l)};
R.counts={};
['home','closet','room','geo','more'].forEach(v=>{S.view=v;render();n=0;f=0;render();R.counts[v]=[n,f];need(n<=20,v+': star totals worked out '+n+' times');need(f<=3,v+': football totals worked out '+f+' times')});
/* the saved totals are dropped after drawing, so new practice counts at once */
const before=totalStars();S.sessions.unshift({id:'new',ts:nowMs(),mode:'smart',total:1,correct:1,stars:7,home:'iPad',items:[{t:'mean',ok:1,h:0}]});
need(totalStars()>=before&&RC===null,'nothing is held between screens');
