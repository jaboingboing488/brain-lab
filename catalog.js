/* ===== Brain Lab catalog: room prizes, Christmas things, presents and tree decorations =====
   Every new thing is one list of simple solids, in meters, around the middle of its bottom edge. The 3D room builds the
   solids and the flat room draws the same list from the front, so a thing only has to be described once. */
'use strict';
const pB=(x,y,z,w,h,d,c,o)=>['b',x,y,z,w,h,d,c,o||{}];          /* box */
const pC=(x,y,z,r1,r2,h,c,o)=>['c',x,y,z,r1,r2,h,c,o||{}];      /* cylinder: top radius, bottom radius */
const pS=(x,y,z,r,c,s,o)=>['s',x,y,z,r,c,s||[1,1,1],o||{}];     /* sphere, squashed by s */
const pK=(x,y,z,r,h,c,o)=>['k',x,y,z,r,h,c,o||{}];              /* cone */
const pT=(x,y,z,R,t,c,o)=>['t',x,y,z,R,t,c,o||{}];              /* ring: o.flat lies down */
const pX=(x,y,z,text,size,c)=>['x',x,y,z,text,size,c];          /* lettering */
const mir=f=>[...f(-1),...f(1)];

/* ---------- shared shapes ---------- */
const sBall=(r,c,stripe)=>[pS(0,r,0,r,c),...(stripe?[pT(0,r,0,r*.98,r*.07,stripe)]:[])];
const sChair=(c,leg)=>[pB(0,.42,0,.46,.08,.44,c,{r:.03}),pB(0,.7,-.19,.46,.5,.08,c,{r:.03}),...mir(k=>[pC(k*.18,.19,.16,.022,.02,.38,leg),pC(k*.18,.19,-.16,.022,.02,.38,leg)])];
const sCouch=(c,c2)=>[pB(0,.2,0,1.2,.26,.55,c,{r:.06}),pB(0,.52,-.22,1.2,.45,.14,c,{r:.06}),...mir(k=>[pB(k*.62,.34,0,.14,.4,.55,c2,{r:.05}),pB(k*.28,.37,.04,.52,.1,.44,c2,{r:.04}),pC(k*.52,.04,.18,.025,.02,.08,'#2A3138')])];
const sTable=(w,h,d,top,leg)=>[pB(0,h-.025,0,w,.05,d,top,{r:.015}),...mir(k=>[pC(k*(w/2-.06),(h-.05)/2,d/2-.07,.025,.022,h-.05,leg),pC(k*(w/2-.06),(h-.05)/2,-d/2+.07,.025,.022,h-.05,leg)])];
const sBench=(c,leg)=>[pB(0,.38,0,1.0,.07,.34,c,{r:.025}),...mir(k=>[pB(k*.4,.17,0,.07,.35,.3,leg,{r:.01})])];
const sFrame=(w,h,bg,frame,emblem,label)=>[pB(0,h/2,0,w,h,.03,frame,{r:.008}),pB(0,h/2,.02,w-.06,h-.06,.012,bg),...(emblem||[]),...(label?[pX(0,.075,.035,label,.05,'#FFFFFF')]:[])];
const sTrophy=(c,base)=>[pB(0,.025,0,.12,.05,.1,base||'#2A3138'),pC(0,.09,0,.014,.022,.08,c,{m:1}),pC(0,.18,0,.07,.035,.11,c,{m:1}),...mir(k=>[pT(k*.08,.19,0,.03,.008,c,{m:1})])];
const sFigure=(jersey,pants,helmet,num)=>[pC(0,.012,0,.075,.085,.024,'#2A3138'),...mir(k=>[pB(k*.03,.075,0,.042,.1,.045,pants,{r:.012}),pB(k*.032,.032,.012,.05,.022,.075,'#101820',{r:.006}),pC(k*.082,.175,0,.016,.018,.1,jersey,{rz:k*.5}),pS(k*.112,.122,0,.019,'#A5714A')]),pB(0,.175,0,.125,.11,.07,jersey,{r:.028}),pS(0,.272,0,.048,'#A5714A'),pS(0,.287,-.006,.056,helmet,[1,.95,1.05]),pB(0,.258,.05,.056,.008,.008,'#C9D1D6'),pX(0,.175,.042,num,.055,'#FFFFFF')];
const sRex=(c,belly)=>[pC(0,.012,0,.16,.17,.024,'#6B5A3A'),...mir(k=>[pC(k*.035,.07,k*.035,.022,.018,.11,c),pB(k*.035,.02,k*.035+.018,.045,.022,.06,c,{r:.008})]),pS(0,.15,0,.075,c,[1.25,.95,.85]),pS(.01,.135,.025,.055,belly,[1.1,.8,.7]),pS(.1,.235,0,.052,c,[1.1,.9,.85]),pB(.155,.222,0,.08,.04,.055,c,{r:.014}),pS(.12,.255,.043,.009,'#101820'),pK(-.15,.14,0,.045,.2,c,{rz:1.75}),...mir(k=>[pB(.085,.145,k*.045,.05,.016,.014,c,{rz:-.5})])];
const sTrike=(c)=>[pC(0,.012,0,.17,.18,.024,'#6B5A3A'),...mir(k=>[pC(k*.075,.055,.05,.024,.024,.09,c),pC(k*.075,.055,-.05,.024,.024,.09,c)]),pS(-.01,.13,0,.085,c,[1.35,.85,.9]),pS(.13,.15,0,.05,c),pC(.095,.17,0,.085,.085,.018,c,{rz:1.35}),...mir(k=>[pK(.165,.205,k*.028,.011,.075,'#F4F1E4',{rz:-.75})]),pK(.185,.155,0,.01,.04,'#F4F1E4',{rz:-1.2}),pK(-.17,.11,0,.035,.13,c,{rz:1.9})];
const sBracchio=(c)=>[pC(0,.012,0,.17,.18,.024,'#6B5A3A'),...mir(k=>[pC(k*.065,.06,.04,.022,.022,.1,c),pC(k*.065,.06,-.04,.022,.022,.1,c)]),pS(-.02,.14,0,.08,c,[1.3,.85,.9]),pC(.1,.25,0,.022,.036,.22,c,{rz:-.45}),pS(.16,.36,0,.036,c,[1.25,.85,.8]),pS(.175,.372,.028,.007,'#101820'),pK(-.17,.12,0,.035,.16,c,{rz:1.85})];
const sSpino=(c,fin)=>[...sRex(c,'#E7D7A6'),...[-.07,-.02,.03,.08].map((x,i)=>pK(x,.235+(i===1||i===2?.025:0),0,.028,.09+(i===1||i===2?.04:0),fin))];
const sCards=(back,accent,label)=>[pB(0,.006,0,.2,.012,.14,'#8A8F96'),...[-.065,0,.065].map((x,i)=>pB(x,.085,-.01+i*.008,.085,.125,.006,[back,accent,back][i],{rz:(1-i)*.22,r:.003})),pS(0,.09,.022,.022,accent,[1,1,.3]),pS(0,.09,.03,.009,'#FFFFFF',[1,1,.3]),pX(0,.028,.05,label,.026,'#FFFFFF')];
const sPlant=(pot,leaf,h)=>[pC(0,h*.14,0,h*.17,h*.12,h*.28,pot),pC(0,h*.55,0,h*.025,h*.03,h*.6,'#6B4423'),...[[0,.9,0],[-.18,.75,.04],[.18,.72,-.03],[-.1,.6,-.05],[.12,.58,.06]].map(([x,y,z])=>pS(x*h,y*h,z*h,h*.15,leaf,[1.2,.7,1]))];
const sLamp=(shade,pole,h)=>[pC(0,.012,0,.07,.08,.024,pole),pC(0,h/2,0,.012,.012,h,pole),pC(0,h+.05,0,.06,.11,.13,shade,{e:.35}),pS(0,h,0,.03,'#FFF1C4',null,{e:1})];
const sBot=(c,eye)=>[...mir(k=>[pB(k*.07,.09,0,.07,.18,.08,'#4A525A',{r:.02}),pC(k*.17,.34,0,.022,.022,.2,'#8A8F96',{rz:k*.35}),pS(k*.21,.23,0,.034,c)]),pB(0,.34,0,.26,.3,.18,c,{r:.05}),pB(0,.59,0,.2,.16,.16,c,{r:.045}),...mir(k=>[pS(k*.045,.605,.082,.022,eye,null,{e:1})]),pB(0,.545,.083,.09,.014,.006,'#101820'),pC(0,.7,0,.006,.006,.08,'#8A8F96'),pS(0,.75,0,.02,'#E5412D',null,{e:.8})];

