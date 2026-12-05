import {createServer} from 'node:http';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {publicPaths} from './public-paths.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.bmp':'image/bmp','.png':'image/png','.bin':'application/octet-stream'};
export function makeServer() {
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    res.setHeader('Permissions-Policy','camera=(), geolocation=(), microphone=(self), on-device-speech-recognition=(self)');
    const host=`127.0.0.1:${res.socket.localPort}`;
    if(req.headers.host!==host || req.headers.origin && req.headers.origin!==`http://${host}` || !['GET','HEAD'].includes(req.method)) { res.writeHead(403).end('Denied'); return; }
    let name;
    try { name=decodeURIComponent(new URL(req.url,`http://${host}`).pathname).slice(1) || 'index.html'; } catch {res.writeHead(400).end('Bad path');return;}
    if(!publicPaths.includes(name)) {res.writeHead(404).end('Not a public lab resource');return;}
    try {
      const file=path.join(root,name),stat=await lstat(file);
      if(!stat.isFile() || stat.isSymbolicLink() || await realpath(file)!==file) throw new Error('Non-regular asset');
      const body=await readFile(file); res.setHeader('Content-Type',types[path.extname(name)]); res.setHeader('Content-Length',body.length);
      res.writeHead(200).end(req.method==='HEAD'?undefined:body);
    } catch {res.writeHead(404).end('Asset unavailable');}
  });
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if(process.versions.node!=='22.14.0') throw new Error('Use prepared Node 22.14.0; do not install dependencies.');
  const port=process.argv[2]===undefined?8798:Number(process.argv[2]);
  if(!Number.isInteger(port) || port<1024 || port>65535) throw new Error('Port must be 1024–65535');
  makeServer().listen(port,'127.0.0.1',()=>console.log(`Open http://127.0.0.1:${port} — local practice only. Ctrl+C stops the server.`));
}
