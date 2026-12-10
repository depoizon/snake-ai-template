import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const types = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/demo.css', ['demo.css', 'text/css; charset=utf-8']],
  ['/chat.mjs', ['chat.mjs', 'text/javascript; charset=utf-8']],
  ['/depoizon-logo.png', ['depoizon-logo.png', 'image/png']],
]);
const assets = new Map(await Promise.all([...types].map(async ([url, [file, type]]) =>
  [url, { type, body: await readFile(new URL(file, import.meta.url)) }]
)));
const { CHAT_API_URL, CHAT_API_KEY, CHAT_MODEL } = process.env;
const settings = [CHAT_API_URL, CHAT_API_KEY, CHAT_MODEL];
const provider = settings.every(Boolean);
if (settings.some(Boolean) && !provider) throw new Error('Isi ketiga pengaturan CHAT_API untuk memakai penyedia.');
const endpoint = provider ? new URL(CHAT_API_URL) : null;
if (endpoint && (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password)) {
  throw new Error('CHAT_API_URL harus menggunakan HTTPS tanpa kredensial di URL.');
}
const json=(res,status,data)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify(data));
async function read(req){
 let body='';
 for await(const chunk of req){body+=chunk;if(body.length>60000)throw Error('Request too large');}
 return JSON.parse(body);
}
createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 const port = Number(process.env.PORT || 4180);
 if (!['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) {
  return json(res,421,{error:'Buka aplikasi lewat localhost.'});
 }
 const asset = assets.get(req.url);
 if (req.method === 'GET' && asset) return res.writeHead(200, {'Content-Type': asset.type}).end(asset.body);
 if (req.method === 'GET' && req.url === '/api/mode') return json(res,200,{provider});
 if(req.method!=='POST'||req.url!=='/api/chat'){json(res,404,{error:'Endpoint tidak ditemukan.'});return;}
 if (req.headers['content-type'] !== 'application/json') return json(res,415,{error:'Gunakan JSON.'});
 let messages;
 try {
  ({messages}=await read(req));
  if(!Array.isArray(messages)||messages.length<1||messages.length>11||
     !messages.every(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string'&&m.content.length<=3500)||
     messages.at(-1).role!=='user')throw Error('Bad request');
 }catch{json(res,400,{error:'Pesan tidak valid.'});return;}
 if (!provider) {
  const excerpt = messages.at(-1).content.trim().slice(0,140);
  return json(res,200,{reply:'Pesan demo diterima: “' + excerpt + '”.\n\nMode lokal ini memperlihatkan cara percakapan ditampilkan. Kamu bisa mengirim pesan lanjutan, membuka riwayat, atau membuat chat baru.'});
 }
 try{
  const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+CHAT_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({model:CHAT_MODEL,messages:messages.map(({role,content})=>({role,content}))}),signal:AbortSignal.timeout(40000)});
  if(!response.ok)throw Error('Provider unavailable');
  const reply=(await response.json()).choices?.[0]?.message?.content;
  if(typeof reply!=='string'||!reply.trim())throw Error('Empty reply');
  json(res,200,{reply:reply.slice(0,3500)});
 }catch{json(res,502,{error:'Penyedia chat tidak mengembalikan jawaban.'});}
}).listen(Number(process.env.PORT||4180),'127.0.0.1');