const CAT={};
const mk=(id,name,kind,parts,x)=>(CAT[id]=Object.assign({id,name,kind,parts},x||{}));

/* ---------- the seven new rooms: 12 prizes each ---------- */
const ROOMS=[
  {id:'home',name:'Bedroom'},
  {id:'game',name:'Game Room',jan:1,look:{wall:'#2D3F6E',floor:'dark',window:'night',curtains:'#C8102E'}},
  {id:'dino',name:'Dino Museum',n:1,look:{wall:'#B5DDB0',floor:'wood',window:'sunset',curtains:'#2F7D4F'}},
  {id:'locker',name:'Locker Room',n:2,look:{wall:'#BFE3F7',floor:'turf',window:'stadium',curtains:'#0E4D5C'}},
  {id:'space',name:'Space Station',n:3,look:{wall:'#3A4F7A',floor:'carpet',window:'space',curtains:'#1B2A55'}},
  {id:'blocks',name:'Block Workshop',n:4,look:{wall:'#DCEFA6',floor:'light',window:'day',curtains:'#5DAA3A'}},
  {id:'dojo',name:'Dojo',n:5,look:{wall:'#F2E2B0',floor:'cherry',window:'beach',curtains:'#B31B1B'}},
  {id:'champs',name:'Hall of Champions',n:6,look:{wall:'#D9CCF2',floor:'dark',window:'stadium',curtains:'#C9A227'}}
];
const ROOM_PRIZES={};
const roomSet=(room,list)=>{ROOM_PRIZES[room]=list.map((a,i)=>{const[id,name,kind,parts,x]=a;mk('r:'+room+'-'+id,name,kind,parts,x);return'r:'+room+'-'+id})};
const GOLD='#E8B923';
roomSet('game',[
  ['couch','Blue couch','furn',sCouch('#2F6FD0','#1B4A9C'),{seat:[0,.42,.05,1.0,.4]}],
  ['sign','Neon GAME ON sign','wall',[pB(0,.14,0,.8,.28,.03,'#101820',{r:.02}),pB(0,.255,.02,.74,.012,.01,'#2FD0C5',{e:1}),pB(0,.025,.02,.74,.012,.01,'#C86BFF',{e:1}),pX(0,.14,.03,'GAME ON',.11,'#FFD84D')]],
  ['table','Coffee table','furn',sTable(.8,.38,.45,'#8A5A33','#2A3138'),{surf:[[0,.38,0,.74,.4]]}],
  ['pinball','Pinball machine','furn',[pB(0,.55,0,.46,.14,.8,'#C8102E',{r:.03}),pB(0,.63,0,.4,.02,.72,'#101A3C'),pB(0,.98,-.34,.46,.5,.12,'#6B1FA8',{r:.03}),pX(0,1.05,-.27,'PINBALL',.075,'#FFD84D'),...mir(k=>[pC(k*.18,.24,.3,.025,.025,.48,'#C9D1D6',{m:1}),pC(k*.18,.24,-.32,.025,.025,.48,'#C9D1D6',{m:1}),pS(k*.1,.66,.05,.028,'#2FD0C5',null,{e:.8})]),pS(0,.66,-.15,.03,'#FFD84D',null,{e:.8})]],
  ['console','Game console','top',[pB(0,.04,0,.24,.08,.17,'#101820',{r:.025}),pB(0,.04,.087,.16,.008,.004,'#2FD0C5',{e:1}),pB(.19,.016,.05,.11,.03,.065,'#2A3138',{r:.014}),pS(.17,.035,.05,.009,'#C8102E'),pS(.21,.035,.05,.009,'#2F7FD0')]],
  ['dart','Dartboard','wall',[pC(0,.22,0,.22,.22,.035,'#101820',{rx:1.5708}),pC(0,.22,.022,.17,.17,.012,'#F3E7C7',{rx:1.5708}),pT(0,.22,.032,.12,.014,'#C8102E'),pT(0,.22,.032,.065,.014,'#2E9E5B'),pS(0,.22,.032,.022,'#C8102E')]],
  ['bean','Gamer bean chair','furn',[pS(0,.2,0,.34,'#7B3FE4',[1,.62,1]),pS(0,.36,-.14,.2,'#7B3FE4',[1.2,1,.7])],{seat:[0,.36,.05,.45,.35]}],
  ['popcorn','Popcorn machine','floor',[pB(0,.28,0,.42,.56,.34,'#C8102E',{r:.03}),pB(0,.76,0,.4,.38,.32,'#FFF3C0',{e:.25,r:.02}),pB(0,.99,0,.48,.08,.4,'#C8102E',{r:.03}),...[-.12,-.04,.05,.12,.0].map((x,i)=>pS(x,.66+(i%3)*.04,.17,.045,'#FFE9A8')),pX(0,.4,.18,'POPCORN',.065,'#FFD84D')]],
  ['joystick','Arcade joystick','top',[pB(0,.035,0,.28,.07,.18,'#232B33',{r:.02}),pC(-.07,.12,0,.012,.012,.1,'#C9D1D6',{m:1}),pS(-.07,.18,0,.035,'#C8102E'),pS(.03,.078,.02,.022,'#FFD84D',[1,.5,1]),pS(.09,.078,-.02,.022,'#2FD0C5',[1,.5,1])]],
  ['foos','Foosball table','furn',[pB(0,.62,0,.95,.16,.55,'#8A5A33',{r:.02}),pB(0,.705,0,.87,.012,.47,'#2E8B4E'),...[-.26,0,.26].flatMap((x,i)=>[pC(x,.76,0,.008,.008,.72,'#C9D1D6',{rx:1.5708,m:1}),...[-.14,0,.14].map(z=>pB(x,.745,z,.03,.075,.025,i%2?'#C8102E':'#2F6FD0',{r:.008}))]),...mir(k=>[pB(k*.4,.27,.2,.07,.54,.07,'#6B4423'),pB(k*.4,.27,-.2,.07,.54,.07,'#6B4423')])]],
  ['trophy','Gamer trophy','top',sTrophy('#2FD0C5','#101820')],
  ['screen','Giant screen','wall',[pB(0,.36,0,1.25,.72,.05,'#101820',{r:.02}),pB(0,.36,.028,1.15,.62,.006,'#2E8B4E',{e:.55}),pB(0,.36,.034,.008,.62,.004,'#FFFFFF'),pT(0,.36,.036,.11,.006,'#FFFFFF'),pS(-.3,.42,.04,.035,'#2F6FD0',[1,1,.3]),pS(.26,.28,.04,.035,'#C8102E',[1,1,.3]),pX(0,.62,.04,'FINAL ROUND',.07,'#FFD84D')]]
]);
roomSet('dino',[
  ['skel','T. rex skeleton','floor',[pB(0,.05,0,1.3,.1,.5,'#4A525A',{r:.02}),...mir(k=>[pC(k*.07,.34,k*.08,.025,.02,.5,'#EFE6D2'),pB(k*.07+.05,.11,k*.08,.13,.03,.06,'#EFE6D2')]),pC(0,.66,0,.035,.035,.7,'#EFE6D2',{rz:1.45}),...[-.18,-.08,.02,.12,.22].map(x=>pT(x,.6,0,.11,.013,'#EFE6D2')),pC(.38,.82,0,.028,.035,.34,'#EFE6D2',{rz:-.75}),pB(.55,.96,0,.26,.13,.14,'#EFE6D2',{r:.05}),pB(.6,.87,0,.19,.045,.1,'#EFE6D2',{r:.015}),pS(.54,.99,.075,.025,'#2A2018'),pK(-.55,.6,0,.045,.5,'#EFE6D2',{rz:1.7}),pX(0,.055,.26,'T. REX',.065,'#FFD84D')]],
  ['bench','Museum bench','furn',sBench('#6B4423','#2A3138'),{seat:[0,.415,0,.9,.28]}],
  ['case','Display table','furn',[...sTable(.8,.6,.42,'#F4F1EA','#6B4423'),pB(0,.46,0,.7,.14,.34,'#8A5A33',{r:.02})],{surf:[[0,.6,0,.74,.36]]}],
  ['amber','Amber specimen','top',[pB(0,.02,0,.16,.04,.12,'#2A3138'),pS(0,.12,0,.085,'#E8921C',[.85,1.1,.65],{e:.3}),pS(0,.12,.058,.016,'#3A2008')]],
  ['trikes','Triceratops statue','floor',sTrike('#B8864B').map(p=>sScale(p,2.4))],
  ['slab','Fossil wall slab','wall',[pB(0,.25,0,.7,.5,.05,'#C9B58A',{r:.04}),pT(-.1,.26,.04,.12,.02,'#6B5A3A'),pT(-.1,.26,.04,.06,.016,'#6B5A3A'),...[.08,.14,.2].map((x,i)=>pB(x,.2+i*.05,.035,.03,.22-i*.04,.012,'#6B5A3A',{rz:-.5}))]],
  ['volcano','Volcano model','top',[pK(0,.12,0,.17,.24,'#7A4E2D'),pS(0,.235,0,.045,'#FF7A00',[1,.55,1],{e:1}),pS(.02,.3,0,.03,'#C9D1D6'),pS(-.02,.34,0,.022,'#C9D1D6')]],
  ['eggs','Dino egg nest','floor',[pT(0,.06,0,.22,.06,'#8A5A33',{flat:1}),pS(-.08,.14,0,.085,'#EFE6D2',[.85,1.2,.85]),pS(.09,.13,.04,.075,'#BFEBD9',[.85,1.2,.85]),pS(.02,.12,-.1,.07,'#F2D58A',[.85,1.2,.85])]],
  ['palm','Prehistoric palm','floor',sPlant('#C8651B','#2E8B4E',1.15)],
  ['raptor','Raptor print','wall',sFrame(.52,.66,'#E5674A','#2A3138',[pS(-.02,.33,.035,.1,'#3E2010',[1.3,.75,.2]),pS(.11,.45,.035,.065,'#3E2010',[1.3,.8,.2]),pK(-.17,.32,.035,.035,.2,'#3E2010',{rz:1.8}),...mir(k=>[pB(k*.05,.22,.035,.025,.12,.01,'#3E2010',{rz:k*.3})])],'RAPTOR')],
  ['dig','Dig kit','top',[pB(0,.03,0,.3,.06,.2,'#C9B27A',{r:.015}),pS(-.07,.075,0,.04,'#EFE6D2',[1.2,.6,.8]),pC(.06,.07,0,.008,.008,.16,'#8A5A33',{rz:1.5708}),pB(.14,.07,0,.04,.025,.05,'#F2B705')]],
  ['ptero','Pterosaur mobile','ceil',[pC(0,.42,0,.004,.004,.32,'#8A8F96'),pS(0,.22,0,.055,'#7C9A4A',[1.6,.8,.8]),pK(.13,.24,0,.025,.11,'#F2B705',{rz:-1.5708}),...mir(k=>[pB(k*.17,.23,0,.26,.012,.12,'#7C9A4A',{rz:k*.35,r:.004})])]]
]);
roomSet('locker',[
  ['lockers','Team lockers','furn',[...[-.34,0,.34].flatMap((x,i)=>[pB(x,.7,0,.32,1.4,.4,'#0E4D5C',{r:.015}),pB(x,.72,.205,.27,1.28,.012,'#14677A'),...[0,1,2].map(k=>pB(x,1.2-k*.06,.215,.16,.018,.004,'#0A2F38')),pS(x+.09,.7,.225,.018,GOLD,null,{m:1}),pX(x,.95,.22,String([7,16,41][i]),.12,'#FFFFFF')])],{surf:[[0,1.4,0,.95,.35]]}],
  ['tbench','Team bench','furn',sBench('#C9A15C','#8A8F96'),{seat:[0,.415,0,.9,.28]}],
  ['post','Practice goal post','floor',[pC(0,.35,0,.04,.05,.7,'#F2B705'),pC(0,.7,0,.03,.03,.8,'#F2B705',{rz:1.5708}),...mir(k=>[pC(k*.4,1.15,0,.025,.025,.9,'#F2B705')]),pC(0,.04,0,.13,.15,.08,'#2E8B4E')]],
  ['stand','Helmet stand','top',[pC(0,.015,0,.07,.085,.03,'#2A3138'),pC(0,.07,0,.015,.015,.1,'#C9D1D6',{m:1}),pS(0,.2,0,.105,'#0E4D5C',[1,.95,1.1],{m:.4}),pB(0,.155,.11,.13,.014,.012,'#C9D1D6',{m:1}),pB(0,.2,0,.03,.2,.22,GOLD,{r:.012,under:1})]],
  ['jframe','Framed jersey','wall',sFrame(.6,.72,'#101820','#C9A227',[pB(0,.4,.035,.26,.3,.012,'#0E4D5C',{r:.03}),...mir(k=>[pB(k*.17,.47,.035,.13,.11,.012,'#0E4D5C',{rz:k*-.55,r:.02})]),pX(0,.39,.048,'7',.17,GOLD)],'CAPTAIN')],
  ['cooler','Sports drink cooler','floor',[pC(0,.5,0,.17,.17,.32,'#FF7A00'),pC(0,.68,0,.18,.18,.04,'#F4F7FA'),pB(0,.46,.175,.04,.05,.04,'#F4F7FA'),...mir(k=>[pB(k*.12,.17,0,.04,.34,.2,'#4A525A')]),pX(0,.54,.178,'ICE',.07,'#FFFFFF')]],
  ['board','Playbook board','wall',[pB(0,.28,0,.9,.56,.03,'#8A8F96',{r:.012}),pB(0,.28,.02,.84,.5,.008,'#2E8B4E'),...[-.28,-.1,.08].map(x=>pT(x,.18,.03,.035,.008,'#FFFFFF')),...[-.2,.02,.24].map(x=>pX(x,.37,.03,'X',.09,'#FFD84D')),pB(.14,.22,.03,.3,.01,.004,'#FFFFFF',{rz:.6})]],
  ['trophycase','Trophy case','furn',[pB(0,.42,0,.85,.84,.36,'#6B4423',{r:.02}),pB(0,.45,.185,.75,.66,.008,'#BFE3F7',{glass:1}),pB(0,.45,.19,.75,.018,.012,'#8A5A33'),...[-.22,.0,.22].flatMap(x=>[pC(x,.27,.2,.03,.016,.07,GOLD,{m:1}),pC(x,.62,.2,.035,.02,.09,GOLD,{m:1})])],{surf:[[0,.84,0,.8,.32]]}],
  ['ballbin','Football bin','floor',[pC(0,.22,0,.2,.16,.44,'#4A525A'),...[[-.07,.47,.02,.4],[.08,.5,-.03,-.6],[0,.56,.04,.1]].map(([x,y,z,r])=>pS(x,y,z,.085,'#9A5B33',[1.5,.85,.85],{rz:r}))]],
  ['pennant','Team pennant','wall',[pC(-.32,.17,0,.012,.012,.34,'#8A5A33'),pK(.02,.2,0,.15,.66,'#0E4D5C',{rz:-1.5708,flat:.12}),pX(-.12,.2,.03,'GO TEAM',.062,'#FFD84D')]],
  ['bottles','Water bottles','top',[...[-.08,0,.08].flatMap((x,i)=>[pC(x,.07,0,.028,.028,.14,['#2F6FD0','#C8102E','#2E9E5B'][i]),pC(x,.155,0,.012,.016,.03,'#F4F7FA')])]],
  ['champ','Championship banner','wall',[pC(0,.74,0,.015,.015,.62,GOLD,{rz:1.5708,m:1}),pB(0,.42,0,.54,.6,.02,'#C8102E',{r:.006}),pK(0,.08,0,.27,.16,'#C8102E',{rz:3.1416,flat:.08}),pS(0,.52,.03,.09,GOLD,[1,1,.25],{m:1}),pX(0,.3,.03,'CHAMPIONS',.07,'#FFFFFF')]]
]);
roomSet('space',[
  ['console','Control console','furn',[pB(0,.35,0,1.0,.7,.42,'#4A525A',{r:.05}),pB(0,.72,.02,1.04,.05,.46,'#8A8F96',{r:.02}),pB(-.24,.5,.215,.36,.22,.008,'#0B1033'),pB(-.24,.5,.222,.3,.16,.004,'#2FD0C5',{e:.8}),...[0,1,2,3].flatMap(i=>[pS(.12+i*.09,.55,.22,.022,['#C8102E','#FFD84D','#2E9E5B','#2F6FD0'][i],[1,1,.5],{e:.9}),pB(.12+i*.09,.38,.22,.03,.12,.012,'#C9D1D6')])],{surf:[[0,.745,0,.96,.4]]}],
  ['chair','Captain chair','furn',[pC(0,.04,0,.22,.25,.08,'#2A3138'),pC(0,.22,0,.05,.05,.3,'#C9D1D6',{m:1}),pB(0,.42,0,.5,.12,.46,'#E9EEF3',{r:.05}),pB(0,.78,-.2,.46,.64,.12,'#E9EEF3',{r:.09}),...mir(k=>[pB(k*.29,.55,0,.09,.08,.36,'#2F6FD0',{r:.025})])],{seat:[0,.48,.04,.42,.34]}],
  ['rocket','Tall rocket','floor',[pC(0,.55,0,.15,.17,.8,'#F4F7FA'),pK(0,1.1,0,.15,.32,'#C8102E'),pS(0,.7,.145,.065,'#2F6FD0',[1,1,.4],{e:.35}),pT(0,.7,.165,.07,.012,'#C9D1D6'),...mir(k=>[pB(k*.2,.22,0,.1,.34,.03,'#C8102E',{rz:k*.35,r:.012})]),pC(0,.1,0,.09,.12,.1,'#4A525A'),pK(0,.04,0,.07,.1,'#FF7A00',{rz:3.1416,e:.8})]],
  ['planets','Planet mobile','ceil',[pC(0,.45,0,.005,.005,.5,'#8A8F96',{rz:1.5708}),...[[-.24,.26,.075,'#E5674A'],[-.07,.13,.055,'#4DA3FF'],[.1,.24,.095,'#E8CB86'],[.25,.09,.045,'#C9A27B']].flatMap(([x,y,r,c])=>[pC(x,(y+.45)/2,0,.003,.003,.45-y,'#8A8F96'),pS(x,y,0,r,c)]),pT(.1,.24,0,.14,.008,'#FFE9A0',{flat:1})]],
  ['astro','Astronaut statue','floor',[...mir(k=>[pB(k*.09,.17,0,.13,.34,.15,'#E9EEF3',{r:.05}),pC(k*.24,.55,0,.055,.05,.32,'#E9EEF3',{rz:k*.35}),pS(k*.3,.39,0,.062,'#8A8F96')]),pB(0,.55,0,.36,.44,.24,'#F4F7FA',{r:.1}),pB(0,.57,.125,.16,.1,.012,'#2F6FD0'),pS(0,.94,0,.18,'#F4F7FA'),pS(0,.94,.09,.13,'#10243A',[1.05,.85,.75],{m:.7})]],
  ['moonrock','Moon rock','top',[pB(0,.02,0,.2,.04,.14,'#101820'),pS(0,.11,0,.09,'#9AA3AB',[1.1,.85,.9]),pS(.035,.13,.075,.022,'#6B747C'),pS(-.04,.08,.075,.016,'#6B747C')]],
  ['scope','Observatory telescope','floor',[...mir(k=>[pC(k*.14,.35,.05,.016,.016,.75,'#2A3138',{rz:k*.35})]),pC(0,.35,-.14,.016,.016,.72,'#2A3138',{rx:.35}),pC(0,.78,0,.1,.075,.7,'#C9A227',{rz:1.0,m:1}),pC(.3,.97,0,.115,.115,.07,'#101820',{rz:1.0})]],
  ['starmap','Star map','wall',[pB(0,.3,0,.82,.6,.03,'#C9D1D6',{r:.012}),pB(0,.3,.018,.76,.54,.006,'#0B1033'),...[[-.28,.42],[-.16,.34],[-.06,.38],[.02,.28],[.12,.22],[.24,.3],[.3,.46],[.1,.46],[-.24,.16]].map(([x,y],i)=>pS(x,y,.028,i%3?.012:.02,'#FFF3B0',[1,1,.3],{e:1})),pX(0,.1,.03,'GALAXY MAP',.055,'#2FD0C5')]],
  ['porthole','Space porthole','wall',[pC(0,.28,0,.28,.28,.04,'#8A8F96',{rx:1.5708,m:1}),pC(0,.28,.025,.22,.22,.008,'#0B1033',{rx:1.5708}),pS(-.05,.31,.035,.09,'#4DA3FF',[1,1,.2],{e:.4}),pS(-.03,.33,.05,.035,'#6DBF5B',[1,1,.2]),pS(.11,.19,.035,.028,'#E9EEF3',[1,1,.2],{e:.6})]],
  ['alien','Friendly alien','top',[pS(0,.07,0,.065,'#7BD389',[.9,1.1,.8]),pS(0,.19,0,.085,'#7BD389',[1.15,.9,.9]),...mir(k=>[pS(k*.04,.2,.068,.028,'#101820',[1,1.25,.6]),pC(k*.05,.29,0,.004,.004,.07,'#7BD389',{rz:k*-.4}),pS(k*.065,.33,0,.014,'#FFD84D',null,{e:.8})])]],
  ['robot','Helper robot','floor',sBot('#2FD0C5','#FFD84D')],
  ['helmet','Space helmet','top',[pC(0,.025,0,.1,.11,.05,'#C9D1D6',{m:1}),pS(0,.15,0,.125,'#F4F7FA'),pS(0,.155,.06,.09,'#10243A',[1.05,.85,.8],{m:.7}),pT(0,.06,0,.095,.016,'#2F6FD0',{flat:1}),...mir(k=>[pC(k*.125,.15,0,.03,.03,.03,'#D62839',{rz:1.5708})])]]
]);
roomSet('blocks',[
  ['craft','Crafting table','furn',[pB(0,.3,0,.7,.6,.5,'#9A6A3A',{r:.006}),pB(0,.62,0,.74,.05,.54,'#C99A5B',{r:.004}),...[-.2,0,.2].map(x=>pB(x,.646,0,.012,.004,.5,'#6B4423')),...[-.14,.14].map(z=>pB(0,.646,z,.7,.004,.012,'#6B4423')),pB(-.16,.32,.255,.2,.2,.008,'#6B4423'),pB(.17,.34,.258,.04,.26,.008,'#8A8F96',{rz:.6})],{surf:[[0,.648,0,.68,.48]]}],
  ['chair','Block chair','furn',[pB(0,.2,0,.46,.4,.44,'#8A8F96',{r:.004}),pB(0,.64,-.17,.46,.48,.1,'#6B747C',{r:.004}),pB(0,.43,.02,.42,.06,.38,'#C8102E',{r:.004})],{seat:[0,.46,.04,.4,.32]}],
  ['tree','Block tree','floor',[pB(0,.35,0,.18,.7,.18,'#7A4E2D',{r:.002}),pB(0,.86,0,.62,.32,.5,'#3E8E2E',{r:.002}),pB(0,1.14,0,.38,.26,.34,'#5DAA3A',{r:.002}),pB(-.16,.9,.255,.14,.14,.008,'#5DAA3A'),pB(.18,.78,.255,.12,.12,.008,'#6FC64A')]],
  ['pig','Block pig','floor',[...mir(k=>[pB(k*.11,.07,.08,.09,.14,.09,'#E58A8A',{r:.002}),pB(k*.11,.07,-.1,.09,.14,.09,'#E58A8A',{r:.002})]),pB(0,.26,-.02,.34,.26,.42,'#F4A6A6',{r:.004}),pB(0,.36,.25,.28,.26,.2,'#F4A6A6',{r:.004}),pB(0,.31,.36,.14,.08,.03,'#E58A8A',{r:.002}),...mir(k=>[pB(k*.08,.42,.356,.05,.05,.008,'#FFFFFF'),pB(k*.065,.42,.362,.025,.05,.008,'#101820'),pB(k*.035,.31,.378,.022,.025,.004,'#7A3A3A')])]],
  ['sword','Pixel sword','wall',[...[0,1,2,3,4,5].map(i=>pB(-.2+i*.08,.14+i*.08,0,.09,.09,.04,i<2?'#7A4E2D':'#2FD0C5',{r:.002})),pB(-.02,.16,.01,.09,.09,.04,'#101820',{r:.002}),pB(-.18,.32,.01,.09,.09,.04,'#101820',{r:.002})]],
  ['chest','Treasure chest','furn',[pB(0,.15,0,.55,.3,.36,'#9A6A3A',{r:.006}),pB(0,.36,0,.57,.14,.38,'#7A4E2D',{r:.02}),pB(0,.29,.195,.09,.11,.012,'#C9D1D6',{m:1}),...mir(k=>[pB(k*.24,.22,.19,.03,.4,.012,'#4A3A22')])],{surf:[[0,.43,0,.52,.34]]}],
  ['torch','Wall torch','wall',[pB(0,.14,0,.05,.28,.05,'#7A4E2D',{r:.002}),pB(0,.31,0,.075,.075,.075,'#FF9A2E',{e:1,r:.004}),pB(0,.36,.005,.04,.045,.04,'#FFE08A',{e:1,r:.004})]],
  ['poster','Block world map','wall',[...sFrame(.66,.5,'#7CC4F0','#7A4E2D'),...Array.from({length:18},(_,i)=>pB(-.25+(i%6)*.1,.11+Math.floor(i/6)*.075,.035,.095,.072,.006,i<6?'#8A5A33':i<12?(i%3?'#5DAA3A':'#4DA3FF'):(i%4?'#7CC4F0':'#FFFFFF'),{r:.002}))]],
  ['cart','Mine cart','floor',[pB(0,.25,0,.55,.26,.36,'#6B747C',{r:.004}),pB(0,.39,0,.49,.03,.3,'#2A3138'),...[[-.13,.44,0,'#2FD0C5'],[.03,.46,.04,'#F2B705'],[.16,.43,-.04,'#C8102E']].map(([x,y,z,c])=>pB(x,y,z,.11,.11,.11,c,{rz:.5,r:.004,e:.25})),...mir(k=>[pC(k*.18,.09,.19,.08,.08,.05,'#2A3138',{rx:1.5708})])]],
  ['gems','Gem display','top',[pB(0,.03,0,.3,.06,.16,'#4A525A',{r:.004}),...[-.09,0,.09].map((x,i)=>pS(x,.11,0,.05,['#2FD0C5','#2E9E5B','#C8102E'][i],[.8,1.2,.8],{e:.45,facet:1}))]],
  ['lantern','Block lantern','top',[pB(0,.015,0,.13,.03,.13,'#2A3138',{r:.002}),pB(0,.1,0,.1,.14,.1,'#FFC24D',{e:.9,r:.004}),pB(0,.185,0,.13,.03,.13,'#2A3138',{r:.002}),pT(0,.23,0,.035,.008,'#2A3138')]],
  ['castle','Block castle','top',[pB(0,.1,0,.34,.2,.18,'#9AA3AB',{r:.002}),...mir(k=>[pB(k*.2,.17,0,.1,.34,.2,'#8A8F96',{r:.002}),pK(k*.2,.39,0,.075,.12,'#C8102E')]),pB(0,.07,.095,.08,.14,.008,'#5A3A1C'),...[-.1,0,.1].map(x=>pB(x,.225,0,.06,.05,.18,'#9AA3AB',{r:.002}))]]
]);
roomSet('dojo',[
  ['mat','Tatami mat','rug',[pB(0,.012,0,1.6,.024,1.0,'#C9B27A',{r:.006}),pB(0,.026,0,1.5,.004,.03,'#6B5A3A'),...mir(k=>[pB(k*.76,.026,0,.06,.004,.96,'#2F5A3A')])]],
  ['table','Low table','furn',sTable(.85,.32,.5,'#7A2A1F','#2A1608'),{surf:[[0,.32,0,.8,.45]]}],
  ['cushion','Floor cushion','furn',[pS(0,.07,0,.24,'#B31B1B',[1,.32,1]),pS(0,.13,0,.03,'#F2B705',[1,.5,1])],{seat:[0,.13,.02,.36,.3]}],
  ['bag','Punching bag','floor',[pC(0,.04,0,.28,.3,.08,'#2A3138'),pC(0,.55,0,.025,.025,.95,'#8A8F96',{m:1}),pC(0,.95,0,.17,.17,.72,'#C8102E'),pT(0,1.2,0,.175,.012,'#101820',{flat:1}),pT(0,.7,0,.175,.012,'#101820',{flat:1})]],
  ['swords','Practice swords','wall',[pB(0,.24,-.01,.82,.46,.02,'#4A2A16',{r:.01}),...[.34,.24,.14].map(y=>pC(0,y,.025,.016,.016,.68,'#C99A5B',{rz:1.5708})),...[.34,.24,.14].map(y=>pC(-.22,y,.025,.024,.024,.17,'#101820',{rz:1.5708}))]],
  ['gong','Dojo gong','floor',[...mir(k=>[pB(k*.34,.45,0,.06,.9,.08,'#7A2A1F')]),pB(0,.93,0,.82,.07,.1,'#7A2A1F',{r:.02}),pC(0,.52,0,.25,.25,.05,GOLD,{rx:1.5708,m:1}),pS(0,.52,.04,.07,'#C9A227',[1,1,.4],{m:1}),...mir(k=>[pC(k*.12,.83,0,.005,.005,.16,'#101820')])]],
  ['bonsai','Bonsai tree','top',[pB(0,.03,0,.2,.06,.12,'#2F5A6B',{r:.012}),pC(0,.1,0,.014,.022,.11,'#6B4423',{rz:.25}),pS(-.04,.19,0,.075,'#2E8B4E',[1.3,.65,1]),pS(.06,.15,.01,.05,'#3E9B4F',[1.3,.65,1])]],
  ['lantern','Paper lantern','top',[pC(0,.01,0,.05,.05,.02,'#101820'),pS(0,.13,0,.095,'#FF7A5A',[.95,1.15,.95],{e:.6}),pC(0,.245,0,.045,.045,.025,'#101820'),pT(0,.13,0,.093,.004,'#B31B1B',{flat:1})]],
  ['screen','Paper screen','floor',[...[-.42,0,.42].flatMap((x,i)=>[pB(x,.62,i===1?-.05:0,.4,1.24,.025,'#4A2A16'),pB(x,.64,(i===1?-.05:0)+.018,.34,1.12,.008,'#F3E7C7',{e:.1}),pB(x,.64,(i===1?-.05:0)+.026,.34,.015,.004,'#4A2A16'),pB(x,.64,(i===1?-.05:0)+.026,.015,1.12,.004,'#4A2A16')])]],
  ['belts','Belt display','wall',[pB(0,.26,-.01,.72,.5,.02,'#6B4423',{r:.01}),...['#F4F7FA','#F2B705','#2E9E5B','#2F6FD0','#101820'].map((c,i)=>pB(0,.43-i*.085,.015,.6,.05,.025,c,{r:.008}))]],
  ['scroll','Wisdom scroll','wall',[pC(0,.68,0,.02,.02,.4,'#4A2A16',{rz:1.5708}),pB(0,.36,0,.32,.62,.012,'#F3E7C7'),pC(0,.04,0,.02,.02,.4,'#4A2A16',{rz:1.5708}),pX(0,.52,.014,'FOCUS',.07,'#7A1F2B'),pX(0,.36,.014,'EFFORT',.065,'#101820'),pX(0,.2,.014,'RESPECT',.058,'#101820')]],
  ['panda','Kung fu panda statue','floor',[pC(0,.025,0,.24,.26,.05,'#6B4423'),...mir(k=>[pS(k*.11,.12,.06,.085,'#101820'),pS(k*.19,.34,.02,.065,'#101820',[.8,1.4,.8]),pS(k*.11,.69,0,.055,'#101820')]),pS(0,.3,0,.2,'#F4F7FA',[1,1.1,.85]),pS(0,.57,0,.15,'#F4F7FA'),...mir(k=>[pS(k*.058,.59,.125,.042,'#101820',[.9,1.15,.5]),pS(k*.058,.595,.15,.012,'#FFFFFF')]),pS(0,.535,.15,.022,'#101820'),pT(0,.4,0,.17,.02,'#B31B1B',{flat:1})]]
]);
roomSet('champs',[
  ['throne','Golden throne','furn',[pB(0,.24,0,.6,.4,.5,GOLD,{m:1,r:.03}),pB(0,.46,.02,.5,.07,.42,'#B31B1B',{r:.025}),pB(0,.9,-.21,.58,.9,.1,GOLD,{m:1,r:.04}),pB(0,.9,-.15,.4,.62,.03,'#B31B1B',{r:.08}),...mir(k=>[pB(k*.33,.56,.02,.09,.24,.46,GOLD,{m:1,r:.025}),pS(k*.27,1.4,-.21,.065,GOLD,null,{m:1})]),pS(0,1.44,-.21,.085,'#C8102E',null,{e:.3})],{seat:[0,.5,.05,.42,.36]}],
  ['carpet','Red carpet','rug',[pB(0,.01,0,1.1,.02,1.5,'#B31B1B',{r:.004}),...mir(k=>[pB(k*.5,.022,0,.04,.004,1.46,GOLD,{m:1})])]],
  ['pedestal','Trophy pedestal','furn',[pB(0,.04,0,.5,.08,.4,'#E9EEF3',{r:.01}),pC(0,.4,0,.13,.15,.64,'#F4F7FA'),pB(0,.76,0,.48,.08,.38,'#E9EEF3',{r:.01})],{surf:[[0,.8,0,.44,.34]]}],
  ['cup','Giant champion cup','top',sTrophy(GOLD,'#101820').map(p=>sScale(p,1.9))],
  ['medals','Medal wall','wall',[pB(0,.3,-.01,.82,.5,.02,'#1B2A55',{r:.012}),pC(0,.52,.015,.012,.012,.74,'#C9D1D6',{rz:1.5708,m:1}),...[-.26,0,.26].flatMap((x,i)=>[pB(x,.4,.015,.07,.22,.008,['#C8102E','#2FD0C5','#7B3FE4'][i]),pC(x,.24,.03,.085,.085,.025,['#C9D1D6',GOLD,'#B8763E'][i],{rx:1.5708,m:1}),pX(x,.24,.048,['2','1','3'][i],.07,'#101820')])]],
  ['crown','Crown on a cushion','top',[pS(0,.035,0,.13,'#7B1F8F',[1.1,.35,1]),pC(0,.1,0,.08,.075,.06,GOLD,{m:1}),...[-.065,-.022,.022,.065].map(x=>pK(x,.16,.04,.022,.07,GOLD,{m:1})),...[-.04,0,.04].map((x,i)=>pS(x,.1,.08,.012,['#C8102E','#2F6FD0','#2E9E5B'][i],null,{e:.4}))]],
  ['podium','Winner podium','furn',[pB(0,.24,0,.36,.48,.36,GOLD,{m:1,r:.008}),pB(-.37,.17,0,.36,.34,.36,'#C9D1D6',{m:1,r:.008}),pB(.37,.12,0,.36,.24,.36,'#B8763E',{m:1,r:.008}),pX(0,.28,.19,'1',.16,'#101820'),pX(-.37,.19,.19,'2',.13,'#101820'),pX(.37,.13,.19,'3',.11,'#101820')],{surf:[[0,.48,0,.32,.32]]}],
  ['spot','Stage spotlight','floor',[...mir(k=>[pC(k*.13,.28,0,.014,.014,.62,'#2A3138',{rz:k*.4})]),pC(0,.55,0,.016,.016,.2,'#2A3138'),pC(0,.72,0,.13,.09,.22,'#101820',{rx:1.2}),pS(0,.75,.1,.095,'#FFF6CE',[1,1,.3],{e:1.2})]],
  ['banner','Hall of Champions banner','wall',[pC(0,.7,0,.016,.016,1.16,GOLD,{rz:1.5708,m:1}),pB(0,.42,0,1.05,.52,.02,'#1B2A55',{r:.006}),pS(0,.5,.03,.1,GOLD,[1,1,.2],{m:1}),pX(0,.5,.055,'★',.13,'#1B2A55'),pX(0,.27,.025,'HALL OF CHAMPIONS',.075,GOLD)]],
  ['statue','Champion statue','floor',[pB(0,.12,0,.4,.24,.34,'#4A525A',{r:.012}),...sFigure(GOLD,GOLD,GOLD,'1').map(p=>sMove(sScale(p,2.1),0,.22,0)),pX(0,.12,.18,'MVP',.1,GOLD)]],
  ['fireworks','Fireworks print','wall',sFrame(.7,.52,'#0B1033',GOLD,[...[[-.17,.34,'#FF7A00'],[.15,.36,'#2FD0C5'],[.0,.2,'#F06AA8']].flatMap(([x,y,c])=>[0,1,2,3,4,5,6,7].map(i=>pS(x+Math.cos(i*.785)*.085,y+Math.sin(i*.785)*.085,.035,.014,c,[1,1,.3],{e:1})))],'CHAMP NIGHT')],
  ['goldball','Golden football','top',[pC(0,.02,0,.08,.09,.04,'#101820'),pC(0,.07,0,.01,.01,.07,GOLD,{m:1}),pS(0,.17,0,.075,GOLD,[1.6,.9,.9],{m:1}),pB(0,.24,.0,.09,.008,.008,'#FFFFFF')]]
]);

