import http from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {priceOrder} from './public/menu.mjs';
const types={html:'text/html; charset=utf-8',css:'text/css',mjs:'text/javascript',jpg:'image/jpeg',svg:'image/svg+xml',ttf:'font/ttf'};
http.createServer(async(req,res)=>{
  const path=req.url.split('?')[0];
  if(req.method==='POST'&&path==='/api/orders'){
    try{
      let body='';
      for await(const chunk of req){body+=chunk;if(body.length>32768)throw Error();}
      const {name,items}=JSON.parse(body),total=priceOrder(items);
      if(typeof name!=='string'||!name.trim()||name.length>60)throw Error();
      const id=randomUUID(),order={id,name:name.trim(),items:items.map(({id,extra,qty,omit})=>({id,extra,qty,omit})),total,created:new Date().toISOString()};
      try{await mkdir('orders',{recursive:true});await writeFile(`orders/${id}.json`,JSON.stringify(order),{flag:'wx'});}
      catch{res.writeHead(503).end();return;}
      res.writeHead(201,{'Content-Type':'application/json'}).end(JSON.stringify({id,total}));
    }catch{res.writeHead(400).end();}
    return;
  }
  if(req.method!=='GET'||!(path==='/'||/^\/(?:index\.html|app\.mjs|menu\.mjs|style\.css|assets\/[\w-]+\.(?:jpg|svg|ttf))$/.test(path))){res.writeHead(404).end();return;}
  const file=path==='/'?'/index.html':path;
  try{const bytes=await readFile(new URL(`./public${file}`,import.meta.url));res.writeHead(200,{'Content-Type':types[file.split('.').pop()]}).end(bytes);}
  catch{res.writeHead(404).end();}
}).listen(process.env.PORT||3000,process.env.STACK_HOST,()=>console.log(`Stack House: http://localhost:${process.env.PORT||3000}`));
