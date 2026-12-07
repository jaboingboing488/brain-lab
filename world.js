/* ===== Emmett's world: rooms, things that move, a storage drawer, Christmas =====
   Every thing in a room is one object with a place (x, y, z in meters, the middle of its bottom edge), the room it is in
   and what it rests on. Nothing is saved until something is moved: the starting places come from the room he already had.
   Changes are kept in avatar.room.put ("room|x|y|z|on|time"), room colors in avatar.room.look, hung tree decorations in
   avatar.room.trim and opened surprises in avatar.room.gifts. The 3D room and the flat room draw the same objects. */
'use strict';

/* ---------- the calendar: Christmas season and the room schedule ---------- */
const NEW_FROM=Date.parse('2026-11-29T00:00:00-05:00');   /* rooms count the stars earned from this day on */
const JAN_ROOM=Date.parse('2027-01-01T00:00:00-05:00');
const ROOM_STEP=7200,PRIZE_OFF=[0,0,650,1300,1950,2600,3250,3900,4550,5200,5850,6500],GOLD_FROM=50000,GOLD_STEP=5000;
const ymd=ts=>{const d=etDate(ts);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const today=()=>ymd(nowMs());
/* the day after Thanksgiving (the first season started on the day this was built) */
function seasonStart(y){if(y===2026)return'2026-11-28';const thu=1+((11-new Date(y,10,1).getDay())%7)+21;return`${y}-11-${String(thu+1).padStart(2,'0')}`}
const seasonYears=()=>{const y=etNow().getFullYear(),out=[];for(let k=2026;k<=y;k++)out.push(k);return out};
const xmasWin=()=>{const t=today(),y=+t.slice(0,4);return t>=seasonStart(y)&&t<=`${y}-12-24`};     /* things can be won */
const xmasTreeUp=()=>{const t=today(),y=+t.slice(0,4);return t>=seasonStart(y)&&t<=`${y}-12-31`};   /* the tree is up */
const WMEMO={key:'',v:{}};
function memo(k,fn){const sig=S.sessions.length+'|'+(S.sessions[0]&&S.sessions[0].ts)+'|'+today();if(WMEMO.key!==sig){WMEMO.key=sig;WMEMO.v={}}return k in WMEMO.v?WMEMO.v[k]:(WMEMO.v[k]=fn())}
const seasonSessions=y=>S.sessions.filter(s=>{const d=ymd(s.ts);return d>=seasonStart(y)&&d<=`${y}-12-24`&&SCHOOL.includes(subjOf(s))});
const xmasStars=y=>memo('xs'+y,()=>starsFrom(seasonSessions(y),SCHOOL));
const xmasBest=()=>Math.max(0,...seasonYears().map(xmasStars));
const xmasHas=n=>xmasBest()>=n;
const decorCount=()=>memo('dc',()=>Math.max(0,...seasonYears().map(y=>seasonSessions(y).length)));
const decorWon=()=>TREE_DECOR.filter((d,i)=>decorCount()>=1+2*i);
/* a present for every December day (1 to 24) on which Today's Mission was finished */
function presentDays(y){return memo('pd'+y,()=>{
  const by={};S.sessions.forEach(s=>{const d=ymd(s.ts);if(d>=`${y}-12-01`&&d<=`${y}-12-24`)(by[d]=by[d]||new Set()).add(subjOf(s))});
  return Object.keys(by).filter(d=>playbookDone(by[d])).sort()})}
const allPresents=()=>seasonYears().flatMap(y=>presentDays(y).map((day,i)=>({day,i,y,gift:GIFTS[i%GIFTS.length]})));
const giftList=()=>(getAv().room.gifts)||[];
const presReady=day=>today()>=day.slice(0,4)+'-12-25';
const presOpened=p=>giftList().includes('xp:'+p.day);
const giftOwned=id=>allPresents().some(p=>p.gift[0]===id&&presOpened(p));

/* rooms: Jan 1 for everyone, then one about every 7,200 new stars */
const bonusBefore=ts=>nflInfo(nflSess().filter(s=>s.ts<ts)).bonus;
const starsBefore=ts=>memo('sb'+ts,()=>starsFrom(S.sessions.filter(s=>s.ts<ts))+bonusBefore(ts));
const roomBase=()=>starsBefore(NEW_FROM);
const roomById=id=>ROOMS.find(r=>r.id===id)||ROOMS[0];
const roomAt=r=>r.n?roomBase()+ROOM_STEP*r.n:0;
const roomOpen=r=>r.id==='home'||(r.jan?nowMs()>=JAN_ROOM:worldStars()>=roomAt(r));
const openRooms=()=>ROOMS.filter(roomOpen);
const curRoom=()=>{const r=roomById(S.room||'home');return roomOpen(r)?r.id:'home'};
const nextRoom=()=>ROOMS.find(r=>!roomOpen(r));
const prizeAt=(r,i)=>(r.jan?starsBefore(JAN_ROOM):roomAt(r))+PRIZE_OFF[i];
const allRoomPrizes=()=>ROOMS.filter(r=>ROOM_PRIZES[r.id]).flatMap(r=>ROOM_PRIZES[r.id].map((id,i)=>({id,room:r,i})));
const roomPrizeOwned=p=>roomOpen(p.room)&&worldStars()>=prizeAt(p.room,p.i);
const goldAt=k=>roomBase()+GOLD_FROM+GOLD_STEP*(k-1);
const goldWon=()=>Math.max(0,Math.floor((worldStars()-roomBase()-GOLD_FROM)/GOLD_STEP)+1);
const goldBase=k=>{const l=allRoomPrizes();return l[(k-1)%l.length].id};

/* ---------- new things in the closet and new room colors ---------- */
const XMAS_AT=Object.fromEntries(XMAS_PRIZES.map(([t,id,n])=>[id,n]));
Object.assign(HAT,{
  santa:()=>PP('M29 50Q34 14 68 12Q92 14 100 40Q90 30 82 34Q90 42 91 50Z','#D62839')+RR(26,45,68,12,'#F4F8FF',6)+`<circle cx="100" cy="42" r="7" fill="#F4F8FF"/>`,
  elfh:()=>PP('M30 50Q40 8 74 8Q98 12 104 34L90 30L90 50Z','#2E8B4E')+PP('M26 46L36 56L46 47L56 57L66 47L76 57L86 47L94 55L94 45Q60 34 26 46Z','#D62839')+`<circle cx="104" cy="36" r="5" fill="#E8B923"/>`,
  xantlers:()=>mirrorSvg(`<path d="M44 34Q30 22 28 2M34 20Q24 18 18 10M30 12Q34 6 40 4" fill="none" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>`)+PP('M29 48Q60 30 91 48L91 52Q60 38 29 52Z','#5A3A1C')+`<circle cx="60" cy="39" r="5" fill="#D62839"/>`
});
function mirrorSvg(a){return a+`<g transform="translate(120 0) scale(-1 1)">${a}</g>`}
const TOPART='M18 130C20 100 38 92 60 92C82 92 100 100 102 130Z';
const sweater=(c,c2,motif)=>()=>`<path d="${TOPART}" fill="${c}"/><path d="M20 106L28 100L36 106L44 100L52 106L60 100L68 106L76 100L84 106L92 100L100 106" fill="none" stroke="#F4F8FF" stroke-width="2.4"/><path d="M19 124H101" stroke="${c2}" stroke-width="5"/><path d="M19 119H101" stroke="#F4F8FF" stroke-width="1.6" stroke-dasharray="3 3"/>${motif}<path d="M46 93Q60 106 74 93" fill="none" stroke="${c2}" stroke-width="4.4" stroke-linecap="round"/>`;
const NEW_CLOSET=[
  ['santa','head','Santa hat',{s:'santa'}],['elfhat','head','Elf hat',{s:'elfh'}],['xantlers','head','Reindeer antlers',{s:'xantlers'}],
  ['xsweatr','top','Red Christmas sweater',{c1:'#C8102E',art:sweater('#C8102E','#1F6B3A','<path d="M60 105L66 112H63L69 118H51L57 112H54Z" fill="#2E9E5B"/><path d="M58.5 118H61.5V121H58.5Z" fill="#8A5A33"/><circle cx="60" cy="104" r="2" fill="#E8B923"/>')}],
  ['xsweatg','top','Green reindeer sweater',{c1:'#1F6B3A',art:sweater('#1F6B3A','#C8102E','<circle cx="60" cy="114" r="6.4" fill="#B8864B"/><path d="M55 109Q50 104 51 99M53 104H48M65 109Q70 104 69 99M67 104H72" fill="none" stroke="#F3E4C8" stroke-width="1.8"/><circle cx="60" cy="116" r="2.2" fill="#D62839"/><circle cx="57.6" cy="112" r="1" fill="#101820"/><circle cx="62.4" cy="112" r="1" fill="#101820"/>')}],
  ['elfsuit','top','Elf outfit',{c1:'#2E8B4E',art:()=>`<path d="${TOPART}" fill="#2E8B4E"/><path d="M36 95L42 108L50 98L60 112L70 98L78 108L84 95Q72 90 60 93Q48 90 36 95Z" fill="#D62839"/><circle cx="42" cy="109" r="2.2" fill="#E8B923"/><circle cx="60" cy="113" r="2.2" fill="#E8B923"/><circle cx="78" cy="109" r="2.2" fill="#E8B923"/><rect x="18" y="119" width="84" height="6" fill="#101820"/><rect x="53" y="117.6" width="14" height="9" rx="1.5" fill="none" stroke="#E8B923" stroke-width="2.4"/>`}],
  ['jagjersey','top','Custom Jaguars jersey',{c1:'#006778',gift:'closet:jagjersey',art:()=>`<path d="${TOPART}" fill="#006778"/><path d="M20 108C25 98 34 94 44 93M100 108C95 98 86 94 76 93" fill="none" stroke="#D7A22A" stroke-width="4"/><path d="M19.5 115C24 106 30 101 38 98M100.5 115C96 106 90 101 82 98" fill="none" stroke="#101820" stroke-width="2.6"/><path d="M46 93L60 107L74 93" fill="none" stroke="#101820" stroke-width="3.6"/><text x="60" y="112" text-anchor="middle" style="fill:#D7A22A;font:800 7.5px Inter,system-ui,sans-serif">EMMETT</text><text x="60" y="127" text-anchor="middle" style="fill:#fff;font:800 17px Inter,system-ui,sans-serif;paint-order:stroke;stroke:#101820;stroke-width:2px">10</text>`}]
];
NEW_CLOSET.forEach(([id,slot,name,g])=>{WGEN[id]=Object.assign({id,name,slot,c1:'#D62839',c2:'#F4F8FF'},g);const it={id,slot,name,at:0};if(g.gift)it.gift=g.gift;else it.xmas=XMAS_AT[id];ITEMS.push(it)});
const _genTopArt=genTopArt;genTopArt=function(sp){return sp.art?sp.art():_genTopArt(sp)};

const XSTYLE=[['window','northpole','North Pole view'],['sheets','candy','Candy cane sheets','#D62839'],['pillow','snowman','Snowman pillow','#F4F8FF']];
XSTYLE.forEach(([slot,id,name,c])=>ROOMSLOTS[slot][1].push({id,name,c,xmas:XMAS_AT[slot+':'+id]||XMAS_AT[id]}));
XMAS_PRIZES.forEach(([t,id,n])=>{if(t==='style'){const[slot,o]=id.split(':'),x=ROOMSLOTS[slot][1].find(q=>q.id===o);if(x)x.xmas=n}});
const _sheetArt=sheetArt;sheetArt=function(id,c){if(id!=='candy')return _sheetArt(id,c);let s=_sheetArt('white','#F4F8FF'),p='';for(let i=0;i<9;i++)p+=`<path d="M${132+i*20} 150h9l-22 48h-9Z" fill="#D62839"/>`;return s+`<clipPath id="candyclip"><rect x="128" y="150" width="168" height="48" rx="8"/></clipPath><g clip-path="url(#candyclip)">${p}</g>`};
const _pillowArt=pillowArt;pillowArt=function(id){if(id!=='snowman')return _pillowArt(id);return[170,254].map(x=>`<g transform="translate(${x} 138)"><ellipse rx="24" ry="15" fill="#F4F8FF" stroke="rgba(0,0,0,.2)"/><circle cx="-7" cy="-4" r="2" fill="#101820"/><circle cx="7" cy="-4" r="2" fill="#101820"/><path d="M0 0L13 4L0 5Z" fill="#FF7A00"/><path d="M-8 6Q0 12 8 6" fill="none" stroke="#101820" stroke-width="1.4" stroke-dasharray="1 2.4" stroke-linecap="round"/><path d="M-20 9Q0 18 20 9" fill="none" stroke="#D62839" stroke-width="4"/></g>`).join('')};

/* ---------- the things ---------- */
const BZw=-2.2,RXL=-3.9,RXR=4.5;
const SILLS={x:1.45,y:.8225,z:BZw+.1,w:.98,d:.16};
/* furniture everybody has: where it starts and what can rest on it [dx, height, dz, width, depth] */
const FURN={
  'f:closet':{name:'Closet',def:[-3.5,0,BZw+.32],hw:.34,hd:.31,h:1.85,surf:[[0,1.76,0,.6,.5]]},
  'f:bookshelf':{name:'Bookshelf',def:[-2.45,0,BZw+.2],hw:.28,hd:.16,h:1.58,surf:[[0,1.565,0,.5,.26],[0,1.185,.02,.48,.22],[0,.045,.02,.48,.22]]},
  'f:bed':{name:'Bed',def:[-.25,0,BZw+1.1],hw:.9,hd:1.05,h:1.4,surf:[[0,.72,.35,1.6,1.3]],bed:1},
  'f:dresser':{name:'Dresser',def:[1.45,0,BZw+.27],hw:.47,hd:.25,h:.7,surf:[[0,.7,0,.9,.46]]},
  'f:desk':{name:'Desk',def:[2.82,0,BZw+.33],hw:.53,hd:.29,h:.73,surf:[[0,.7225,0,1.0,.54]]},
  'f:rack':{name:'Coat hooks',def:[-2.94,1.34,BZw+.07],hw:.2,hd:.05,h:.06,wall:1}
};
const SLOTS={/* slot: [kind, name, start x,y,z, half width, half depth, height, extras] */
  rug:['rug','rug',[-.2,0,.15],1.05,.6,.03],
  lamp:['top','lamp',[3.2,.7225,BZw+.2],.12,.12,.45,{on:'f:desk'}],
  deskA:['top','',[2.5,.7225,BZw+.42],.12,.1,.22,{on:'f:desk'}],
  deskB:['top','',[2.88,.7225,BZw+.42],.1,.1,.24,{on:'f:desk'}],
  laundry:['floor','laundry bin',[-2.97,0,BZw+.45],.22,.22,.65],
  pack:['wall','backpack',[-2.94,.91,BZw+.14],.14,.07,.4,{on:'f:rack'}],
  globe:['top','globe',[1.45,.7,BZw+.27],.14,.14,.34,{on:'f:dresser'}],
  telescope:['floor','telescope',[.7,0,BZw+.62],.3,.2,1.2],
  beanbag:['floor','bean bag',[-2.9,0,.8],.5,.45,.7,{seat:[0,.55,.05,.6,.5]}],
  hoop:['wall','hoop',[-3.5,.78,BZw+.65],.26,.02,.55,{on:'f:closet'}],
  shelf:['wall','shelf',[2.64,1.68,BZw+.08],.42,.08,.35],
  tv:['wall','',[3.55,1.46,BZw],.38,.04,.5],
  arcade:['floor','arcade',[3.7,0,BZw+.28],.31,.26,1.35],
  floorA:['floor','',[2.1,0,1.2],.62,.35,.45],
  rack2:['wall','blaster rack',[-3.5,2.02,BZw+.03],.4,.12,.45],
  bigposter:['wall','',null,.42,.02,1.15],
  calendar:['wall','',null,.45,.02,.6],
  banner:['wall','',null,2.1,.02,.5],
  ceiling:['ceil','',null,.4,.02,.4],
  board:['wall','',null,.44,.02,.62],
  headwall:['wall','',null,.55,.02,.5],
  sill:['top','',[1.45,.8225,BZw+.1],.15,.07,.3,{on:'sill'}],
  bedtop:['top','',[-.25,.72,BZw+1.85],.2,.15,.35,{on:'f:bed'}],
  chair:['floor','chair',[2.4,0,-.95],.3,.3,.75,{seat:[0,.45,.05,.4,.3]}]
};
const CARD_SLOTS=['bigposter','calendar','banner','ceiling','board','headwall','sill','bedtop','chair'];
const SHELF3D=['trophies','books','comics','builds','belts','fossils'];
const POSTER_DEF={p4:-1.0,p1:-.5,p2:0,p3:.5};
const optOf=(slot,id)=>{const sl=ROOMSLOTS[slot==='poster'?'p1':slot];return sl&&sl[1].find(o=>o.id===id)};
const slotOwned=(slot,id,cfg,won)=>{const o=optOf(slot,id);if(!o)return false;if(slot==='poster'?['p1','p2','p3','p4'].some(k=>cfg[k]===id):cfg[slot]===id)return true;return won(o)};

/* ----- flat artwork of the things the room always had, drawn where it always drew them ----- */
let MEASURE=null;const BOXES={};
function svgBox(key,art){
  if(BOXES[key])return BOXES[key];
  if(!MEASURE){MEASURE=document.createElementNS('http://www.w3.org/2000/svg','svg');MEASURE.setAttribute('width','800');MEASURE.setAttribute('height','400');MEASURE.setAttribute('aria-hidden','true');MEASURE.style.cssText='position:fixed;left:-3000px;top:0;visibility:hidden';document.body.appendChild(MEASURE)}
  MEASURE.innerHTML=`<g>${art.replace(/ filter="url\(#[^)]*\)"/g,'')}</g>`;
  let b={x:0,y:0,width:10,height:10};try{b=MEASURE.firstChild.getBBox()}catch(e){}
  MEASURE.innerHTML='';
  if(!(b.width>0))return{x:0,y:0,w:10,h:10};
  return BOXES[key]={x:b.x-1,y:b.y-1,w:b.width+2,h:b.height+2};
}
const SH=178;
const inSH=a=>a?`<g transform="translate(${SH} 0)">${a}</g>`:'';
function pieceArt(slot,id,c){
  const T=158,one=Object.assign({},c,{[slot]:id});
  switch(slot){
    case'rug':return inSH(rugArt(id));
    case'lamp':return inSH(`<g transform="translate(-4 ${T-178})">${lampArt(id)}</g>`);
    case'deskA':return inSH(`<g transform="translate(-2 ${T-178})">${deskAArt(id)}</g>`);
    case'deskB':return inSH(`<g transform="translate(8 ${T-178})">${deskBArt(id)}</g>`);
    case'laundry':return laundryArt(id);
    case'pack':return packArt(id);
    case'beanbag':{const bc=BEANC[id]||'#0A7E8C';return EL(52,300,34,12,'rgba(0,0,0,.22)')+PP('M18 298C16 270 34 258 52 258C72 258 88 272 86 298C80 306 24 306 18 298Z',bc)+PP('M30 270Q50 262 70 272','none','stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none"')+(id==='ball'?`<path d="M52 266V292M46 272H58M46 279H58M46 286H58" stroke="#fff" stroke-width="2"/>`:'')}
    case'hoop':{const hc=id==='blue'?'#2F7FD0':'#C8102E';return RR(66,76,4,30,'#555',1)+RR(20,78,44,32,'#fff',2,`stroke="${hc}" stroke-width="2"`)+RR(33,92,18,14,'none',0,`stroke="${hc}" stroke-width="2"`)+`<ellipse cx="42" cy="114" rx="11" ry="3.4" fill="none" stroke="#FF7A00" stroke-width="2.4"/><path d="M32 115L36 132M52 115L48 132M42 117V134M36 132Q42 136 48 132" fill="none" stroke="#fff" stroke-width="1.2"/>`}
    case'globe':{const sea=id==='gold'?'#D9B77A':id==='glow'?'#12306B':'#3E86D6',land=id==='gold'?'#8A5A33':id==='glow'?'#2FD0C5':'#6DBF5B',stand=id==='gold'?'url(#ag-gold)':'#555';
      return inSH(RR(335,160,14,4,stand,1)+RR(341,150,2,10,stand)+`<path d="M328 130A15 15 0 0 0 352 150" fill="none" stroke="#B9854F" stroke-width="2"/><circle cx="342" cy="138" r="14" fill="${sea}"/><path d="M334 130Q340 126 344 132Q340 138 346 142Q338 148 336 140Z" fill="${land}"/><path d="M345 128Q352 130 350 136Z" fill="${land}"/>`)}
    case'telescope':{const tc=id==='brass'?['url(#ag-gold)','#6B4423','#8A5A33']:id==='black'?['#2A3138','#1A1F24','#C8102E']:['#E9EEF3','#555','#0A7E8C'];
      return inSH(`<path d="M418 172L404 224M418 172L432 224M418 172V224" stroke="${tc[1]}" stroke-width="3" stroke-linecap="round"/><circle cx="418" cy="170" r="4" fill="#333"/><g transform="translate(418 170) rotate(-42)">${RR(-6,-52,12,56,tc[0],3,'stroke="#9AA3AB"')}${RR(-7,-52,14,6,tc[2],2)}${RR(-7,-30,14,3,'#D7A22A')}${RR(-3,2,6,10,'#555',2)}</g>`)}
    case'tv':return inSH(`<g transform="translate(8 0)">${tvArt(id)}</g>`);
    case'arcade':return inSH(`<g transform="translate(8 0)">${arcadeArt(id)}</g>`);
    case'floorA':return inSH(floorArt(id));
    case'rack2':return`<g transform="translate(0 -14)">${rackArt(id)}</g>`;
    case'shelf':return inSH(shelfDraw(one,(c.critters||[]).slice(-12).slice(9)));
    case'bigposter':return inSH(bigPosterArt(id));
    case'calendar':return inSH(calArt(id));
    case'banner':return inSH(bannerArt(id));
    case'ceiling':return inSH(ceilingArt(id));
    case'board':return inSH(boardArt(id));
    case'headwall':return inSH(`<g transform="translate(90.6 17) scale(.72)">${headwallArt(id)}</g>`);
    case'sill':return inSH(`<g transform="translate(357 132) scale(1.5) translate(-357 -132)">${sillArt(id)}</g>`);
    case'bedtop':return inSH(`<g transform="translate(212 158) scale(1.35) translate(-212 -158)">${bedtopArt(id)}</g>`);
    case'chair':return inSH(chairArt(id));
  }
  return'';
}
const WOOD=c=>c;
function furnArt(key,c){
  const wood=x=>x;
  if(key==='f:closet'){const dcol=DOORC[c.door]||DOORC.wood,dl=lum(dcol)>.6;
    return`<g>`+RR(8,62,66,164,shade(dcol,.72),3)+RR(14,68,54,152,wood(dcol),2)+`<path d="M41 68V220" stroke="${shade(dcol,.6)}" stroke-width="3"/>`+[[18,82,20,60],[44,82,20,60],[18,150,20,56],[44,150,20,56]].map(([x,y,w,h])=>RR(x,y,w,h,'rgba(0,0,0,.09)',2)+`<path d="M${x+1} ${y+h-1}V${y+1}H${x+w-1}" fill="none" stroke="rgba(255,255,255,${dl?.7:.28})" stroke-width="1"/>`).join('')+`<circle cx="36" cy="146" r="3" fill="#E8B923"/><circle cx="46" cy="146" r="3" fill="#E8B923"/></g>`+RR(12,48,58,14,'#6B4423',5,'stroke="rgba(0,0,0,.25)"')+`<text x="41" y="58.4" text-anchor="middle" style="fill:#fff;font:800 9px Inter,system-ui,sans-serif;letter-spacing:1.4px">CLOSET</text>`}
  if(key==='f:rack'){const rc=RACKC[c.rack]||RACKC.wood;return RR(76,84,40,8,rc,2)+[84,94,106].map(x=>`<circle cx="${x}" cy="88" r="2.4" fill="#E9EEF3" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>`).join('')}
  if(key==='f:bookshelf'){const all=(c.critters||[]).slice(-12);return inSH(bookshelfArt(c.bookshelf||'wood',all.slice(0,9)))}
  if(key==='f:bed'){const fc=FRAMEC[c.bedframe]||FRAMEC.wood,sheet=roomOpt('sheets',c.sheets);
    return inSH(EL(212,232,98,7,'rgba(0,0,0,.25)')+PP('M126 156V104Q126 92 138 92H286Q298 92 298 104V156Z',fc)+RR(134,100,156,50,'rgba(0,0,0,.14)',6)+RR(126,196,14,34,shade(fc,.8))+RR(284,196,14,34,shade(fc,.8))+RR(124,194,176,14,fc,3)+sheetArt(sheet.id,sheet.c)+RR(128,148,168,52,'rgba(0,0,0,.05)',8)+pillowArt(c.pillow))}
  if(key==='f:dresser'){const dc=roomOpt('dresser',c.dresser).c,knob=lum(dc)>.6?'#555':'#E8B923';
    return inSH(RR(314,168,86,56,dc,3,'stroke="rgba(0,0,0,.25)"')+RR(310,164,94,8,shade(dc,.85),3)+RR(310,164,94,2.4,'rgba(255,255,255,.5)',1.2)+[0,1,2].map(i=>RR(320,176+i*15,74,12,'rgba(0,0,0,.1)',2)+`<circle cx="357" cy="${182+i*15}" r="2.2" fill="${knob}"/>`).join(''))}
  if(key==='f:desk'){const dk=DESKC[c.desk]||DESKC.wood,T=158,dknob=lum(dk)>.6?'#555':'#E8B923';
    return inSH(RR(440,T+7,6,224-T-7,shade(dk,.74),1.5)+RR(446,T+6,54,8,shade(dk,.66))+RR(447,T+14,52,40,'rgba(0,0,0,.13)',2)+RR(500,T+7,30,224-T-7,shade(dk,.92),2,'stroke="rgba(0,0,0,.22)"')+[0,1,2].map(i=>RR(503,T+11+i*19,24,16,'rgba(0,0,0,.11)',2)+RR(509,T+17+i*19,12,2.6,dknob,1.3)).join('')+RR(434,T,98,7,dk,2.5)+RR(434,T,98,2,'rgba(255,255,255,.55)',1)+RR(446,T+38,54,3,shade(dk,.7),1))}
  return'';
}
const posterPiece=id=>`<g transform="translate(-22 -56)">${RR(-3,-3,50,62,'#fff',3,'stroke="rgba(0,0,0,.2)"')}${posterArt(id)}</g>`;

/* where a card slot starts, worked out from its flat artwork */
function cardDef(slot,id,c){
  const b=svgBox(slot+':'+id,pieceArt(slot,id,c)),cx=(b.x+b.w/2)/100-3.9,S0=SLOTS[slot];
  const w=b.w/100,h=b.h/100;
  if(S0[2])return{def:S0[2].slice(),w,h,box:b};
  return{def:[cx,Math.max(0,2.24-(b.y+b.h)/100),BZw+.04],w,h,box:b};
}

/* every thing that exists, with where it starts */
function itemInfo(key,c){
  c=c||getAv().room;
  if(key==='me')return{key,name:'Emmett',kind:'me',def:[-1.05,0,1.0],hw:.3,hd:.25,h:1.5,type:'me'};
  if(key==='tree')return{key,name:'Christmas tree',kind:'floor',def:[2.75,0,.5],hw:.55,hd:.55,h:2.0,type:'tree'};
  if(FURN[key]){const f=FURN[key];return Object.assign({key,type:'furn',kind:f.wall?'wall':'furn'},f)}
  if(key.startsWith('gold:')){const k=+key.slice(5);if(!(k>0))return null;const b=itemInfo(goldBase(k),c);if(!b)return null;return Object.assign({},b,{key,name:'Golden '+b.name.replace(/^The /,''),gold:1})}
  if(CAT[key]){const it=CAT[key],bx=partsBox(it.parts);
    const def={floor:[.9,0,1.0],furn:[.9,0,.6],wall:[-.6,1.2,BZw+.04],top:[.9,0,1.1],rug:[0,0,.6],ceil:[-2,2.58-bx.y1,-1.0]}[it.kind].slice();
    return{key,name:it.name,kind:it.kind,type:'parts',parts:it.parts,def,box:bx,hw:Math.max(.05,bx.w/2),hd:Math.max(.03,bx.d/2),h:bx.h,surf:it.surf,seat:it.seat}}
  const[slot,id]=key.split(':');
  if(slot==='poster'){const o=optOf('poster',id);if(!o)return null;const s=['p4','p1','p2','p3'].find(k=>c[k]===id);
    return{key,name:o.name+' poster',kind:'wall',type:'slot',slot,opt:id,c:o.c,def:[s?POSTER_DEF[s]:-.5,1.44,BZw+.03],hw:.23,hd:.02,h:.57}}
  const S0=SLOTS[slot],o=S0&&optOf(slot,id);if(!o||id==='none')return null;
  const[kind,noun,def,hw,hd,h,x]=S0;
  const name=noun&&!o.name.toLowerCase().includes(noun.split(' ').pop())?`${o.name} ${noun}`:o.name;
  const card=CARD_SLOTS.includes(slot)||(slot==='shelf'&&!SHELF3D.includes(id));
  const it=Object.assign({key,name:name.replace(' (starter)',''),kind,type:card?'card':'slot',slot,opt:id,c:o.c,def:def&&def.slice(),hw,hd,h},x||{});
  if(card){const cd=cardDef(slot,id,c);if(!it.def||slot==='shelf')it.def=cd.def;it.card=cd;it.hw=Math.min(2.2,cd.w/2);it.h=cd.h}
  return it;
}
/* worked out once for each change to the history or to the saved room */
let WC={sig:null};
function wcache(){let raw='';try{raw=localStorage.getItem('bl.avatar')||''}catch(e){}const sig=S.sessions.length+'|'+(S.sessions[0]&&S.sessions[0].ts)+'|'+today()+'|'+raw;if(WC.sig!==sig)WC={sig};return WC}
const ownedKeys=()=>{const w=wcache();return w.own||(w.own=computeOwned())};
const worldStars=()=>memo('total',totalStars);
/* everything he has won (the storage drawer), by key */
function computeOwned(){
  const c=getAv().room,out=new Set(Object.keys(FURN));out.add('me');
  const val={},won=o=>{if(o.xmas)return xmasHas(o.xmas);if(!o.need)return true;const[k,n]=o.need;if(val[k]===undefined)val[k]=NEEDVAL[k]?NEEDVAL[k]():subStars(k);return val[k]>=n};
  if(xmasTreeUp())out.add('tree');
  Object.keys(SLOTS).forEach(slot=>(ROOMSLOTS[slot]?ROOMSLOTS[slot][1]:[]).forEach(o=>{if(o.id!=='none'&&slotOwned(slot,o.id,c,won))out.add(slot+':'+o.id)}));
  ROOMSLOTS.p1[1].forEach(o=>{if(o.id!=='none'&&slotOwned('poster',o.id,c,won))out.add('poster:'+o.id)});
  XMAS_PRIZES.forEach(([t,id,n])=>{if(t==='room'&&xmasHas(n))out.add(id)});
  allPresents().forEach(p=>{if(presOpened(p)&&CAT[p.gift[0]])out.add(p.gift[0])});
  allRoomPrizes().forEach(p=>{if(roomPrizeOwned(p))out.add(p.id)});
  for(let k=1;k<=goldWon();k++)out.add('gold:'+k);
  return out;
}
/* ---------- where everything is ---------- */
const unpackPut=v=>{const[room,x,y,z,on,ts]=String(v).split('|');return{room,x:+x,y:+y,z:+z,on:on||'',ts:+ts||0}};
const packPut=(p,ts)=>[p.room||'',(+p.x||0).toFixed(3),(+p.y||0).toFixed(3),(+p.z||0).toFixed(3),p.on||'',ts].join('|');
/* the first two prizes of a new room are already standing in it */
const STARTER_SPOT={floor:[[.9,0,.5],[-2.2,0,.7]],furn:[[.9,0,.3],[-2.2,0,.5]],wall:[[-.6,1.35,BZw+.04],[3.0,1.2,BZw+.04]],top:[[.6,0,1.2],[-1.8,0,1.2]],rug:[[0,0,.7],[0,0,.7]],ceil:[[-2.0,1.9,-1.0],[3.0,1.9,-1.0]]};
function baseLayout(){
  const c=getAv().room,L={};
  const add=(key,room,pos,on)=>{const it=itemInfo(key,c);if(!it)return;const p=pos||it.def;L[key]={room,x:p[0],y:p[1],z:p[2],on:on!==undefined?on:(it.on||'')}};
  Object.keys(FURN).forEach(k=>add(k,'home'));
  add('me','home');if(xmasTreeUp())add('tree','home');
  Object.keys(SLOTS).forEach(slot=>{const id=c[slot];if(id&&id!=='none')add(slot+':'+id,'home')});
  ['p1','p2','p3','p4'].forEach(k=>{const id=c[k];if(id&&id!=='none'&&!L['poster:'+id])add('poster:'+id,'home',[POSTER_DEF[k],1.44,BZw+.03])});
  ROOMS.forEach(r=>{if(!ROOM_PRIZES[r.id]||!roomOpen(r))return;ROOM_PRIZES[r.id].slice(0,2).forEach((id,i)=>{const it=itemInfo(id,c);if(it&&worldStars()>=prizeAt(r,i))add(id,r.id,STARTER_SPOT[it.kind][i],'')})});
  return L;
}
const layout=()=>{const w=wcache();return w.lay||(w.lay=computeLayout())};
function computeLayout(){
  const L=baseLayout(),put=getAv().room.put||{},own=ownedKeys();
  Object.keys(put).forEach(k=>{const p=unpackPut(put[k]);if(!p.room){delete L[k];return}if(own.has(k)&&roomOpen(roomById(p.room)))L[k]={room:p.room,x:p.x,y:p.y,z:p.z,on:p.on}});
  if(!xmasTreeUp())delete L.tree;
  /* something resting on a thing that is no longer in its room comes down to the floor (wall things stay hung) */
  Object.keys(L).forEach(k=>{const o=L[k];if(!o.on||o.on==='sill')return;const p=L[o.on];if(p&&p.room===o.room)return;const it=itemInfo(k);o.on='';if(it&&['top','me'].includes(it.kind))o.y=0});
  return L;
}
const inRoom=(room,L)=>Object.keys(L||(L=layout())).filter(k=>L[k].room===room&&itemInfo(k));
function savePut(changes){
  const a=getAv(),put=Object.assign({},a.room.put||{}),ts=Date.now();
  Object.keys(changes).forEach(k=>put[k]=packPut(changes[k],ts));
  a.room.put=put;store.set('bl.avatar',a);touchProfile();
}
/* the things that travel with `key` (resting on it, or resting on something that rests on it) */
function riders(L,key){const out=[],walk=k=>Object.keys(L).forEach(q=>{if(L[q].on===k&&L[q].room===L[k].room&&!out.includes(q)){out.push(q);walk(q)}});walk(key);return out}

/* ---------- moving: everything lands on a real surface ---------- */
const clampW=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
function surfacesIn(room,L,skip){
  const out=[Object.assign({key:'sill'},SILLS)];
  inRoom(room,L).forEach(k=>{if(skip.includes(k))return;const it=itemInfo(k),p=L[k];
    (it.surf||[]).forEach(([dx,h,dz,w,d])=>out.push({key:k,x:p.x+dx,y:p.y+h,z:p.z+dz,w,d,bed:it.bed}));
    if(it.seat){const[dx,h,dz,w,d]=it.seat;out.push({key:k,x:p.x+dx,y:p.y+h,z:p.z+dz,w,d,seat:1})}});
  return out;
}
/* aim: {floor:{x,z}, wall:{x,y}, plane:h=>{x,z,t}} from the pointer. grab: how far the thing's anchor was from the pointer */
function snapSpot(key,aim,L,grab){
  const it=itemInfo(key),room=L[key].room,g=grab||{x:0,y:0,z:0},skip=[key,...riders(L,key)];
  const onFloor=()=>{const f=aim.floor||{x:L[key].x,z:L[key].z};return{x:clampW(f.x+g.x,RXL+it.hw,RXR-it.hw),y:0,z:clampW(f.z+g.z,BZw+it.hd,1.85),on:''}};
  if(it.kind==='rug'||it.kind==='floor'||it.kind==='furn')return onFloor();
  if(it.kind==='wall'||it.kind==='ceil'){
    const w=aim.wall||{x:L[key].x,y:L[key].y},x=clampW(w.x+g.x,RXL+Math.min(it.hw,.9),RXR-Math.min(it.hw,.9));
    if(it.kind==='ceil')return{x,y:L[key].y,z:L[key].z,on:''};
    const y=clampW(w.y+g.y,.04,2.56-it.h),mid=y+it.h/2;
    /* hang on the closet door or on the coat hooks if let go there */
    if(key.startsWith('hoop:')&&L['f:closet']&&L['f:closet'].room===room){const cl=L['f:closet'];if(Math.abs(x-cl.x)<.45&&mid<cl.y+1.75)return{x:cl.x,y:clampW(y,cl.y+.2,cl.y+1.2),z:cl.z+.33,on:'f:closet'}}
    if(key.startsWith('pack:')&&L['f:rack']&&L['f:rack'].room===room){const r=L['f:rack'];if(Math.abs(x-r.x)<.35&&Math.abs((y+it.h)-r.y)<.35)return{x:r.x,y:r.y-.43,z:r.z+.07,on:'f:rack'}}
    return{x,y,z:BZw+(key.startsWith('pack:')?.1:key.startsWith('shelf:')?.08:.04),on:''};
  }
  const surfs=surfacesIn(room,L,skip).filter(s=>it.kind==='me'?(s.seat||s.bed):!s.seat&&!s.bed||(s.bed&&it.kind==='top'));
  let best=null;
  surfs.forEach(s=>{const p=aim.plane(s.y);if(!p)return;const ox=Math.abs(p.x-s.x)-s.w/2,oz=Math.abs(p.z-s.z)-s.d/2;if(ox<=.08&&oz<=.12){const d=p.t!==undefined?p.t:Math.max(0,ox)+Math.max(0,oz)+Math.abs(p.x-s.x)*.01;if(!best||d<best.d)best={d,s,p}}});
  if(best){const s=best.s;
    if(it.kind==='me')return{x:s.x,y:s.y,z:s.bed?s.z+.25:s.z,on:s.key,pose:s.bed?'lie':'sit'};
    const mx=Math.max(0,s.w/2-Math.min(it.hw,s.w/2)),mz=Math.max(0,s.d/2-Math.min(it.hd,s.d/2));
    return{x:clampW(best.p.x,s.x-mx,s.x+mx),y:s.y,z:clampW(best.p.z,s.z-mz,s.z+mz),on:s.key};
  }
  const f=aim.floor||{x:L[key].x,z:L[key].z};
  return{x:clampW(f.x,RXL+it.hw,RXR-it.hw),y:0,z:clampW(f.z,BZw+it.hd,1.85),on:''};
}
function poseOf(L){const m=L.me;if(!m||!m.on)return'stand';const it=itemInfo(m.on);return it&&it.bed?'lie':it&&it.seat?'sit':'stand'}
/* put `key` down at `spot`, taking along whatever rests on it */
function dropAt(L,key,spot){
  const o=L[key],dx=spot.x-o.x,dy=spot.y-o.y,dz=spot.z-o.z,changes={};
  riders(L,key).forEach(k=>{const r=L[k];changes[k]={room:o.room,x:r.x+dx,y:r.y+dy,z:r.z+dz,on:r.on}});
  changes[key]=Object.assign({room:o.room},spot);
  return changes;
}
/* a sensible first place for something coming out of the drawer */
function freshSpot(room,key,L){
  const it=itemInfo(key),here=inRoom(room,L).filter(k=>k!==key),free=(x,y,z,kinds,rx,rz)=>!here.some(k=>{const i=itemInfo(k),p=L[k];return kinds.includes(i.kind)&&Math.abs(p.x-x)<rx&&(rz==null?Math.abs(p.y-y)<.5:Math.abs(p.z-z)<rz)});
  if(it.kind==='rug')return{x:0,y:0,z:.6,on:''};
  if(it.kind==='ceil')return{x:[-2,3,-3,3.8].find(x=>free(x,0,0,['ceil'],.8,9))||-2,y:2.58-(it.box?it.box.y1:it.h),z:-1.0,on:''};
  if(it.kind==='wall'){for(const y of[1.25,1.75,.7])for(const x of[-.5,.4,-1.4,3.1,2.4,-2.3,3.9,-3.1])if(free(x,y,0,['wall'],.55+it.hw*.5)&&!(x>.6&&x<2.3&&y<2.05)&&Math.abs(x)<4.5-it.hw)return{x,y:Math.min(y,2.56-it.h),z:BZw+.04,on:''};return{x:-.5,y:1.2,z:BZw+.04,on:''}}
  if(it.kind==='top'){
    for(const s of surfacesIn(room,L,[key]).filter(s=>!s.seat&&!s.bed&&s.y<1.3))for(const f of[0,-.32,.32]){const x=s.x+f*s.w;if(!here.some(k=>L[k].on===s.key&&Math.abs(L[k].x-x)<.24&&Math.abs(L[k].y-s.y)<.2))return{x,y:s.y,z:s.z,on:s.key}}
  }
  if(it.kind==='me')return{x:-1.05,y:0,z:1.0,on:''};
  const spots=[[.9,1.0],[-1.9,.9],[2.9,1.0],[-.3,1.45],[1.9,.2],[-3.0,1.2],[3.7,.8],[-2.7,-.6],[3.4,-.8],[-1.3,-.9],[.5,-.6],[2.1,-1.4],[-.6,.35],[1.7,1.55],[-2.3,1.6],[-.2,-1.5]];
  /* the clearest spot: room for both things side to side or front to back */
  const crowd=([x,z])=>here.reduce((n,k)=>{const i=itemInfo(k),p=L[k];if(!['floor','furn','me','top'].includes(i.kind)||p.y>.05)return n;const ox=(it.hw+i.hw)*.95-Math.abs(p.x-x),oz=Math.max(.45,(it.hd+i.hd)*.9)-Math.abs(p.z-z);return n+(ox>0&&oz>0?ox*oz:0)},0);
  const s=spots.reduce((best,q)=>crowd(q)<crowd(best)?q:best,spots[0]);
  return{x:clampW(s[0],RXL+it.hw,RXR-it.hw),y:0,z:clampW(s[1],BZw+it.hd,1.85),on:''};
}
/* what rests on a thing that leaves stays behind in its own room, on the floor (wall things stay hung) */
function leftBehind(L,key){const out={};riders(L,key).filter(k=>L[k].on===key).forEach(k=>{const it=itemInfo(k),r=L[k];out[k]={room:r.room,x:r.x,y:it.kind==='wall'?r.y:0,z:r.z,on:''}});return out}
function placeIn(key,room){
  const L=layout();if(!ownedKeys().has(key)||!roomOpen(roomById(room)))return;
  const probe=Object.assign({},L);probe[key]={room,x:0,y:0,z:0,on:''};
  const changes=L[key]?leftBehind(L,key):{};
  changes[key]=Object.assign({room},freshSpot(room,key,probe));
  S.sel=key;savePut(changes);render();
}
function putAway(key){
  const L=layout();if(!L[key]||key==='me'||key==='tree')return;
  const changes=leftBehind(L,key);changes[key]={room:''};
  S.sel=null;savePut(changes);render();
}

/* ---------- room colors ---------- */
const STYLE_ROOM=['wall','floor','window','curtains','lights'],STYLE_ALL=['sheets','pillow','bedframe','desk','dresser','door','rack','bookshelf'];
function roomTheme(room){
  const c=getAv().room,r=roomById(room),look=(c.look)||{},t=r.look||{};
  const v=slot=>room==='home'?c[slot]:look[room+'.'+slot];
  const wallId=v('wall'),floorId=v('floor')||t.floor||'wood',view=v('window')||t.window||'day',cur=v('curtains');
  return{wall:WALLC[wallId]||t.wall||WALLC.cloud,floorId,view,curtainsId:cur||'',curtains:cur?(optOf('curtains',cur)||{}).c||'#3A7BD5':t.curtains||(optOf('curtains',c.curtains)||{}).c||'#3A7BD5',lights:v('lights')&&v('lights')!=='none'?v('lights'):''};
}
function setStyle(slot,id){
  const o=optOf(slot,id);if(!o||!needMet(o))return;
  const room=curRoom(),a=getAv();
  if(room==='home'||STYLE_ALL.includes(slot))a.room[slot]=id;
  else a.room.look=Object.assign({},a.room.look||{},{[room+'.'+slot]:id});
  store.set('bl.avatar',a);touchProfile();render();
}
const curStyle=(room,slot)=>{const c=getAv().room;return room==='home'||STYLE_ALL.includes(slot)?c[slot]:(c.look||{})[room+'.'+slot]};

/* ---------- the tree and the presents under it ---------- */
const treeTrim=()=>{const t=getAv().room.trim;return Array.isArray(t)?t:[]};
const treeHung=()=>{const t=treeTrim();return decorWon().filter(d=>t.includes(d[0]))};
function hang(id,on){const a=getAv(),t=new Set(treeTrim());if(on===false)t.delete(id);else if(on)t.add(id);else if(t.has(id))t.delete(id);else t.add(id);a.room.trim=[...t];store.set('bl.avatar',a);touchProfile();render()}
function hangAll(){const a=getAv();a.room.trim=decorWon().map(d=>d[0]);store.set('bl.avatar',a);touchProfile();render()}
function wrand(seed){let s=seed>>>0||1;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
/* boxes of every size, mixed: the size says nothing about what is inside */
const WRAP=[['#C8102E','#F4F8FF'],['#1F6B3A','#E8B923'],['#2F6FD0','#F4F8FF'],['#E8B923','#C8102E'],['#7B3FE4','#2FD0C5'],['#0E9AA7','#F4F8FF'],['#F4F8FF','#D62839'],['#FF7A00','#101820']];
const BOXSPOT=[[-.42,.38],[.42,.4],[-.2,.55],[.22,.56],[0,.66],[-.6,.2],[.62,.22],[-.46,.66],[.48,.68],[-.74,.46],[.76,.48],[-.24,.82],[.26,.84],[0,.92],[-.66,.82],[.68,.84],[-.9,.18],[.92,.2],[-.9,.7],[.94,.74],[-.48,.96],[.5,.98],[-.08,1.08],[.14,1.12]];
function presentBoxes(){
  return allPresents().filter(p=>!presOpened(p)).map((p,n)=>{const d=+p.day.slice(8),r=wrand(d*977+p.y),w=.12+r()*.22,h=.08+r()*.24,wrap=WRAP[Math.floor(r()*WRAP.length)],[x,z]=BOXSPOT[n%BOXSPOT.length];return{day:p.day,x,z,w,h,d:w*(.7+r()*.4),c:wrap[0],c2:wrap[1],pat:Math.floor(r()*3),ready:presReady(p.day)}}).sort((a,b)=>a.z-b.z);
}
const boxSvg=(b,s)=>{const w=b.w*s,h=b.h*s;return`<rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" rx="1.5" fill="${b.c}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>${b.pat===1?[.2,.5,.8].map(f=>`<circle cx="${-w/2+w*f}" cy="${-h*.3}" r="${w*.05}" fill="${b.c2}"/>`).join(''):b.pat===2?`<path d="M${-w/2} ${-h*.25}H${w/2}M${-w/2} ${-h*.7}H${w/2}" stroke="${b.c2}" stroke-width="1" opacity=".7"/>`:''}<rect x="${-w*.07}" y="${-h}" width="${w*.14}" height="${h}" fill="${b.c2}"/><ellipse cx="${-w*.12}" cy="${-h-2}" rx="${w*.13}" ry="3" fill="${b.c2}"/><ellipse cx="${w*.12}" cy="${-h-2}" rx="${w*.13}" ry="3" fill="${b.c2}"/>`};
/* the tree from the front, 100 units to the meter */
const TREE_TIERS=[[.62,.62,.55],[.52,.56,.9],[.42,.5,1.22],[.3,.46,1.52],[.18,.36,1.76]]; /* radius, height, middle */
function treePoints(n,seed){const r=wrand(seed),out=[];for(let i=0;i<n;i++){const t=TREE_TIERS[i%5],f=.15+r()*.7,y=t[2]-t[1]/2+f*t[1]*.8,rad=t[0]*(1-(y-(t[2]-t[1]/2))/t[1])*.93,a=(r()-.5)*2.6;out.push([Math.sin(a)*rad,y,Math.cos(a)*rad,a])}return out}
function treeArt(hung,boxes){
  let s=`<rect x="-7" y="-30" width="14" height="30" fill="#6B4423"/>`;
  TREE_TIERS.forEach(([r,h,c],i)=>{s+=`<path d="M0 ${-(c+h/2)*100}L${r*100} ${-(c-h/2)*100}Q0 ${-(c-h/2)*100+12} ${-r*100} ${-(c-h/2)*100}Z" fill="${i%2?'#1F6B3A':'#227844'}" stroke="#155029" stroke-width="1"/>`});
  hung.forEach(([id,name,type,col],k)=>{
    if(type==='lights')treePoints(22,11+k*7).forEach(([x,y],i)=>s+=`<circle cx="${(x*100).toFixed(1)}" cy="${(-y*100).toFixed(1)}" r="3.4" fill="${col[i%col.length]}" opacity=".35"/><circle cx="${(x*100).toFixed(1)}" cy="${(-y*100).toFixed(1)}" r="1.6" fill="${col[i%col.length]}"/>`);
    else if(type==='garland')TREE_TIERS.slice(0,4).forEach(([r,h,c],i)=>{const y=(c-h*.18+(k%3)*.05)*100,w=r*(.62-(k%3)*.06)*100;s+=`<path d="M${-w} ${-y-4}Q0 ${-y+13} ${w} ${-y-6}" fill="none" stroke="${col[0]}" stroke-width="3" stroke-dasharray="${id==='gl_pop'?'1 4':'0'}" stroke-linecap="round"/>`});
    else if(type==='star')s+=`<path d="M0 -216L4.5 -204L17 -203L7 -195L11 -183L0 -190L-11 -183L-7 -195L-17 -203L-4.5 -204Z" fill="${col[0]}" stroke="#B8860B"/>`;
    else if(type==='skirt')s+=`<ellipse cx="0" cy="-2" rx="62" ry="9" fill="${col[0]}"/><ellipse cx="0" cy="-3" rx="48" ry="5" fill="rgba(255,255,255,.2)"/>`;
    else treePoints(8,101+k*13).forEach(([x,y],i)=>{const X=(x*100).toFixed(1),Y=(-y*100).toFixed(1),c=col[i%col.length];
      s+=`<g transform="translate(${X} ${Y})">${type==='canes'?`<path d="M2 6V-2A3 3 0 0 0 -4 -2" fill="none" stroke="#D62839" stroke-width="2.4"/><path d="M2 6V-2A3 3 0 0 0 -4 -2" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="2 2"/>`:type==='footballs'?`<ellipse rx="6" ry="3.6" fill="${c}"/><path d="M-2.4 0H2.4" stroke="#fff" stroke-width="1"/>`:type==='bows'?`<path d="M0 0L-6 -3V3ZM0 0L6 -3V3ZM0 0L-3 7M0 0L3 7" fill="${c}" stroke="${c}" stroke-width="1.4"/>`:type==='flakes'?`<path d="M-5 0H5M0 -5V5M-3.5 -3.5L3.5 3.5M-3.5 3.5L3.5 -3.5" stroke="${c}" stroke-width="1.2"/>`:type==='dinos'?`<path d="M-6 1Q-2 -4 2 -2L3 -6H7L6 -1L3 1L2 5H0L-1 2Z" fill="${c}"/>`:type==='bells'?`<path d="M-4 3Q-3 -5 0 -5Q3 -5 4 3Z" fill="${c}"/><circle cy="4.4" r="1.4" fill="#8A8F96"/>`:`<circle r="4.2" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width=".6"/><circle cx="-1.4" cy="-1.4" r="1.2" fill="#fff" opacity=".7"/>`}</g>`});
  });
  return s+(boxes||[]).map(b=>`<g transform="translate(${(b.x*100).toFixed(1)} ${(b.z*14).toFixed(1)})">${boxSvg(b,100)}</g>`).join('');
}

/* ---------- the flat room ---------- */
const proj=(x,y,z,wall)=>wall?[(x+3.9)*100,(2.24-y)*100]:[(x+3.9)*100,224+(z-BZw)*26-y*100];
const isWallKind=k=>k==='wall'||k==='ceil';
/* one thing's drawing and the transform that puts it where it is */
function flatItem(key,p){
  const it=itemInfo(key),c=getAv().room,w=isWallKind(it.kind);
  let art='',abs=false,def=it.def;
  if(it.type==='furn'){art=furnArt(key,c);abs=true}
  else if(it.type==='card'||(it.type==='slot'&&it.slot!=='poster')){art=pieceArt(it.slot,it.opt,c);abs=true}
  else if(it.slot==='poster')art=posterPiece(it.opt);
  else if(it.type==='parts')art=partsSvg(it.parts,it.gold);
  else if(it.type==='tree')art=treeArt(treeHung(),presentBoxes());
  else if(it.type==='me'){const av=getAv(),pose=p.on?poseOf({me:p}):'stand';
    art=pose==='lie'?`<g transform="translate(52 -8) rotate(-90) scale(1.15)">${avatarFigure(av)}</g>`:pose==='sit'?`<g transform="translate(0 24) scale(1.22)"><clipPath id="sitclip"><rect x="-60" y="-130" width="120" height="108"/></clipPath><g clip-path="url(#sitclip)">${avatarFigure(av)}</g></g>`:`<g transform="scale(1.22)">${avatarFigure(av)}</g>`}
  if(abs){const a=proj(def[0],def[1],def[2],w),b=proj(p.x,p.y,p.z,w);return{art,t:`translate(${(b[0]-a[0]).toFixed(1)} ${(b[1]-a[1]).toFixed(1)})`}}
  const b=proj(p.x,p.y,p.z,w);if(it.kind==="ceil"&&it.box)b[1]=Math.max(b[1],it.box.y1*100+4);return{art,t:`translate(${b[0].toFixed(1)} ${b[1].toFixed(1)})`};
}
function drawOrder(room,L){
  const z=k=>{const it=itemInfo(k),p=L[k];if(it.kind==='rug')return-1000+p.z;if(isWallKind(it.kind))return-500+p.y*.01+(p.on?200:0);
    if(p.on==='sill')return-200;const q=p.on&&L[p.on];if(q&&q.room===room)return z(p.on)+.01+p.y*.001;return p.z};
  return inRoom(room,L).sort((a,b)=>z(a)-z(b));
}
const FLAT_VIEWS={day:[['0','#6DBBEE'],['1','#D3EEFB']],sunset:[['0','#5B4B9A'],['.55','#F58A4B'],['1','#FFD27A']],night:[['0','#0B1033'],['1','#27346B']],beach:[['0','#6DBBEE'],['1','#D3EEFB']],stadium:[['0','#27346B'],['1','#7A8BB8']],space:[['0','#05060F'],['1','#14183A']],northpole:[['0','#0B1B4A'],['.7','#3C6FB0'],['1','#BFE3F7']]};
function flatShell(room){
  const th=roomTheme(room),flr=FLOORC[th.floorId]||FLOORC.wood,wallc=th.wall,v=th.view;
  let D=`<linearGradient id="g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient><linearGradient id="g-win" x1="0" y1="0" x2="0" y2="1">${(FLAT_VIEWS[v]||FLAT_VIEWS.day).map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  let s=RR(0,0,780,224,wallc)+RR(0,0,780,224,'url(#g-wall)')+RR(0,224,780,106,flr[0]);
  if(th.floorId==='carpet')for(let i=0;i<260;i++)s+=`<rect x="${(i*37)%780}" y="${226+(i*53)%100}" width="3" height="1.6" fill="${i%2?'rgba(255,255,255,.18)':'rgba(0,0,0,.14)'}"/>`;
  else if(th.floorId==='turf'){for(let i=0;i<10;i++)s+=RR(i*78,224,39,106,flr[1],0);for(let i=0;i<=10;i++)s+=`<path d="M${i*78} 224V330" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`}
  else for(let i=0;i<44;i++)s+=RR(i*18,224,18,106,i%3===0?flr[1]:'rgba(0,0,0,0)',0,'opacity=".55"')+`<path d="M${i*18} 224V330" stroke="rgba(0,0,0,.12)" stroke-width="1"/>`;
  s+=RR(0,214,780,10,shade(wallc,.9))+RR(0,214,780,2.4,'rgba(255,255,255,.7)');
  if(th.lights){const pal=th.lights==='warm'?['#FFF3B0','#FFE08A']:th.lights==='tealgold'?['#2FD0C5','#E8B923']:['#FFD84D','#FF7A00','#2FD0C5','#FFF3B0'];
    s+=`<path d="M-4 14Q65 40 130 14T260 14T390 14T520 14T650 14T780 14T910 14" fill="none" stroke="#444" stroke-width="1.4"/>`+Array.from({length:24},(_,i)=>{const x=22+i*32.5,y=26+Math.abs(Math.sin(i*.8))*5,c=pal[i%pal.length];return`<circle cx="${x}" cy="${y}" r="10" fill="${c}" opacity=".2"/><circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`}).join('')}
  let w=RR(316,30,82,108,'#fff',3)+RR(322,36,70,96,'url(#g-win)',2);
  if(v==='day'||v==='beach')w+=EL(346,62,12,5,'#fff')+EL(372,84,9,4,'#fff');
  if(v==='sunset')w+=`<circle cx="357" cy="104" r="14" fill="#FFE9A0"/>`+PP('M322 112H392V132H322Z','#3A2748');
  if(v==='night'||v==='space'||v==='northpole')[[332,50],[350,64],[372,46],[382,82],[338,98],[364,110],[388,58]].forEach(([x,y])=>w+=`<circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`);
  if(v==='night')w+=`<circle cx="372" cy="60" r="9" fill="#FFF3B0"/><circle cx="376" cy="57" r="8" fill="#27346B"/>`;
  if(v==='space')w+=`<circle cx="348" cy="94" r="14" fill="#E5674A"/><circle cx="378" cy="56" r="5" fill="#4DA3FF"/>`;
  if(v==='beach')w+=PP('M322 96Q340 90 357 96T392 96V132H322Z','#2F9CC4')+PP('M322 112Q350 104 392 114V132H322Z','#F2E2B0');
  if(v==='stadium')w+=PP('M322 112L336 100H378L392 112V132H322Z','#3A4770')+PP('M322 120H392V132H322Z','#2E8B4E');
  if(v==='northpole')w+=PP('M322 112Q340 100 356 112Q374 98 392 110V132H322Z','#F4F8FF')+RR(366,92,5,28,'#F4F8FF')+[94,101,108].map(y=>RR(366,y,5,3,'#D62839')).join('')+`<circle cx="368.5" cy="90" r="3" fill="#E8B923"/>`+PP('M332 108L340 96L348 108Z','#7A1F2B')+RR(334,108,12,10,'#B0702E')+RR(338,112,4,6,'#FFE08A')+`<path d="M326 70Q344 56 360 66" fill="none" stroke="#4DE08A" stroke-width="3" opacity=".6"/>`;
  w+=`<path d="M357 36V132M322 84H392" stroke="#fff" stroke-width="3"/>`+RR(312,132,90,7,'#fff',2);
  if(th.curtainsId)w+=curtainArt(th.curtainsId);else w+=[294,396].map(x=>`<path d="M${x} 34H${x+24}V150Q${x+12} 158 ${x} 150Z" fill="${th.curtains}" stroke="rgba(0,0,0,.2)"/><path d="M${x+8} 36V150M${x+16} 36V150" stroke="rgba(255,255,255,.25)" stroke-width="2"/>`).join('')+RR(288,30,138,4,'#8A8F96',2);
  return{defs:D,art:s+inSH(w)};
}
function roomSvg(cfg,room){
  room=room||curRoom();
  const L=layout(),sh=flatShell(room),av=getAv();
  const art=drawOrder(room,L).map(k=>{const f=flatItem(k,L[k]);return`<g data-obj="${k}" class="obj${S.arrange&&S.sel===k?' sel':''}"${k==='me'||k==='f:closet'?' role="button" aria-label="'+(k==='me'?'Emmett':'Open the closet')+'"':''}><g transform="${f.t}">${f.art}</g></g>`}).join('');
  const base=CLOSET_DEFS();
  return`<svg class="roomsvg" viewBox="0 0 780 330" role="img" aria-label="${esc(roomById(room).name)}"><defs>${base}${sh.defs}<linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC4F0"/><stop offset="1" stop-color="#CBEBFA"/></linearGradient></defs>${sh.art}${art}${room==='home'&&isBday()?bdayRoomArt():''}${roomPolish()}</svg>`;
}
const CLOSET_DEFS=()=>'<filter id="f-sh" x="-20%" y="-12%" width="140%" height="135%"><feDropShadow dx="3" dy="4" stdDeviation="3" flood-color="#1B1030" flood-opacity=".28"/></filter><linearGradient id="ag-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".5" stop-color="#E8B923"/><stop offset="1" stop-color="#9C7400"/></linearGradient><linearGradient id="ag-leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C1713F"/><stop offset="1" stop-color="#6B3719"/></linearGradient>';

/* ---------- what the 3D room needs ---------- */
function cardSvg(it,c){
  const b=it.card.box,art=pieceArt(it.slot,it.opt,c).replace(/ filter="url\(#f-sh\)"/g,''),sc=4;
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${Math.round(b.w*sc)}" height="${Math.round(b.h*sc)}"><defs>${CLOSET_DEFS()}</defs>${art}</svg>`;
}
function item3d(key,p){
  const it=itemInfo(key),c=getAv().room;
  const n={key,type:it.type,kind:it.kind,slot:it.slot||'',opt:it.opt||'',c:it.c||'',def:it.def,x:p.x,y:p.y,z:p.z,on:p.on};
  if(it.type==='parts'){n.parts=it.parts;n.gold=it.gold?1:0}
  if(it.type==='card'){n.type='card';n.svg=cardSvg(it,c);n.w=it.card.w;n.h=it.card.h}
  if(it.slot==='poster')n.svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 56" width="352" height="448">${posterArt(it.opt)}</svg>`;
  if(key==='f:bookshelf')n.critters=(c.critters||[]).slice(-12).slice(0,9).filter(id=>CRIT[id]).map(id=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -34 52 40" width="312" height="240">${critSvg(id,0,0,1)}</svg>`);
  if(it.type==='tree'){n.decor=treeHung().map(d=>({id:d[0],type:d[2],col:d[3]}));n.boxes=presentBoxes();n.pts={lights:treePoints,tiers:TREE_TIERS}}
  return n;
}
function room3dData(){
  const av=getAv(),c=av.room,room=curRoom(),L=layout(),th=roomTheme(room),col=slot=>{const o=optOf(slot,c[slot]);return o&&o.c};
  const d={room,view:th.view,wall:th.wall,floor:th.floorId,floorC:FLOORC[th.floorId]||FLOORC.wood,curtains:th.curtains,curtainsId:th.curtainsId,lights:th.lights,
    style:{door:DOORC[c.door]||DOORC.wood,bedframe:FRAMEC[c.bedframe]||FRAMEC.wood,desk:DESKC[c.desk]||DESKC.wood,rack:RACKC[c.rack]||RACKC.wood,sheets:col('sheets')||'#0A7E8C',sheetsId:c.sheets,pillow:col('pillow')||'#F4F7FA',pillowId:c.pillow,dresser:col('dresser')||'#B9854F',bookshelf:col('bookshelf')||''},
    items:inRoom(room,L).map(k=>item3d(k,L[k])),pose:poseOf(L)};
  const head=av.head==='shades'?'':av.head,shirt=av.top==='gi'?'#F4F7FA':WGEN[av.top]&&WGEN[av.top].slot==='top'?WGEN[av.top].c1:OUTFIT[av.outfit]||OUTFIT[0];
  d.avatar=avatar3d(av,head,shirt);d.pal={SKIN,HAIR,OUTFIT};
  d.keyData=[room,S.sessions.length,today(),isBday(),JSON.stringify(av)];
  return d;
}

/* ---------- the My Room screen ---------- */
const CATS=[['all','Everything'],['furn','Furniture'],['floor','Floor'],['wall','Wall'],['top','Tabletop'],['xmas','Christmas']];
const catOf=(key,it)=>key.startsWith('x:')||key.startsWith('g:')?'xmas':it.kind==='rug'||it.kind==='floor'?'floor':it.kind==='ceil'?'wall':it.kind==='furn'?(it.seat||it.surf||key.startsWith('f:')?'furn':'floor'):it.kind;
function thumb(key){
  const it=itemInfo(key);if(!it)return'';
  if(it.type==='parts'){const b=it.box,p=Math.max(b.w,b.h)*8;return`<svg viewBox="${b.x0*100-p} ${-b.y1*100-p} ${b.w*100+2*p} ${b.h*100+2*p}" aria-hidden="true">${partsSvg(it.parts,it.gold)}</svg>`}
  const f=flatItem(key,{x:it.def[0],y:it.def[1],z:it.def[2],on:''});
  const art=it.type==='furn'||it.type==='card'||(it.type==='slot'&&it.slot!=='poster')?f.art:`<g transform="${f.t}">${f.art}</g>`;
  const b=svgBox('th:'+key+':'+JSON.stringify(it.type==='furn'?[getAv().room[key==='f:closet'?'door':key.slice(2)]]:0),art);
  return`<svg viewBox="${b.x} ${b.y} ${b.w} ${b.h}" aria-hidden="true">${art}</svg>`;
}
function drawerPanel(room){
  const L=layout(),own=[...ownedKeys()].filter(k=>k!=='me'&&k!=='tree'&&itemInfo(k)),cat=S.dcat||'all';
  const have=own.filter(k=>cat==='all'||catOf(k,itemInfo(k))===cat);
  const rank=k=>!L[k]?0:L[k].room===room?2:1;
  have.sort((a,b)=>rank(a)-rank(b)||(/^(x|g|r|gold):/.test(b)?1:0)-(/^(x|g|r|gold):/.test(a)?1:0));
  const shown=have.slice(0,S.dmore===cat?999:48);
  return`<div class="seg wrap">${CATS.map(([k,l])=>`<button class="${cat===k?'on':''}" data-act="dcat" data-v="${k}">${l}</button>`).join('')}</div>
  <p class="mute" style="padding-inline:6px">Your storage drawer. Tap a prize to put it in this room, or tap one that is here to put it away. A prize in another room stays there until you choose <b>Move it here</b>.</p>
  <section class="items drawer">${shown.map(k=>{const it=itemInfo(k),p=L[k],other=p&&p.room!==room,why=!p?'In the drawer':!other?(k==='me'||k==='tree'?'Here':'Here. Tap to put away.'):'In the '+roomById(p.room).name+'.';
    const inner=`<span class="th">${thumb(k)}</span><b>${esc(it.name)}</b><small>${esc(why)}</small>`;
    return other?`<div class="item away">${inner}<button class="btn tint movehere" data-act="dmove" data-v="${k}">Move it here</button></div>`:`<button class="item ${p?'on':''}" data-act="ditem" data-v="${k}">${inner}</button>`}).join('')||'<p class="mute">Nothing in this group yet.</p>'}</section>
  ${have.length>shown.length?`<div class="row"><button class="btn quiet" data-act="dmore" data-v="${cat}">Show all ${have.length}</button></div>`:''}`;
}
function stylePanel(room){
  const labels={wall:'Wall color',floor:'Floor',window:'Window view',curtains:'Curtains',lights:'String lights',sheets:'Sheets',pillow:'Pillows',bedframe:'Bed frame',desk:'Desk color',dresser:'Dresser color',door:'Closet door',rack:'Hook color',bookshelf:'Bookshelf color'};
  const slot=k=>{const opts=ROOMSLOTS[k]&&ROOMSLOTS[k][1];if(!opts)return'';const cur=curStyle(room,k);
    return`<div class="sect" style="padding-inline:0">${labels[k]}</div><div class="items">${opts.filter(o=>!o.xmas||xmasWin()||needMet(o)).map(o=>{const un=needMet(o),on=cur===o.id;
      return`<button class="item ${on?'on':''} ${un?'':'lock'}" ${un?'':'disabled'} data-act="look" data-k="${k}" data-v="${o.id}"><b>${o.c?`<i class="cdot" style="background:${o.c}"></i>`:''}${esc(o.name)}</b><small>${un?(on?'In use':'Tap to use'):needText(o)}</small></button>`}).join('')}</div>`};
  return`<section class="card"><h3>This room</h3>${STYLE_ROOM.map(slot).join('')}</section><section class="card"><h3>Furniture colors and bedding</h3>${STYLE_ALL.map(slot).join('')}</section>`;
}
function treePanel(){
  const won=decorWon(),t=treeTrim(),next=TREE_DECOR[won.length],need=next?1+2*won.length-decorCount():0,boxes=presentBoxes(),ready=boxes.filter(b=>b.ready),up=xmasTreeUp();
  const tree=up?`<section class="card"><h3>Your tree</h3><p class="mute">Finish school missions to win decorations, then hang them. The tree comes down on January 1.</p>
    <div class="row"><button class="btn" data-act="hangall">Hang everything</button><button class="btn quiet" data-act="bringtree">Show my tree</button></div>
    <div class="items">${won.map(([id,name])=>`<button class="item ${t.includes(id)?'on':''}" data-act="hang" data-v="${id}"><b>${name}</b><small>${t.includes(id)?'On the tree. Tap to take it off.':'Tap to hang it.'}</small></button>`).join('')||'<p class="mute">Finish one school session to win your first decoration.</p>'}</div>
    ${next&&xmasWin()?`<p class="mute">Next: <b>${next[1]}</b> after <b class="num">${need}</b> more school session${need===1?'':'s'}.</p>`:''}</section>`:'';
  const y=etNow().getFullYear(),days=presentDays(y).length,t0=today();
  const pres=`<section class="card"><h3>Presents</h3><p class="mute">${t0<`${y}-12-25`?`From December 1 to 24, finish Today's Mission (math, spelling, and Spanish or geography) and a wrapped present appears under the tree. No peeking: they open on December 25.`:'Merry Christmas! Presents you earned can be opened.'}</p>
    <p><b class="num">${boxes.length}</b> wrapped present${boxes.length===1?'':'s'} waiting${t0<`${y}-12-25`&&days?` &middot; ${days} earned this December`:''}.</p>
    ${ready.length?`<div class="row"><button class="btn giftbtn" data-act="openone" data-v="${ready.map(b=>b.day).sort()[0]}">Open a present</button><button class="btn tint" data-act="openall">Open them all</button></div>`:''}
    ${(S.reveal||[]).length?`<div class="items">${S.reveal.map(k=>`<div class="item on"><span class="th">${CAT[k]?thumb(k):avatarSvg(Object.assign({},getAv(),{top:'jagjersey',head:'',extra:[]}))}</span><b>${esc(CAT[k]?CAT[k].name:'Custom Jaguars jersey')}</b><small>${CAT[k]?'Now in your drawer':'Now in your closet'}</small></div>`).join('')}</div>`:''}</section>`;
  const xs=xmasBest();
  const prizes=`<section class="card"><h3>Christmas prizes</h3><p class="mute">Won with school stars earned ${xmasWin()?'until Christmas Eve':'during the holiday season'}. You have <b class="num">${xmasStars(y)}</b> holiday ${plur(xmasStars(y),'star')}. Anything you miss comes back next December.</p>
    <div class="items">${XMAS_PRIZES.map(([type,id,n])=>{const got=xs>=n,name=type==='room'?CAT[id].name:type==='closet'?WGEN[id].name:optOf(...id.split(':')).name;
      return`<div class="item ${got?'on':'lock'}"><b>${esc(name)}</b><small>${got?(type==='room'?'In your drawer':type==='closet'?'In your closet':'In Colors'):n+' holiday stars'}</small></div>`}).join('')}</div></section>`;
  return tree+pres+(xmasWin()||xs?prizes:'');
}
function prizePanel(){
  const n=worldStars(),next=nextRoom();
  const rows=ROOMS.filter(r=>ROOM_PRIZES[r.id]&&roomOpen(r)).map(r=>{const l=ROOM_PRIZES[r.id],won=l.filter((id,i)=>n>=prizeAt(r,i)).length,i=l.findIndex((id,i)=>n<prizeAt(r,i));
    return`<section class="card"><div class="row between"><h3>${r.name} prizes</h3><span class="pill">${won} of ${l.length}</span></div><div class="pbar"><i style="width:${Math.round(100*won/l.length)}%"></i></div>${i>=0?`<p class="mute">Next: <b>${esc(CAT[l[i]].name)}</b> in <b class="num">${prizeAt(r,i)-n}</b> ${plur(prizeAt(r,i)-n,'star')}.</p>`:'<p class="mute">Everything for this room is yours!</p>'}</section>`}).join('');
  const nx=next?`<section class="card"><h3>The next room</h3><p>${next.jan?'A surprise room opens on <b>January 1</b>, no matter how many stars you have.':`A new room opens in <b class="num">${Math.max(0,roomAt(next)-n)}</b> ${plur(Math.max(0,roomAt(next)-n),'star')}.`}</p></section>`:'';
  const g=goldWon(),gold=!next||g?`<section class="card"><h3>Golden prizes</h3><p class="mute">${g} won. The next golden prize comes at <b class="num">${goldAt(g+1)}</b> ${plur(goldAt(g+1),'star')}.</p></section>`:'';
  const pl=prizeList(),pc={have:pl.filter(q=>q.met()).length,total:pl.length},part=pre=>{const l=pl.filter(q=>q.key.startsWith(pre));return{have:l.filter(q=>q.met()).length,total:l.length}},cl=part('c:'),rm=part('r:'),pct=(h,t)=>t?Math.round(100*h/t):0;
  return nx+rows+gold+`<section class="card"><div class="row between"><h3>Prize book</h3><span class="pill">${pc.have} of ${pc.total}</span></div><div class="pbar big"><i style="width:${pct(pc.have,pc.total)}%"></i></div><p class="mute">The cool prizes come from school work. Locked ones show what they need under Colors and in the closet.</p></section>
  <section class="card"><div class="row between"><h3>Closet prizes</h3><span class="pill">${cl.have} of ${cl.total}</span></div><div class="pbar"><i style="width:${pct(cl.have,cl.total)}%"></i></div><p class="mute">Shirts, hats, hair and gear for Emmett.</p></section>
  <section class="card"><div class="row between"><h3>Room prizes</h3><span class="pill">${rm.have} of ${rm.total}</span></div><div class="pbar"><i style="width:${pct(rm.have,rm.total)}%"></i></div><p class="mute">Furniture, posters, rugs and colors for the room.</p></section>`;
}
function selBar(room){
  if(!S.arrange)return'<p class="mute" style="padding-inline:6px">Tap <b>Move things</b>, then drag anything, even the furniture and yourself.</p>';
  const L=layout(),k=S.sel&&L[S.sel]&&L[S.sel].room===room?S.sel:null;
  if(!k)return'<div class="selbar"><span>Touch something and drag it. Drop yourself on the bed to lie down, or on a seat to sit.</span></div>';
  const it=itemInfo(k),others=openRooms().filter(r=>r.id!==room);
  return`<div class="selbar"><b>${esc(it.name)}</b><span class="row">${k==='me'||k==='tree'?'':'<button class="btn quiet" data-act="away">Put in drawer</button>'}${k==='tree'?'':others.map(r=>`<button class="btn tint" data-act="sendto" data-v="${r.id}">To ${esc(r.name)}</button>`).join('')}</span></div>`;
}
function roomView(){
  const room=curRoom(),r=roomById(room),next=nextRoom(),L=layout();
  let tab=S.rtab||'drawer';const showXmas=xmasTreeUp()||presentBoxes().length>0||(S.reveal||[]).length>0;
  if(tab==='tree'&&!showXmas)tab='drawer';
  const tabs=[['drawer','Drawer'],['style','Colors'],...(showXmas?[['tree','Christmas']]:[]),['prizes','Prizes']];
  return nav(r.id==='home'?'My Room':r.name)+`<div class="largehead"><h1>${r.id==='home'?'My Room':esc(r.name)}</h1><p class="mute">You have <b class="num">${worldStars()}</b> ${plur(worldStars(),'star')}. Prizes take real work, and school stars win the coolest ones.</p></div>
  ${openRooms().length>1||next?`<div class="seg wrap roomtabs">${openRooms().map(q=>`<button class="${q.id===room?'on':''}" data-act="goroom" data-v="${q.id}">${esc(q.name)}</button>`).join('')}${next?`<button class="mystery" disabled>??? ${next.jan?'on January 1':'at '+roomAt(next)+' stars'}</button>`:''}</div>`:''}
  <section class="roomcard${S.arrange?' arranging':''}">${roomSvg(null,room)}</section>
  <div class="row between"><button class="btn${S.arrange?' giftbtn':''}" data-act="arrange">${S.arrange?'Done moving':'Move things'}</button><button class="btn tint" data-act="closet">Open the closet</button></div>
  ${selBar(room)}${L.me&&L.me.room===room?'':'<div class="row"><button class="btn tint" data-act="bringme">Bring me here</button></div>'}
  <div class="seg wrap">${tabs.map(([k,l])=>`<button class="${tab===k?'on':''}" data-act="rtab" data-v="${k}">${l}</button>`).join('')}</div>
  ${tab==='style'?stylePanel(room):tab==='tree'?treePanel():tab==='prizes'?prizePanel():drawerPanel(room)+critterPanel()}
  ${tabbar('room')}`;
}
function openPresent(days){
  const a=getAv(),list=allPresents().filter(p=>days.includes(p.day)&&presReady(p.day)&&!presOpened(p));if(!list.length)return;
  a.room.gifts=[...new Set([...(a.room.gifts||[]),...list.map(p=>'xp:'+p.day)])];store.set('bl.avatar',a);touchProfile();
  S.reveal=[...list.map(p=>p.gift[0]),...(S.reveal||[])].slice(0,24);confetti();render();
}
function worldAct(a,v,d){
  switch(a){
    case'goroom':S.room=v;S.sel=null;render();return true;
    case'arrange':S.arrange=!S.arrange;S.sel=null;render();return true;
    case'rtab':S.rtab=v;render();return true;
    case'dcat':S.dcat=v;render();return true;
    case'dmore':S.dmore=v;render();return true;
    case'ditem':{const L=layout(),room=curRoom();if(!L[v])placeIn(v,room);else if(L[v].room===room)putAway(v);return true}
    case'dmove':placeIn(v,curRoom());return true;
    case'away':if(S.sel)putAway(S.sel);return true;
    case'sendto':if(S.sel){const k=S.sel;S.room=v;placeIn(k,v)}return true;
    case'bringme':placeIn('me',curRoom());return true;
    case'look':setStyle(d.k,v);return true;
    case'hang':hang(v);return true;
    case'hangall':hangAll();return true;
    case'bringtree':{const L=layout();if(L.tree&&L.tree.room!==curRoom()){S.room=L.tree.room}render();return true}
    case'openone':openPresent([v]);return true;
    case'openall':openPresent(presentBoxes().map(b=>b.day));return true;
    case'roomreveal':openReveal(v);return true;
  }
  return false;
}

/* ---------- dragging (the same for the 3D room and the flat one) ---------- */
let DRAG=null;
function dragBegin(key,aim){
  const L=layout();if(!L[key])return false;
  const it=itemInfo(key),p=L[key];
  let g={x:0,y:0,z:0};
  if(['floor','furn','rug'].includes(it.kind)&&aim.floor)g={x:p.x-aim.floor.x,y:0,z:p.z-aim.floor.z};
  if(isWallKind(it.kind)&&aim.wall)g={x:p.x-aim.wall.x,y:p.y-aim.wall.y,z:0};
  DRAG={key,L,g,kids:riders(L,key),spot:null,moved:false};return true;
}
/* returns where everything being dragged is now: {key:{x,y,z,pose}} */
function dragTo(aim){
  if(!DRAG)return null;
  const{key,L,g,kids}=DRAG,s=snapSpot(key,aim,L,g),o=L[key],out={[key]:s};
  kids.forEach(k=>out[k]={x:L[k].x+s.x-o.x,y:L[k].y+s.y-o.y,z:L[k].z+s.z-o.z});
  DRAG.spot=s;DRAG.moved=true;return out;
}
function dragDone(cancel){
  const D=DRAG;DRAG=null;if(!D)return;
  S.sel=D.key;
  if(!cancel&&D.moved&&D.spot){const s=Object.assign({},D.spot);delete s.pose;savePut(dropAt(D.L,D.key,s))}
  render();
}
function flatAim(svg,e){
  const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*780,py=(e.clientY-r.top)/r.height*330,x=px/100-3.9;
  return{floor:{x,z:Math.max(BZw,(py-224)/26+BZw)},wall:{x,y:2.24-py/100},plane:h=>{const z=(py-224+h*100)/26+BZw;return Math.abs(z-BZw)<9&&py<224+6*26-h*100&&py>150-h*100?{x,z:clampW(z,BZw,1.9)}:null}};
}
/* on the flat drawing a surface counts when the pointer is level with it, whatever its depth */
function flatAimFor(svg,e,L,room,skip){
  const a=flatAim(svg,e),r=svg.getBoundingClientRect(),py=(e.clientY-r.top)/r.height*330;
  const off=s=>Math.abs(py-proj(s.x,s.y,s.z)[1]);
  a.plane=h=>{const s=surfacesIn(room,L,skip).filter(s=>Math.abs(s.y-h)<.001&&Math.abs(a.floor.x-s.x)<=s.w/2+.08&&off(s)<=28).sort((p,q)=>off(p)-off(q))[0];return s?{x:a.floor.x,z:s.z,t:off(s)}:null};
  return a;
}
function worldPointers(){
  let flat=null;
  document.addEventListener('pointerdown',e=>{
    const svg=e.target.closest&&e.target.closest('.roomcard svg.roomsvg');if(!svg||e.button>0)return;
    const g=e.target.closest('[data-obj]');
    if(!S.arrange){if(g&&(g.dataset.obj==='me'||g.dataset.obj==='f:closet')){S.from='room';S.view='closet';render()}return}
    if(!g){S.sel=null;render();return}
    e.preventDefault();const k=g.dataset.obj,L=layout();
    if(dragBegin(k,flatAim(svg,e))){flat={svg,x:e.clientX,y:e.clientY,moved:false,skip:[k,...riders(L,k)],L};try{svg.setPointerCapture(e.pointerId)}catch(x){}}
  });
  document.addEventListener('pointermove',e=>{
    if(!flat||!DRAG)return;if(!flat.moved&&Math.hypot(e.clientX-flat.x,e.clientY-flat.y)<5)return;flat.moved=true;e.preventDefault();
    const moves=dragTo(flatAimFor(flat.svg,e,flat.L,flat.L[DRAG.key].room,flat.skip));
    Object.keys(moves).forEach(k=>{const el=flat.svg.querySelector(`[data-obj="${k}"] > g`);if(el)el.setAttribute('transform',flatItem(k,Object.assign({},flat.L[k],moves[k],{on:moves[k].on!==undefined?moves[k].on:flat.L[k].on})).t)});
  },{passive:false});
  const end=c=>{if(!flat)return;const f=flat;flat=null;dragDone(c||!f.moved)};
  document.addEventListener('pointerup',()=>end(false));document.addEventListener('pointercancel',()=>end(true));
}
/* what the 3D viewer calls while something is being dragged there */
const drag3d={
  active:()=>!!S.arrange,
  begin(key,aim){return dragBegin(key,aim)},
  move(aim){return dragTo(aim)},
  end(cancel){dragDone(cancel)},
  tap(key){if(!S.arrange){if(key==='me'||key==='f:closet'){S.from='room';S.view='closet';render()}return}S.sel=key;render()}
};

/* ---------- the surprise when a new room opens, and the news after a lesson ---------- */
const pendingRoom=()=>ROOMS.find(r=>r.id!=='home'&&roomOpen(r)&&!giftList().includes('room:'+r.id));
function openReveal(id){
  const r=roomById(id);if(!roomOpen(r))return;
  const a=getAv();a.room.gifts=[...new Set([...(a.room.gifts||[]),'room:'+id])];store.set('bl.avatar',a);touchProfile();
  S.room=id;S.rtab='drawer';S.arrange=false;S.view='room';confetti();render();
}
function revealDecor(){
  const old=document.getElementById('surprise');
  const r=S.home&&['home','room','results','spresults','gres','esres','fbres'].includes(S.view)&&pendingRoom();
  if(!r){if(old)old.remove();return}
  if(old)return;
  document.body.insertAdjacentHTML('beforeend',`<div class="surprise" id="surprise" role="dialog" aria-label="A surprise"><div class="card"><b class="door" aria-hidden="true">🚪✨</b><h2>Surprise, Emmett!</h2><p>A secret door appeared. A brand new room is waiting for you, with new things to win.</p><button class="btn giftbtn" data-act="roomreveal" data-v="${r.id}">Open the door</button></div></div>`);
}
/* names of anything new since the last look */
function worldNews(){
  const now=[];
  XMAS_PRIZES.forEach(([t,id,n])=>{if(xmasHas(n))now.push([id,(t==='room'?CAT[id].name:t==='closet'?WGEN[id].name:optOf(...id.split(':')).name)])});
  decorWon().forEach(d=>now.push(['d:'+d[0],d[1]+' for your tree']));
  allPresents().forEach(p=>now.push(['p:'+p.day,'A present under your tree']));
  allRoomPrizes().filter(roomPrizeOwned).forEach(p=>now.push([p.id,CAT[p.id].name]));
  for(let k=1;k<=goldWon();k++)now.push(['gold:'+k,itemInfo('gold:'+k).name]);
  const seen=store.get('bl.wseen',null);store.set('bl.wseen',now.map(x=>x[0]));
  return seen?now.filter(x=>!seen.includes(x[0])).map(x=>x[1]):[];
}