/* ---------- Christmas things, won with school stars between release and Christmas Eve ---------- */
const XM_ITEMS=[
  ['canes','Candy canes','floor',[pC(0,.025,0,.19,.21,.05,'#2E8B4E'),...[-.09,.09].flatMap((x,i)=>[pC(x,.31,0,.028,.028,.52,'#F4F7FA'),...[.12,.24,.36,.48].map(y=>pT(x,y,0,.029,.012,'#D62839',{flat:1})),pT(x+(i?-.05:.05),.57,0,.05,.028,'#D62839')])]],
  ['wreath','Holiday wreath','wall',[pT(0,.24,0,.19,.06,'#1F6B3A'),pT(0,.24,.02,.16,.035,'#2E8B4E'),...[0,1,2,3,4,5,6].map(i=>pS(Math.cos(i*.9+.3)*.19,.24+Math.sin(i*.9+.3)*.19,.07,.022,i%2?'#D62839':GOLD)),...mir(k=>[pK(k*.07,.05,.08,.04,.13,'#D62839',{rz:k*-1.9})]),pS(0,.05,.08,.032,'#D62839')]],
  ['cocoa','Hot cocoa','top',[pC(0,.006,0,.1,.09,.012,'#F4F7FA'),pC(0,.06,0,.055,.045,.1,'#D62839'),pT(.068,.062,0,.028,.009,'#D62839'),pC(0,.112,0,.049,.049,.006,'#5A3418'),...[-.016,.014,0].map((x,i)=>pS(x,.125,(i-1)*.012,.017,'#FFFFFF')),pX(0,.058,.056,'★',.045,'#FFFFFF')]],
  ['stockings','Stockings','wall',[pC(0,.42,0,.016,.016,.8,'#6B4423',{rz:1.5708}),...[-.24,0,.24].flatMap((x,i)=>{const c=['#D62839','#2E8B4E','#2F6FD0'][i];return[pB(x,.27,0,.11,.2,.05,c,{r:.022}),pB(x+.045,.13,0,.18,.1,.05,c,{r:.042}),pB(x,.39,0,.14,.07,.065,'#F4F7FA',{r:.025})]})]],
  ['lantern','Winter lantern','top',[pB(0,.015,0,.15,.03,.15,'#7A1F2B',{r:.008}),pB(0,.13,0,.11,.2,.11,'#FFE3A0',{e:.8,r:.012}),...mir(k=>[pB(k*.062,.13,.062,.014,.21,.014,'#7A1F2B')]),pK(0,.275,0,.11,.08,'#7A1F2B'),pT(0,.34,0,.03,.007,GOLD,{m:1})]],
  ['snowman','Snowman','floor',[pS(0,.2,0,.22,'#F4F8FF'),pS(0,.49,0,.16,'#F4F8FF'),pS(0,.72,0,.115,'#F4F8FF'),...mir(k=>[pS(k*.04,.75,.103,.015,'#101820'),pC(k*.22,.52,0,.01,.01,.26,'#6B4423',{rz:k*-1.0})]),pK(0,.715,.15,.022,.11,'#FF7A00',{rx:1.5708}),pT(0,.6,0,.115,.032,'#D62839',{flat:1}),pB(.07,.52,.12,.06,.18,.025,'#D62839',{r:.01}),pC(0,.83,0,.13,.13,.022,'#101820'),pC(0,.9,0,.08,.085,.13,'#101820'),...[.52,.45,.38].map(y=>pS(0,y,.158,.014,'#101820'))]],
  ['gingerbread','Gingerbread house','top',[pB(0,.012,0,.38,.024,.26,'#F4F8FF',{r:.008}),pB(0,.11,0,.26,.17,.17,'#B0702E',{r:.008}),pK(0,.265,0,.2,.15,'#8A4A1C',{flat:.7,sides:4}),pB(0,.075,.09,.065,.1,.008,'#7A1F2B',{r:.02}),...mir(k=>[pB(k*.085,.13,.09,.05,.05,.008,'#FFE08A',{e:.6}),pS(k*.14,.05,.11,.028,k<0?'#D62839':'#2E8B4E')]),...[-.1,-.035,.035,.1].map(x=>pS(x,.2,.095,.016,'#FFFFFF')),pS(0,.35,0,.025,'#D62839')]],
  ['nutcracker','Nutcracker','floor',[pC(0,.03,0,.13,.14,.06,'#2E8B4E'),...mir(k=>[pB(k*.045,.16,0,.065,.2,.08,'#101820',{r:.015}),pC(k*.125,.38,0,.026,.026,.22,'#D62839',{rz:k*.12})]),pB(0,.39,0,.19,.26,.12,'#D62839',{r:.025}),pB(0,.275,0,.2,.035,.13,GOLD,{m:1}),...[.44,.39,.34].map(y=>pS(0,y,.064,.014,GOLD,null,{m:1})),pS(0,.6,0,.078,'#F0C8A0'),pB(0,.555,.062,.085,.06,.02,'#F4F7FA'),...mir(k=>[pS(k*.028,.615,.07,.011,'#101820')]),pC(0,.73,0,.075,.08,.16,'#101820'),pB(0,.675,.07,.12,.022,.03,GOLD,{m:1}),pS(0,.83,0,.025,'#D62839')]],
  ['grinch','The Grinch','floor',[...mir(k=>[pS(k*.08,.05,.05,.075,'#7FA83A',[1,.65,1.5]),pC(k*.075,.18,0,.035,.04,.24,'#8FBE42'),pC(k*.2,.38,0,.028,.028,.28,'#8FBE42',{rz:k*.7}),pS(k*.3,.29,0,.045,'#7FA83A'),pK(k*.13,.73,0,.035,.1,'#8FBE42',{rz:k*-.9})]),pS(0,.38,0,.14,'#D62839',[1,1.15,.85]),pB(0,.43,.115,.04,.24,.012,'#F4F8FF'),pT(0,.25,0,.12,.022,'#F4F8FF',{flat:1}),pS(0,.65,0,.145,'#8FBE42',[1.1,.95,.95]),...mir(k=>[pS(k*.052,.67,.125,.038,'#F2E36B',[1,.75,.5]),pS(k*.045,.667,.15,.014,'#B31B1B'),pB(k*.06,.72,.138,.085,.018,.012,'#4F7020',{rz:k*.35})]),pS(0,.625,.15,.024,'#7FA83A',[1.2,.9,1]),pT(0,.605,.128,.055,.007,'#3A5418',{half:1}),pC(0,.755,0,.13,.135,.035,'#F4F8FF'),pK(.03,.85,0,.115,.19,'#D62839',{rz:-.35}),pS(.1,.935,0,.038,'#F4F8FF')]]
];
XM_ITEMS.forEach(([id,name,kind,parts,x])=>mk('x:'+id,name,kind,parts,x));
/* the order and the school stars each one takes (about 700 stars a week wins nearly all of them by Christmas Eve) */
const XMAS_PRIZES=[
  ['room','x:canes',20],['closet','santa',60],['room','x:cocoa',120],['style','pillow:snowman',200],['room','x:wreath',290],['closet','elfhat',380],
  ['room','x:stockings',480],['style','sheets:candy',590],['room','x:lantern',700],['closet','xantlers',810],['room','x:snowman',930],['closet','xsweatr',1060],
  ['room','x:gingerbread',1200],['style','window:northpole',1340],['closet','xsweatg',1500],['room','x:nutcracker',1700],['closet','elfsuit',1920],['room','x:grinch',2200]
];

