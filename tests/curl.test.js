// The real network call (curl) sends the method, headers and body exactly. Talks only to a server on this computer.
'use strict';
const {spawn}=require('child_process'),path=require('path');
const {curlHttp}=require(path.join(__dirname,'..','tools','firestore.js'));
const server=spawn(process.execPath,['-e',`require('http').createServer((q,r)=>{let b=[];q.on('data',d=>b.push(d));q.on('end',()=>{r.statusCode=q.url.includes('missing')?404:200;
r.end(JSON.stringify({m:q.method,u:q.url,h:q.headers,b:Buffer.concat(b).toString()}))})}).listen(0,'127.0.0.1',function(){console.log(this.address().port)})`]);
server.stdout.once('data',d=>{
  const base='http://127.0.0.1:'+String(d).trim(),fails=[];const need=(ok,m)=>{if(!ok)fails.push(m)};
  try{
    const body={structuredQuery:{limit:500,note:'quotes " back\slash ñ ✓ line\nbreak\ttab',values:[{referenceValue:'projects/p/databases/(default)/documents/a/b'}]},password:'p@ss "w" \ $x'};
    const r=curlHttp('POST',base+'/documents/fam/k:runQuery?a=1&b=(default)',body,{Authorization:'Bearer tok.en',Referer:'https://site.test/'});
    need(r.status===200&&r.json,'status and reply: '+r.status);
    need(r.json.m==='POST'&&r.json.u==='/documents/fam/k:runQuery?a=1&b=(default)','method and address: '+r.json.u);
    need(JSON.stringify(JSON.parse(r.json.b))===JSON.stringify(body),'the body arrives unchanged: '+r.json.b);
    need(r.json.h.authorization==='Bearer tok.en'&&r.json.h.referer==='https://site.test/'&&r.json.h['content-type']==='application/json','headers');
    const g=curlHttp('GET',base+'/missing',undefined,{});need(g.status===404&&g.json.m==='GET'&&g.json.b==='','a not-found reply is reported, not thrown');
    const p=curlHttp('PATCH',base+'/x',{fields:{}},{});need(p.json.m==='PATCH','PATCH');
  }catch(e){fails.push(e.message)}
  server.kill();
  if(fails.length){fails.forEach(f=>console.log('FAIL '+f));process.exit(1)}
  console.log('network calls: all good');
});
