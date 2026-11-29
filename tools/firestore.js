// A small client for the practice database, used by the backup and restore tools. Needs Node 18+ and curl.
// The family key and the sign-in password are given at run time and are never stored in this repo.
'use strict';
const {execFileSync}=require('child_process');
const PROJECT='brain-lab-b0e8c';
const API_KEY='AIzaSyD6D8wWi_da8IdeQ7FVxvdoNC0n5Ezm3wQ';          // public web key, the same one the page carries
const SITE='https://jaboingboing488.github.io/brain-lab/';        // the key only accepts requests that come from the site

/* curl follows the proxy settings of sandboxes and servers; secrets go in on stdin, never on the command line */
function curlHttp(method,url,body,headers){
  const cfg=[`url = "${url}"`,`request = "${method}"`,...Object.entries(headers||{}).map(([k,v])=>`header = "${k}: ${v}"`)];
  if(body!==undefined)cfg.push('header = "content-type: application/json"',`data = ${JSON.stringify(JSON.stringify(body))}`);
  const out=execFileSync('curl',['-sS','--max-time','60','-w','\n%{http_code}','-K','-'],{input:cfg.join('\n'),maxBuffer:200*1024*1024}).toString();
  const cut=out.lastIndexOf('\n'),status=Number(out.slice(cut+1)),text=out.slice(0,cut);
  let json=null;try{json=JSON.parse(text)}catch(e){}
  return{status,json,text};
}

function createClient(key,opt){
  opt=opt||{};
  const http=opt.http||curlHttp,env=opt.env||process.env;
  if(!/^[A-Za-z0-9]{12,48}$/.test(key||''))throw new Error('missing or malformed family key');
  const root=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/fam/${key}`;
  let token;
  /* sign in only when an account is configured (needed once the locked rules are published) */
  function headers(){
    if(token===undefined){
      token='';
      if(env.FAMILY_EMAIL&&env.FAMILY_PASSWORD){
        const r=http('POST','https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+API_KEY,
          {email:env.FAMILY_EMAIL,password:env.FAMILY_PASSWORD,returnSecureToken:true},{Referer:SITE});
        if(r.status!==200||!r.json||!r.json.idToken)throw new Error('sign-in failed: '+((r.json&&r.json.error&&r.json.error.message)||r.status));
        token=r.json.idToken;
      }
    }
    return token?{Authorization:'Bearer '+token,Referer:SITE}:{Referer:SITE};
  }
  const fail=(what,r)=>{throw new Error(what+' failed: '+r.status+' '+((r.json&&(r.json.error&&r.json.error.message||(r.json[0]&&r.json[0].error&&r.json[0].error.message)))||''))};
  return{
    /* every session as stored (typed values kept, so a restore can send them back unchanged), oldest first */
    sessions(){
      const out=[];let after=null;
      for(;;){
        const q={from:[{collectionId:'sessions'}],orderBy:[{field:{fieldPath:'ts'},direction:'ASCENDING'},{field:{fieldPath:'__name__'},direction:'ASCENDING'}],limit:500};
        if(after)q.startAt={before:false,values:[after.fields.ts,{referenceValue:after.name}]};
        const r=http('POST',root+':runQuery',{structuredQuery:q},headers());
        if(r.status!==200||!Array.isArray(r.json))fail('reading sessions',r);
        const docs=r.json.filter(x=>x.document).map(x=>x.document);
        docs.forEach(d=>out.push({id:d.name.split('/').pop(),fields:d.fields}));
        if(docs.length<500)return out;
        after=docs[docs.length-1];
      }
    },
    /* null when there is no profile yet */
    profile(){
      const r=http('GET',root+'/profile/emmett',undefined,headers());
      if(r.status===404)return null;
      if(r.status!==200||!r.json)fail('reading the profile',r);
      return r.json.fields||{};
    },
    createSession(s){const r=http('POST',root+'/sessions?documentId='+encodeURIComponent(s.id),{fields:s.fields},headers());if(r.status===409)return false;if(r.status!==200)fail('adding session '+s.id,r);return true},
    saveProfile(fields){const r=http('PATCH',root+'/profile/emmett',{fields},headers());if(r.status!==200)fail('saving the profile',r)}
  };
}
module.exports={createClient,curlHttp,PROJECT,SITE};