/* ---------- what is inside the December presents, in order. New things: collectibles, ornaments, the wish list ---------- */
const orn=(id,name,c,art)=>[id,name,'top',[pC(0,.012,0,.06,.07,.024,'#6B4423'),pC(0,.12,-.03,.006,.006,.22,GOLD,{m:1}),pC(0,.225,.0,.006,.006,.07,GOLD,{rx:1.5708,m:1}),...art(c)]];
const GIFTS=[
  ['g:qb','Quarterback action figure','top',sFigure('#0E4D5C','#E9EEF3','#101820','16').map(p=>sScale(p,1.25))],
  ['g:rex','T. rex dinosaur','top',sRex('#3E8E2E','#C9E08A').map(p=>sScale(p,1.2))],
  ['g:fcards','Football cards','top',sCards('#1B2A55','#9A5B33','FOOTBALL')],
  ['g:pcards','Pokémon cards','top',sCards('#2F6FD0','#F2C300','POKEMON')],
  orn('g:globe-orn','Snowflake ornament','#BFE3F7',c=>[pS(0,.17,.03,.055,c,null,{e:.35}),pX(0,.17,.088,'❄',.07,'#FFFFFF')]),
  ['g:wr','Receiver action figure','top',sFigure('#C8102E','#F4F7FA','#C8102E','81').map(p=>sScale(p,1.25))],
  ['g:trike','Triceratops dinosaur','top',sTrike('#8E7AB5').map(p=>sScale(p,1.1))],
  orn('g:ball-orn','Football ornament','#9A5B33',c=>[pS(0,.17,.03,.045,c,[1.6,.95,.95]),pB(0,.2,.075,.07,.008,.006,'#FFFFFF')]),
  ['g:globe','Snow globe','top',[pC(0,.03,0,.085,.1,.06,'#7A1F2B'),pS(0,.15,0,.1,'#CFE8FF',null,{glass:1}),pK(0,.13,0,.045,.11,'#2E8B4E'),pS(0,.2,0,.014,GOLD,null,{e:.8}),...[[-.05,.17],[.05,.12],[.04,.2]].map(([x,y])=>pS(x,y,.05,.008,'#FFFFFF'))]],
  ['closet:jagjersey','Custom Jaguars jersey','closet'],
  ['g:fcards2','Rare football cards','top',sCards('#101820',GOLD,'ALL STARS')],
  orn('g:rocket-orn','Rocket ornament','#E9EEF3',c=>[pC(0,.16,.03,.024,.026,.08,c),pK(0,.225,.03,.024,.045,'#D62839'),pK(0,.1,.03,.018,.035,'#FF7A00',{rz:3.1416,e:.8})]),
  ['g:lb','Linebacker action figure','top',sFigure('#101820','#8A8F96','#0E4D5C','54').map(p=>sScale(p,1.25))],
  ['g:penguin','Penguin plush','top',[pS(0,.09,0,.08,'#1C2128',[1,1.15,.9]),pS(0,.075,.03,.062,'#F4F7FA',[.9,1.1,.8]),pS(0,.2,0,.058,'#1C2128'),...mir(k=>[pS(k*.022,.21,.05,.01,'#FFFFFF'),pS(k*.04,.012,.04,.025,'#FF7A00',[1,.45,1.4])]),pK(0,.19,.07,.016,.045,'#FF7A00',{rx:1.5708}),pT(0,.15,0,.05,.016,'#D62839',{flat:1})]],
  ['g:spino','Spinosaurus dinosaur','top',sSpino('#2F7FA8','#E5671B').map(p=>sScale(p,1.2))],
  orn('g:candy-orn','Candy ornament','#F06AA8',c=>[pT(0,.17,.03,.035,.02,c),pS(0,.17,.03,.018,'#FFFFFF')]),
  ['g:pcards2','Shiny Pokémon cards','top',sCards('#7B3FE4','#2FD0C5','POKEMON')],
  ['g:train','Toy train','top',[pB(-.07,.07,0,.14,.07,.08,'#D62839',{r:.012}),pB(-.115,.135,0,.055,.06,.075,'#1B2A55',{r:.008}),pC(-.035,.135,0,.016,.022,.06,'#101820'),pB(.09,.06,0,.12,.05,.075,'#2E8B4E',{r:.008}),...[-.11,-.03,.055,.125].map(x=>pC(x,.025,.045,.025,.025,.018,'#101820',{rx:1.5708}))]],
  orn('g:star-orn','Golden star ornament',GOLD,c=>[pS(0,.17,.03,.05,c,[1,1,.5],{m:1}),pX(0,.17,.065,'★',.09,'#FFF3B0')]),
  ['g:scooter','Electric scooter','floor',[...mir(k=>[pC(k*.31,.11,0,.11,.11,.07,'#101820',{rx:1.5708}),pC(k*.31,.11,.042,.045,.045,.012,'#C9D1D6',{rx:1.5708,m:1})]),pB(-.03,.14,0,.52,.055,.17,'#2A3138',{r:.02}),pB(-.04,.17,0,.42,.012,.14,'#2FD0C5'),pC(.29,.52,0,.022,.022,.8,'#C9D1D6',{rz:.08,m:1}),pC(.255,.93,0,.018,.018,.34,'#101820',{rx:1.5708}),pB(.25,.9,.03,.07,.05,.05,'#101820'),pS(.28,.86,.065,.018,'#FFF6CE',null,{e:1.2}),pB(-.31,.235,0,.17,.022,.12,'#D62839',{rz:.12})]],
  ['g:car','Race car model','top',[pB(0,.06,0,.24,.045,.11,'#D62839',{r:.018}),pB(-.02,.1,0,.1,.045,.09,'#101820',{r:.02}),pB(-.115,.105,0,.025,.03,.13,'#D62839'),...mir(k=>[pC(k*.08,.035,.06,.034,.034,.022,'#101820',{rx:1.5708}),pS(k*.08,.035,.075,.012,'#C9D1D6')]),pX(.03,.062,.058,'7',.04,'#FFFFFF')]],
  ['g:brach','Brachiosaurus dinosaur','top',sBracchio('#7C9A4A')],
  ['g:music','Music box','top',[pB(0,.05,0,.22,.1,.15,'#7A1F2B',{r:.014}),pB(0,.15,-.07,.22,.12,.014,'#7A1F2B',{rz:0}),pB(0,.103,0,.19,.008,.12,'#F3E7C7'),pK(0,.16,0,.03,.09,'#2E8B4E'),pS(0,.215,0,.012,GOLD,null,{e:.8}),pS(.085,.05,.082,.016,GOLD,null,{m:1})]],
  orn('g:angel-orn','Angel ornament','#FFF3E0',c=>[pK(0,.15,.03,.035,.08,c),pS(0,.205,.03,.024,'#F0C8A0'),...mir(k=>[pS(k*.045,.17,.02,.03,'#FFFFFF',[1,1.3,.35],{e:.3})]),pT(0,.24,.03,.022,.005,GOLD,{flat:1,m:1})])
];
GIFTS.forEach(([id,name,kind,parts])=>{if(kind!=='closet')mk(id,name,kind,parts)});

