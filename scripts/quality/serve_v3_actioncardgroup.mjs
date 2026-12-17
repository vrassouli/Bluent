import { createServer } from "node:http";
import { stat, readFile } from "node:fs/promises";
import { resolve, extname, join, sep } from "node:path";

const root=resolve(process.argv[2]||"");
const port=Number(process.argv[3]||0);
if(!root||!Number.isInteger(port)||port<1||port>65535)throw new Error("Usage: node serve_v3_actioncardgroup.mjs <wwwroot> <port>");
const base="/Bluent";
const types={
  ".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".wasm":"application/wasm",
  ".dll":"application/octet-stream",".dat":"application/octet-stream",".pdb":"application/octet-stream",
  ".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf",".svg":"image/svg+xml",".png":"image/png",
  ".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".ico":"image/x-icon",".webmanifest":"application/manifest+json",
  ".xml":"application/xml; charset=utf-8",".txt":"text/plain; charset=utf-8",".map":"application/json"
};
const server=createServer(async(req,res)=>{
  if(req.method!=="GET"&&req.method!=="HEAD"){res.writeHead(405);res.end();return;}
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);}catch{res.writeHead(400);res.end();return;}
  if(pathname===base) pathname=base+"/";
  if(pathname===base+"/") pathname="/";
  else if(pathname.startsWith(base+"/")) pathname=pathname.slice(base.length);
  let file=resolve(root,"."+pathname);
  if(!file.startsWith(root+sep)&&file!==root){res.writeHead(403);res.end();return;}
  try{
    let info=await stat(file);
    if(info.isDirectory()){file=join(file,"index.html");info=await stat(file);}
    const body=req.method==="HEAD"?null:await readFile(file);
    res.writeHead(200,{"Content-Type":types[extname(file).toLowerCase()]||"application/octet-stream","Content-Length":info.size,"Cache-Control":"no-cache"});
    res.end(body);
  }catch{
    if(extname(pathname)){res.writeHead(404);res.end("Not found");return;}
    try{
      const index=join(root,"index.html"),info=await stat(index),body=req.method==="HEAD"?null:await readFile(index);
      res.writeHead(200,{"Content-Type":types[".html"],"Content-Length":info.size,"Cache-Control":"no-cache"});
      res.end(body);
    }catch{res.writeHead(500);res.end("Published WebAssembly index.html is missing.");}
  }
});
server.listen(port,"127.0.0.1",()=>process.stdout.write("Bluent v3 static WASM QA server on http://127.0.0.1:"+port+base+"/ root="+root+"\n"));
