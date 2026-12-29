'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..'), server=http.createServer((req,res)=>{
 const part=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(root,part.replace(/^\/LLamasGarage\//,'')+(part.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)||file.split(path.sep).includes('.git')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.pdf':'application/pdf'})[path.extname(file)]||'text/plain');
 fs.createReadStream(file).pipe(res);
});
module.exports={server};
