/* Two open devices with different data must agree and then stop writing. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
S.home='iPad';store.set('bl.home','iPad');
const KEYS=['bl.avatar','bl.rt','bl.snap','bl.profileTs','bl.lists','bl.del','bl.kicks','bl.by','bl.birth','bl.topics','bl.splist'];
const clear=()=>KEYS.forEach(k=>localStorage.removeItem(k));
const dump=()=>({ls:Object.fromEntries(KEYS.map(k=>[k,store.get(k,null)])),topics:S.topics.slice(),splist:S.splist});
const load=d=>{clear();KEYS.forEach(k=>{if(d.ls[k]!==null)store.set(k,d.ls[k])});S.topics=d.topics.slice();S.splist=d.splist};
let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,pick=l=>l[Math.floor(rnd()*l.length)],some=l=>l.filter(()=>rnd()<.5);
function device(){
  clear();S.topics=pick([['num'],['div'],['num','data']]);S.splist=pick(['silent','ie']);
  const a=getAv();
  a.hair=pick([0,1,2]);a.head=pick(['','cap','band']);a.extra=some(['dino','football']);
  a.room.critters=some(['trex','raptor','trike','stego']).sort(()=>rnd()-.5);a.room.gifts=some(['xp:2026-12-01','xp:2026-12-02','room:game','room:dino']).sort(()=>rnd()-.5);
  a.room.wall=pick(['cloud','sand','teal']);a.room.trim=some(['lt_warm','or_red']);
  const put={};some(['f:bed','f:desk','me']).forEach(k=>put[k]=pick(['home','game'])+'|'+pick([0,1])+'|0|0||'+pick([5,5,9]));a.room.put=put;
  /* settings only one device has ever had */
  delete a.room.trim;if(rnd()<.5)a.room.trim=some(['lt_warm','or_red']);if(rnd()<.5)a.room.look={'game.wall':pick(['sand','teal'])};if(rnd()<.5)a.room.extraSetting=pick(['x','y']);
  store.set('bl.avatar',a);store.set('bl.lists',some(['a','b','c']).map(id=>({id,name:id,words:['abc']})));store.set('bl.by',some([2026,2027,2028]).sort(()=>rnd()-.5));
  store.set('bl.del',some(['x','y']));store.set('bl.kicks',pick([0,1,2]));store.set('bl.birth',pick([2000,2001]));
  const t=pick([1000,1000,2000]),rt={};some(['a.hair','a.head','r.wall','r.trim','r.look','r.extraSetting','topics','splist']).forEach(k=>rt[k]=pick([500,1000,1500]));
  store.set('bl.rt',rt);store.set('bl.profileTs',t);store.set('bl.snap',flatProfile());
  return dump();
}
const copy=o=>JSON.parse(JSON.stringify(o)),flat=d=>normP(Object.assign({},d,{updated:0}));
let worst=0,bad=[];
for(let round=0;round<300;round++){
  const dev=[device(),device()];load(dev[0]);let cloud=copy(profileData()),writes=1,who=1,quiet=0;
  while(writes<30&&quiet<2){load(dev[who]);mergeProfile(cloud);const ours=profileData();if(flat(ours)!==flat(cloud)){cloud=copy(ours);writes++;quiet=0}else quiet++;dev[who]=dump();who=1-who}
  worst=Math.max(worst,writes);
  if(quiet<2){bad.push('round '+round+' never settles');continue}
  const both=dev.map(d=>{load(d);return profileData()});
  if(flat(both[0])!==flat(both[1]))bad.push('round '+round+' ends different');
}
need(!bad.length,bad.slice(0,4).join('; '));need(worst<=4,'settles in few writes: worst '+worst);
/* nothing is lost in the merge */
clear();S.topics=['num'];let a=getAv();a.room.gifts=['xp:1'];a.room.critters=['trex'];store.set('bl.avatar',a);store.set('bl.profileTs',10);
mergeProfile({updated:5,avatar:{room:{gifts:['xp:2'],critters:['raptor']}}});a=getAv();
need(a.room.gifts.length===2&&a.room.critters.length===2,'presents and creatures from both are kept');
R.worst=worst;