/* ---------- tree decorations, won by finishing school missions during the season ---------- */
const TREE_DECOR=[
  ['lt_warm','Warm white lights','lights',['#FFF1C4']],['or_red','Red ornaments','balls',['#D62839']],['gl_gold','Gold garland','garland',['#E8B923']],['or_blue','Blue ornaments','balls',['#2F6FD0']],
  ['tp_star','Gold star topper','star',['#FFD84D']],['or_cane','Candy cane ornaments','canes',['#D62839','#F4F7FA']],['lt_rain','Rainbow lights','lights',['#FF5A5A','#FFD24D','#4DE08A','#4DA3FF']],
  ['or_ball','Football ornaments','footballs',['#9A5B33']],['bw_red','Red bows','bows',['#D62839']],['or_snow','Snowflake ornaments','flakes',['#E6F4FF']],['gl_pop','Popcorn garland','garland',['#FFF3D0']],
  ['or_gold','Gold ornaments','balls',['#E8B923']],['sk_red','Tree skirt','skirt',['#B31B1B']],['or_dino','Dino ornaments','dinos',['#3CB878']],['gl_silver','Silver tinsel','garland',['#D5DEE8']],
  ['or_bell','Silver bells','bells',['#C9D1D6']],['lt_ice','Ice blue lights','lights',['#8FD8FF','#FFFFFF']],['or_teal','Teal ornaments','balls',['#0E9AA7']]
];

