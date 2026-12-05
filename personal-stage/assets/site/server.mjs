import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2),port=Number(args[args.indexOf('--port')+1]||5184);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Choose a port between 1024 and 65535');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8','.woff2':'font/woff2','.ttf':'font/ttf'};
const server=http.createServer(async(req,res)=>{try{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),target=path.resolve(root,'.'+(name==='/'?'/index.html':name)),relative=path.relative(root,target);
 if(relative.startsWith('..')||path.isAbsolute(relative)){res.writeHead(403);res.end();return}
 const data=await fs.readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);
}catch{res.writeHead(404);res.end('Not found')}});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?`Port ${port} in use; choose --port another-number`:error.message);process.exitCode=1});
server.listen(port,'127.0.0.1',()=>console.log(`Personal stage: http://127.0.0.1:${port}/`));
