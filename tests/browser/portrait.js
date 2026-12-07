/* The home card and the closet show the 3D portrait; the room has no flat view button. */
const R=window.RESULT;R.fail=[];const need=(ok,m)=>{if(!ok)R.fail.push(m)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
S.home='iPad';store.set('bl.home','iPad');store.set('bl.room3d',false);/* an old "flat view" choice no longer counts */
const painted=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>200)n++;return n/(d.length/4)};
const shown=async(sel,name)=>{let c;for(let i=0;i<40&&!(c=document.querySelector(sel));i++)await wait(100);
  need(!!c,name+': no portrait '+(PORT.err||''));if(!c)return null;
  const share=painted(c);need(share>.2&&share<.97,name+': the picture looks empty or solid: '+share.toFixed(2));
  need(c.parentElement.querySelector('svg').style.display==='none',name+': the flat drawing is hidden');return c};
S.view='home';render();
const first=await shown('.hero .av canvas.portrait','home');
render();need(!!document.querySelector('.hero .av canvas.portrait'),'a redraw shows it at once');
S.view='closet';render();
const a=await shown('.avbig canvas.portrait','closet');
if(a){const before=a.toDataURL();setAv('outfit',getAv().outfit===0?1:0);await wait(700);
  const b=await shown('.avbig canvas.portrait','closet after a change');need(b&&b.toDataURL()!==before,'a new shirt changes the portrait')}
setAv('head','wizard');await wait(700);await shown('.avbig canvas.portrait','tall hat');
S.view='room';render();
need(!document.querySelector('[data-act="room3d"]')&&!/Flat view/.test(document.getElementById('app').textContent),'no flat view button');
