import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const home=await readFile(new URL('./index.html',import.meta.url));
const {CHAT_API_URL,CHAT_API_KEY,CHAT_MODEL}=process.env;
const json=(res,status,data)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify(data));
async function read(req){
 let body='';
 for await(const chunk of req){body+=chunk;if(body.length>60000)throw Error('Request too large');}
 return JSON.parse(body);
}
createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(home);return;}
 if(req.method!=='POST'||req.url!=='/api/chat'){json(res,404,{error:'Endpoint tidak ditemukan.'});return;}
 if(!CHAT_API_URL||!CHAT_API_KEY||!CHAT_MODEL){json(res,503,{error:'Isi konfigurasi API terlebih dahulu.'});return;}
 let messages;
 try {
  ({messages}=await read(req));
  if(!Array.isArray(messages)||messages.length<1||messages.length>11||
     !messages.every(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string'&&m.content.length<=3500)||
     messages.at(-1).role!=='user')throw Error('Bad request');
 }catch{json(res,400,{error:'Pesan tidak valid.'});return;}
 try{
  const endpoint=new URL(CHAT_API_URL);
  if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password)throw Error('HTTPS required');
  const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+CHAT_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({model:CHAT_MODEL,messages:messages.map(({role,content})=>({role,content}))}),signal:AbortSignal.timeout(40000)});
  if(!response.ok)throw Error('Provider unavailable');
  const reply=(await response.json()).choices?.[0]?.message?.content;
  if(typeof reply!=='string'||!reply.trim())throw Error('Empty reply');
  json(res,200,{reply:reply.slice(0,3500)});
 }catch{json(res,502,{error:'Penyedia chat tidak mengembalikan jawaban.'});}
}).listen(Number(process.env.PORT||4180),'127.0.0.1');
