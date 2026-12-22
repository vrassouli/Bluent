#!/usr/bin/env node
// Issue #421: local GitHub Pages-style 404.html fallback and base-path browser smoke.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, join, extname } from 'node:path';
const root = resolve(new URL('../../', import.meta.url).pathname);
const publishRoot = resolve(process.env.BLUENT_PAGES_PUBLISH_ROOT || '/tmp/bluent-issue421-wasm-publish/wwwroot');
const cdpPort = Number(process.env.BLUENT_CDP_PORT || 9223);
const routes = [['/components/accordion-panels','AccordionPanel']];
const evidencePath = join(root,'docs/v3/quality/evidence/issue-421/runtime/github-pages-404-fallback.json');
const checks=[],fallbacks=[],failures=[],responses=[];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.dll':'application/octet-stream','.dat':'application/octet-stream','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon'};
const server=createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith('/Bluent/')){res.writeHead(404);res.end();return;}const relative=decodeURIComponent(url.pathname.slice('/Bluent/'.length));let file=resolve(publishRoot,relative||'index.html');if(!file.startsWith(publishRoot)||!existsSync(file)||!statSync(file).isFile()){file=join(publishRoot,'404.html');fallbacks.push({path:url.pathname,method:req.method,served:'404.html'});res.writeHead(404,{'content-type':'text/html; charset=utf-8'});}else res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream'});createReadStream(file).pipe(res);});
const check=(name,pass,detail={})=>{checks.push({name,pass:!!pass,detail});console.log(`${pass?'PASS':'FAIL'} ${name}${pass?'':` ${JSON.stringify(detail)}`}`);if(!pass)failures.push({name,detail});};
const wait=ms=>new Promise(r=>setTimeout(r,ms));let cdp,tabId;
try{
 if(!existsSync(join(publishRoot,'index.html'))||!existsSync(join(publishRoot,'404.html')))throw new Error(`Publish output missing index.html/404.html: ${publishRoot}`);
 const listener=await new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server.address().port)));const origin=`http://127.0.0.1:${listener}/Bluent`,base=`http://127.0.0.1:${cdpPort}`;
 const version=await(await fetch(`${base}/json/version`)).json();const tabResponse=await fetch(`${base}/json/new?about:blank`,{method:'PUT'});if(!tabResponse.ok)throw new Error(`Could not create Chrome tab: ${tabResponse.status}`);const tab=await tabResponse.json();tabId=tab.id;cdp=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{cdp.addEventListener('open',resolve,{once:true});cdp.addEventListener('error',reject,{once:true});});let id=0;const pending=new Map();
 cdp.addEventListener('message',event=>{const m=JSON.parse(String(event.data));if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result||{});}if(m.method==='Network.responseReceived'){const x=m.params.response;responses.push({url:x.url,status:x.status,type:m.params.type});}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>{pending.delete(n);reject(new Error(`CDP timeout: ${method}`));},120000);pending.set(n,{resolve:x=>{clearTimeout(timer);resolve(x);},reject});cdp.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw new Error(x.exceptionDetails.text);return x.result?.value;};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 const entry=await fetch(`${origin}/`);const entryHtml=await entry.text();check('published base path is /Bluent/',/<base href="\/Bluent\/"/.test(entryHtml),{status:entry.status});check('GitHub Pages fallback is byte-identical to index.html',Buffer.compare(Buffer.from(entryHtml),await readFile(join(publishRoot,'404.html')))===0);
 for(const [route,marker] of routes){for(const phase of ['direct','refresh']){const target=origin+route;if(phase==='direct')await send('Page.navigate',{url:target});else await send('Page.reload',{ignoreCache:true});let state=null;const until=Date.now()+45000;while(Date.now()<until){state=await evaluate(`({ready:document.readyState,title:document.title,heading:[...document.querySelectorAll('h1')].map(x=>x.innerText).find(x=>x.includes(${JSON.stringify(marker)}))||null,base:document.querySelector('base')?.getAttribute('href'),url:location.pathname,errorVisible:(()=>{const e=document.querySelector('#blazor-error-ui');return !!e&&getComputedStyle(e).display!=='none'})()})`);if(state.ready==='complete'&&state.heading)break;await wait(200);}check(`${phase} ${route} boots from 404.html`,!!state&&state.ready==='complete'&&!!state.heading&&state.base==='/Bluent/'&&!state.errorVisible,state||{});}}
 const expected=fallbacks.filter(x=>x.method==='GET'&&routes.some(([route])=>x.path===`/Bluent${route}`));check('each deep-link navigation and refresh used the Pages 404 fallback',expected.length===routes.length*2,{expected:routes.length*2,actual:expected.length,expected});
 const bad=responses.filter(x=>x.status>=400&&!routes.some(([route])=>x.type==='Document'&&x.url.endsWith(route)));check('no non-document asset/network HTTP errors',bad.length===0,bad);
 const report={issue:421,mode:'local GitHub Pages static-host simulation',browser:version.Browser,origin,publishRoot,basePath:'/Bluent/',generatedAt:new Date().toISOString(),checksPassed:checks.filter(x=>x.pass).length,checksFailed:failures.length,checks,fallbacks,responses,failures};await writeFile(evidencePath,JSON.stringify(report,null,2)+'\n');console.log(`RESULT ${report.checksPassed}/${checks.length}; evidence ${evidencePath}`);if(failures.length)process.exitCode=1;
}catch(error){console.error(error);process.exitCode=1;}finally{try{cdp?.close();}catch{}await new Promise(resolve=>server.close(()=>resolve()));}