/* ---------- moving a part (used to build bigger or higher versions of a shape) ---------- */
function sScale(p,k){
  const q=p.slice();q[1]*=k;q[2]*=k;q[3]*=k;
  if(q[0]==='b'){q[4]*=k;q[5]*=k;q[6]*=k;if(q[8]&&q[8].r)q[8]=Object.assign({},q[8],{r:q[8].r*k})}
  else if(q[0]==='c'){q[4]*=k;q[5]*=k;q[6]*=k}
  else if(q[0]==='s')q[4]*=k;
  else if(q[0]==='k'){q[4]*=k;q[5]*=k}
  else if(q[0]==='t'){q[4]*=k;q[5]*=k}
  else if(q[0]==='x')q[5]*=k;
  return q;
}
function sMove(p,x,y,z){const q=p.slice();q[1]+=x;q[2]+=y;q[3]+=z;return q}

/* ---------- size of a thing from its solids ---------- */
function partsBox(parts){
  let x0=9,x1=-9,y0=9,y1=-9,z0=9,z1=-9;
  parts.forEach(p=>{
    const[t,x,y,z]=p;let w,h,d,rz=0;
    if(t==='b'){w=p[4];h=p[5];d=p[6];rz=(p[8]||{}).rz||0}
    else if(t==='c'){const r=Math.max(p[4],p[5]),o=p[8]||{};w=2*r;h=p[6];d=2*r;rz=o.rz||0;if(o.rx>1){h=2*r;d=p[6]}}
    else if(t==='s'){const s=p[6];w=2*p[4]*s[0];h=2*p[4]*s[1];d=2*p[4]*s[2];rz=(p[7]||{}).rz||0}
    else if(t==='k'){w=2*p[4];h=p[5];d=2*p[4];const o=p[7]||{};rz=o.rz||0;if(o.rx>1){h=2*p[4];d=p[5]}}
    else if(t==='t'){const o=p[7]||{};w=2*(p[4]+p[5]);h=o.flat?2*p[5]:w;d=o.flat?w:2*p[5]}
    else{w=p[4].length*p[5]*.62;h=p[5];d=.01}
    const c=Math.abs(Math.cos(rz)),s=Math.abs(Math.sin(rz)),ww=w*c+h*s,hh=w*s+h*c;
    x0=Math.min(x0,x-ww/2);x1=Math.max(x1,x+ww/2);y0=Math.min(y0,y-hh/2);y1=Math.max(y1,y+hh/2);z0=Math.min(z0,z-d/2);z1=Math.max(z1,z+d/2);
  });
  return{x0,x1,y0,y1,z0,z1,w:x1-x0,h:y1-y0,d:z1-z0};
}
/* ---------- the same solids drawn from the front, 100 units to the meter, y up ---------- */
function partsSvg(parts,gold){
  const n=v=>(v*100).toFixed(1),col=c=>gold?(parseInt(c.slice(1,3),16)>200?'#FFE9A0':'#D9A920'):c;
  return parts.map((p,i)=>[p,i]).sort((a,b)=>(a[0][3]-((a[0][0]==='b'&&(a[0][8]||{}).under)?.5:0))-(b[0][3]-((b[0][0]==='b'&&(b[0][8]||{}).under)?.5:0))||a[1]-b[1]).map(([p])=>{
    const[t,x,y]=p;
    if(t==='x')return`<text x="${n(x)}" y="${n(-y+p[5]*.36)}" text-anchor="middle" style="fill:${p[6]};font:800 ${n(p[5])}px Inter,system-ui,sans-serif">${p[4]}</text>`;
    const o=t==='b'||t==='c'?p[8]||{}:p[7]||{},rz=o.rz||0,rot=rz?` transform="rotate(${(-rz*57.3).toFixed(1)} ${n(x)} ${n(-y)})"`:'';
    if(t==='b'){const f=col(p[7]);return`<rect x="${n(x-p[4]/2)}" y="${n(-y-p[5]/2)}" width="${n(p[4])}" height="${n(p[5])}" rx="${n(o.r||0)}" fill="${f}" ${o.glass?'opacity=".4"':'stroke="rgba(0,0,0,.18)" stroke-width=".5"'}${rot}/>`}
    if(t==='c'){const f=col(p[7]);if(o.rx>1)return`<circle cx="${n(x)}" cy="${n(-y)}" r="${n(p[4])}" fill="${f}" stroke="rgba(0,0,0,.2)" stroke-width=".5"/>`;
      return`<path d="M${n(x-p[4])} ${n(-y-p[6]/2)}H${n(x+p[4])}L${n(x+p[5])} ${n(-y+p[6]/2)}H${n(x-p[5])}Z" fill="${f}" stroke="rgba(0,0,0,.18)" stroke-width=".5"${rot}/>`}
    if(t==='s'){const f=col(p[5]),s=p[6];return`<ellipse cx="${n(x)}" cy="${n(-y)}" rx="${n(p[4]*s[0])}" ry="${n(p[4]*s[1])}" fill="${f}" ${o.glass?'opacity=".4"':'stroke="rgba(0,0,0,.14)" stroke-width=".4"'}${rot}/>`}
    if(t==='k'){const f=col(p[6]);if(o.rx>1)return`<circle cx="${n(x)}" cy="${n(-y)}" r="${n(p[4])}" fill="${f}"/>`;
      return`<path d="M${n(x)} ${n(-y-p[5]/2)}L${n(x+p[4])} ${n(-y+p[5]/2)}H${n(x-p[4])}Z" fill="${f}" stroke="rgba(0,0,0,.18)" stroke-width=".5"${rot}/>`}
    if(t==='t'){const f=col(p[6]);if(o.half)return`<path d="M${n(x-p[4])} ${n(-y)}A${n(p[4])} ${n(p[4])} 0 0 0 ${n(x+p[4])} ${n(-y)}" fill="none" stroke="${f}" stroke-width="${n(p[5]*2)}" stroke-linecap="round"/>`;
      return`<ellipse cx="${n(x)}" cy="${n(-y)}" rx="${n(p[4])}" ry="${n(o.flat?p[4]*.22:p[4])}" fill="none" stroke="${f}" stroke-width="${n(p[5]*2)}"/>`}
    return'';
  }).join('');
}
