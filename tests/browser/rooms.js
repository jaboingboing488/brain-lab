const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
S.home='iPad';store.set('bl.home','iPad');
const mk=(d,mode,stars,i)=>({id:d+mode+(i||0),ts:Date.parse(d+'T15:00:00-05:00')+(i||0),mode,total:1,correct:1,stars,items:[{t:mode==='es'?'es':mode==='geo'?'geo':'mean',g:'cards',w:mode==='geo'?'FL':'because',ok:1,h:0}]});
S.sessions=[mk('2026-11-30','smart',90),mk('2026-11-30','spell',90,1),mk('2026-11-30','es',60,2),mk('2026-12-01','smart',90),mk('2026-12-01','spell',90,1),mk('2026-12-01','geo',20,2),mk('2026-12-02','smart',90),mk('2026-12-02','spell',90,1),mk('2026-12-03','smart',90),mk('2026-12-03','spell',90,1),mk('2026-12-03','es',60,2)];
S.sessions.sort((a,b)=>b.ts-a.ts);
/* every thing has a place; rooms and prizes */
S.view='room';render();
let L=layout();need(L['f:bed']&&L.me&&L.tree,'starting things');
need([...ownedKeys()].every(k=>itemInfo(k)),'every owned thing can be drawn');
need(ROOMS.length===8&&openRooms().length===1,'only the bedroom is open in December');
need(Object.values(ROOM_PRIZES).every(l=>l.length===12)&&Object.keys(ROOM_PRIZES).length===7,'12 prizes in each of 7 rooms');
need(Object.keys(CAT).every(k=>partsBox(CAT[k].parts).h>0&&!/NaN|undefined/.test(partsSvg(CAT[k].parts))),'every new thing draws');
need(GIFTS.length===24&&GIFTS[9][0]==='closet:jagjersey'&&GIFTS[19][0]==='g:scooter','jersey is present 10, scooter present 20');
/* Christmas */
need(xmasWin()&&xmasTreeUp(),'season on');need(xmasHas(20)&&ownedKeys().has('x:canes'),'candy canes won');
need(decorWon().length===6,'decorations for 11 school sessions: '+decorWon().length);
need(presentDays(2026).join()==='2026-12-01,2026-12-03','presents only for full missions in December: '+presentDays(2026));
need(presentBoxes().length===2&&!presentBoxes()[0].ready,'two boxes, still wrapped');
openPresent(['2026-12-01']);need(!ownedKeys().has('g:qb')&&presentBoxes().length===2,'no opening before Christmas');
need(prizeList().length===365,'the classic prize book is unchanged: '+prizeList().length);
/* surfaces */
const aimAt=(x,y,z)=>({floor:{x,z},wall:{x,y},plane:h=>({x,z,t:1})});
placeIn('x:canes','home');L=layout();need(L['x:canes']&&L['x:canes'].y===0,'floor thing lands on the floor');
placeIn('x:cocoa','home');L=layout();need(L['x:cocoa'].on&&L['x:cocoa'].y>0,'tabletop thing lands on furniture');
let sp=snapSpot('x:cocoa',{floor:{x:1.45,z:-1.9},plane:h=>Math.abs(h-.7)<.001?{x:1.45,z:-1.93,t:1}:null},L,{x:0,y:0,z:0});
need(sp.on==='f:dresser'&&sp.y===.7,'cocoa onto the dresser: '+JSON.stringify(sp));
sp=snapSpot('x:cocoa',{floor:{x:.9,z:1.5},plane:h=>({x:3.9,z:1.7,t:1})},L,{x:0,y:0,z:0});need(sp.on===''&&sp.y===0,'cocoa let go over nothing falls to the floor');
sp=snapSpot('me',{floor:{x:-.25,z:-.5},plane:h=>Math.abs(h-.72)<.001?{x:-.25,z:-.7,t:1}:null},L,{x:0,y:0,z:0});need(sp.on==='f:bed'&&sp.pose==='lie','lie on the bed: '+JSON.stringify(sp));
sp=snapSpot('me',{floor:{x:0,z:1},plane:()=>null},L,{x:0,y:0,z:0});need(sp.on===''&&sp.y===0,'stand on the floor');
a0=getAv();a0.room.chair='wood';store.set('bl.avatar',a0);placeIn('chair:wood','home');L=layout();
const ch=L['chair:wood'];sp=snapSpot('me',{floor:{x:ch.x,z:ch.z},plane:h=>Math.abs(h-.45)<.001?{x:ch.x,z:ch.z+.05,t:1}:null},L,{x:0,y:0,z:0});need(sp.pose==='sit'&&sp.on==='chair:wood','sit on the chair: '+JSON.stringify(sp));
sp=snapSpot('f:bed',{floor:{x:9,z:9},plane:()=>null},L,{x:0,y:0,z:0});need(sp.x<4.5-.89&&sp.z<=1.85&&sp.y===0,'furniture stays inside the room');
placeIn('x:wreath','home');
sp=snapSpot('x:wreath',{wall:{x:-9,y:9},floor:{x:0,z:0},plane:()=>null},layout(),{x:0,y:0,z:0});need(sp.z<-2.1&&sp.y<2.6&&sp.x>-3.9,'wall thing stays on the wall');
/* furniture carries what rests on it, inside its room */
L=layout();const lamp='lamp:basic';need(L[lamp]&&L[lamp].on==='f:desk','lamp starts on the desk');
dragBegin('f:desk',aimAt(2.8,0,-1.8));dragTo(aimAt(1.8,0,.4));dragDone(false);
let M=layout();need(Math.abs((M[lamp].x-L[lamp].x)-(M['f:desk'].x-L['f:desk'].x))<.01&&M[lamp].on==='f:desk','lamp rides with the desk');
/* things are independent: sending furniture away leaves everything else where it is */
window.__NOW=Date.parse('2027-01-02T12:00:00-05:00');
need(openRooms().map(r=>r.id).join()==='home,game','the bonus room opens January 1');
need(!xmasTreeUp()&&!layout().tree,'tree is down in January');
L=layout();placeIn('f:desk','game');M=layout();
need(M['f:desk'].room==='game'&&M[lamp].room==='home'&&M[lamp].y===0&&M[lamp].on==='','lamp stays in the bedroom when the desk leaves');
need(Object.keys(L).filter(k=>k!=='f:desk'&&M[k]).every(k=>M[k].room===L[k].room),'no other thing changed rooms');
S.room='home';S.view='room';S.rtab='drawer';S.dcat='all';S.dmore='all';render();
need(!document.querySelector('[data-act="ditem"][data-v="f:desk"]')&&!!document.querySelector('[data-act="dmove"][data-v="f:desk"]'),'a thing in another room needs Move it here');
worldAct('ditem','f:desk');need(layout()['f:desk'].room==='game','a stray tap does not pull it out of its room');
worldAct('dmove','f:desk');need(layout()['f:desk'].room==='home','Move it here brings it');
worldAct('ditem','f:desk');need(!layout()['f:desk']&&ownedKeys().has('f:desk'),'put away into the drawer');
placeIn('me','game');need(layout().me.room==='game','Emmett moves rooms');
/* presents open after Christmas; the wishes come out of them */
openPresent(['2026-12-01']);need(ownedKeys().has('g:qb'),'first present holds the first gift');
/* new rooms by stars: about every 7,200 new stars, then golden prizes */
need(roomAt(roomById('champs'))-roomBase()===43200&&goldAt(1)-roomBase()===50000&&goldAt(2)-goldAt(1)===5000,'room and golden schedule');
for(let k=0;k<215;k++){const d=new Date(Date.UTC(2027,0,3+k)).toISOString().slice(0,10);S.sessions.push(mk(d,'smart',100),mk(d,'spell',100,1),mk(d,'es',50,2))}
S.sessions.sort((a,b)=>b.ts-a.ts);window.__NOW=Date.parse('2027-09-01T12:00:00-04:00');
need(openRooms().length===8,'all rooms open with the stars: '+openRooms().length+' at '+totalStars());
need(allRoomPrizes().filter(roomPrizeOwned).length===84&&goldWon()>=1&&ownedKeys().has('gold:1')&&itemInfo('gold:1').name.startsWith('Golden'),'all 84 room prizes and a golden one');
S.view='room';render();need(!!pendingRoom()&&!!document.getElementById('surprise'),'surprise for a new room');
openReveal(pendingRoom().id);need(S.view==='room'&&S.room!=='home','the door opens the new room');
/* two homes: the newest place of each thing wins on its own */
const a=getAv();a.room.put={'x:canes':packPut({room:'home',x:1,y:0,z:1,on:''},100),'x:cocoa':packPut({room:'home',x:2,y:0,z:1,on:''},900)};a.room.gifts=['xp:2026-12-01'];store.set('bl.avatar',a);
mergeProfile({avatar:{room:{put:{'x:canes':packPut({room:'game',x:1,y:0,z:1,on:''},500),'x:cocoa':packPut({room:'game',x:2,y:0,z:1,on:''},500)},gifts:['xp:2026-12-03']}},updated:1});
const b=getAv().room;need(unpackPut(b.put['x:canes']).room==='game'&&unpackPut(b.put['x:cocoa']).room==='home'&&b.gifts.length===2,'merge by thing');
/* what is saved still fits the database rules */
need(Object.keys(getAv().room).length<=80,'room map within the rules: '+Object.keys(getAv().room).length);
need(Object.keys(flatProfile()).length<=200,'time stamps within the rules');
R.rooms=openRooms().length;R.keys=Object.keys(getAv().room).length;
