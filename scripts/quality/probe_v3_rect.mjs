import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const origin=process.argv[2], browserPath=process.env.BLUENT_V3_RECT_BROWSER, reportPath=process.env.BLUENT_V3_RECT_REPORT;
const route=process.env.BLUENT_V3_RECT_ROUTE || "/compatibility/basic-shapes-server";
const renderMode=process.env.BLUENT_V3_RECT_RENDER_MODE || "InteractiveServer";
if(!origin||!browserPath||!reportPath) throw new Error("Usage: probe_v3_rect.mjs <baseUrl>");
const profile=await mkdtemp(join(tmpdir(),process.env.BLUENT_V3_RECT_PROFILE_PREFIX||"bluent-v3-538-rect-"));
const checks=[],errors=[],networkFailures=[],pending=new Map();let browser,socket,requestId=0,browserLog="";
function record(name,passed,detail=null){checks.push({name,passed:!!passed,detail});console.log((passed?"PASS ":"FAIL ")+name);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++requestId,t=setTimeout(()=>{pending.delete(id);reject(new Error("CDP timeout: "+method));},15000);pending.set(id,{resolve:v=>{clearTimeout(t);resolve(v);},reject:e=>{clearTimeout(t);reject(e);}});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.result?.description||r.exceptionDetails.text);return r.result?.value;}
async function until(fn,label,timeout=90000){const end=Date.now()+timeout;let last;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch(e){last=String(e);}await wait(250);}throw new Error("Timed out waiting for "+label+(last?": "+last:""));}
async function viewport(width,height){await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});await wait(700);}
async function key(k,c,v){await send("Input.dispatchKeyEvent",{type:"rawKeyDown",key:k,code:c,windowsVirtualKeyCode:v});await send("Input.dispatchKeyEvent",{type:"keyUp",key:k,code:c,windowsVirtualKeyCode:v});await wait(350);}
async function rectState(){return evaluate("(()=>{const c=document.querySelector('[aria-label=\\\"Interactive basic shapes preview\\\"]'),s=c?.querySelector('svg'),hosts=[...(s?.querySelectorAll('g.bui-drawing-element')||[])],h=hosts.find(x=>x.querySelector('rect') && (x.getAttribute('aria-label')||'').startsWith('Rectangle, x 182, y 38')),r=h?.querySelector('rect'),b=r?.getBoundingClientRect(),handles=[...(h?.querySelectorAll('circle')||[])].map(x=>{const q=x.getBoundingClientRect();return {cx:q.left+q.width/2,cy:q.top+q.height/2,svgX:x.getAttribute('cx'),svgY:x.getAttribute('cy'),cursor:x.getAttribute('cursor')}});return c&&s&&h&&r?{canvas:{width:c.getBoundingClientRect().width,scrollWidth:c.scrollWidth,clientWidth:c.clientWidth},svg:{role:s.getAttribute('role'),tabIndex:s.tabIndex},host:{role:h.getAttribute('role'),label:h.getAttribute('aria-label'),tabIndex:h.tabIndex,shortcuts:h.getAttribute('aria-keyshortcuts'),selected:(h.getAttribute('aria-label')||'').includes('selected'),focused:document.activeElement===h,children:h.children.length},rect:{x:+r.getAttribute('x'),y:+r.getAttribute('y'),width:+r.getAttribute('width'),height:+r.getAttribute('height'),rx:r.getAttribute('rx'),ry:r.getAttribute('ry'),fill:r.getAttribute('fill'),stroke:r.getAttribute('stroke'),strokeWidth:r.getAttribute('stroke-width'),bounds:b?{left:b.left,top:b.top,width:b.width,height:b.height}:null},handles,doc:{width:document.documentElement.scrollWidth,viewport:innerWidth}}:null;})()");}
async function drag(from,to){await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:from.x,y:from.y});await send("Input.dispatchMouseEvent",{type:"mousePressed",x:from.x,y:from.y,button:"left",buttons:1,clickCount:1});await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:to.x,y:to.y,button:"left",buttons:1});await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:to.x,y:to.y,button:"left",buttons:0,clickCount:1});await wait(900);}
async function setInput(selector,value){const ok=await evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return false;e.value="+JSON.stringify(String(value))+";e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");if(!ok)throw new Error("Missing input "+selector);await wait(600);}
try{
 browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--no-default-browser-check","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{windowsHide:true,stdio:["ignore","pipe","pipe"]});
 for(const s of [browser.stdout,browser.stderr])s.on("data",c=>browserLog=(browserLog+String(c)).slice(-5000));
 const port=await until(async()=>{try{return Number((await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]);}catch{return false;}},"Edge CDP port",45000);
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json(),target=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!target)throw new Error("CDP page missing");
 socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{socket.addEventListener("open",res,{once:true});socket.addEventListener("error",rej,{once:true});});
 socket.addEventListener("message",ev=>{const m=JSON.parse(String(ev.data));if(m.method==="Runtime.exceptionThrown")errors.push(m.params?.exceptionDetails?.text||"runtime exception");if(m.method==="Runtime.consoleAPICalled"&&m.params?.type==="error")errors.push(m.params.args?.map(x=>x.value||x.description).join(" ")||"console error");if(m.method==="Network.loadingFailed")networkFailures.push({id:m.params.requestId,error:m.params.errorText,canceled:m.params.canceled});if(!m.id)return;const w=pending.get(m.id);if(!w)return;pending.delete(m.id);m.error?w.reject(new Error(JSON.stringify(m.error))):w.resolve(m.result||{});});
 await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Page.navigate",{url:origin+route});
 await until(()=>evaluate("document.readyState==='complete'"),"document ready");
 await until(()=>evaluate("!!document.querySelector('[aria-label=\\\"Interactive basic shapes preview\\\"] svg g.bui-drawing-element rect')"),"Rect DOM",120000);
 if(renderMode==="InteractiveServer") await until(()=>evaluate("document.querySelector('#line-server-ready')?.getAttribute('data-ready')==='true'"),"InteractiveServer circuit ready",60000);
 await wait(1300);await evaluate("document.querySelector('.basic-shapes-preview')?.scrollIntoView({block:'center',inline:'nearest'})");await wait(500);
 let s=await rectState();
 record("Production InteractiveServer renders Rect as a named focusable SVG group",!!s&&s.host.role==="group"&&s.host.tabIndex===0&&s.host.label.startsWith("Rectangle, x 182, y 38")&&s.rect.width===95&&s.rect.height===112,{host:s?.host,rect:s?.rect});
 record("Rect publishes geometry and SVG presentation attributes",!!s&&s.rect.rx==="12"&&s.rect.ry==="12"&&s.rect.fill==="#E8F4F3"&&s.rect.stroke==="#18599B"&&s.rect.strokeWidth==="3",s?.rect);
 const focused=await evaluate("(()=>{const h=[...document.querySelectorAll('g.bui-drawing-element')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Rectangle, x 182, y 38'));h?.focus();return !!h&&document.activeElement===h;})()");
 record("Rect host is keyboard focusable",focused);
 await key("Enter","Enter",13);s=await rectState();
 record("Enter selects focused Rect and exposes four corner handles",!!s?.host.selected&&s.handles.length===4,{host:s?.host,handles:s?.handles});
 const handle=s?.handles?.reduce((best,h)=>!best||(h.cx+h.cy)>(best.cx+best.cy)?h:best,null);
 if(!handle)throw new Error("Selected Rect did not expose corner handles");
 const before=s.rect;
 await drag({x:handle.cx,y:handle.cy},{x:handle.cx+12,y:handle.cy+8});s=await rectState();
 const delta={width:s?.rect.width-before.width,height:s?.rect.height-before.height};
 record("First pointer movement is included in production Rect corner resize",!!s&&Math.abs(delta.width-12)<=2&&Math.abs(delta.height-8)<=2,{before:before.width+"x"+before.height,after:s?.rect.width+"x"+s?.rect.height,delta,host:s?.host});
 record("Rect's opposite corner remains anchored after bottom-right resize",!!s&&Math.abs(s.rect.x-before.x)<=1&&Math.abs(s.rect.y-before.y)<=1,{before:{x:before.x,y:before.y},after:{x:s?.rect.x,y:s?.rect.y}});
 const resizedWidth=s?.rect.width;
 await setInput("#basic-rect-width",130);s=await rectState();record("Live Rect parameter updates the existing SVG model",s?.rect.width===130,{actual:s?.rect.width});await setInput("#basic-rect-width",resizedWidth);
 const coords=await evaluate("(()=>{const h=[...document.querySelectorAll('g.bui-drawing-element')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Rectangle, x 182, y 38'));const q=h?.querySelector('rect');return ['x','y','width','height'].map(k=>q?.getAttribute(k));})()");
 await evaluate("document.querySelector('.basic-shapes-preview')?.setAttribute('dir','rtl')");
 const rtlCoords=await evaluate("(()=>{const h=[...document.querySelectorAll('g.bui-drawing-element')].find(x=>(x.getAttribute('aria-label')||'').startsWith('Rectangle, x 182, y 38'));const q=h?.querySelector('rect');return ['x','y','width','height'].map(k=>q?.getAttribute(k));})()");
 record("RTL does not mirror Rect diagram geometry",JSON.stringify(coords)===JSON.stringify(rtlCoords),{before:coords,after:rtlCoords});await evaluate("document.querySelector('.basic-shapes-preview')?.removeAttribute('dir')");
 await viewport(1440,900);s=await rectState();record("Desktop Rect canvas remains measurable",!!s&&s.canvas.width>0&&s.rect.width>0,{canvas:s?.canvas});
 await viewport(390,844);s=await rectState();record("390px viewport has no canvas/document horizontal overflow",!!s&&s.canvas.scrollWidth<=s.canvas.clientWidth+2&&s.doc.width<=s.doc.viewport+2,{canvas:s?.canvas,doc:s?.doc});
 await viewport(320,844);s=await rectState();record("320px viewport has no canvas/document horizontal overflow",!!s&&s.canvas.scrollWidth<=s.canvas.clientWidth+2&&s.doc.width<=s.doc.viewport+2,{canvas:s?.canvas,doc:s?.doc});
 const dark=await evaluate("(()=>{const e=document.querySelector('.basic-shapes-dark-surface');const r=e?.querySelector('svg rect');return !!e&&!!r&&getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)'&&!!r.getAttribute('fill')})()");
 const rtl=await evaluate("!!document.querySelector('.basic-shapes-example[dir=rtl] .basic-shapes-rtl-surface svg rect')");
 record("Dark surface and RTL companion specimen remain present",dark&&rtl,{dark,rtl});
 await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
 const media=await evaluate("({forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})");
 record("Browser forced-colors and reduced-motion emulation is active",media.forced&&media.reduced,media);
 await send("Emulation.setEmulatedMedia",{features:[]});await viewport(1440,900);
 const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false,fromSurface:true});
 const report={issue:538,branch:"v3/issue-538-rect",commit:process.env.BLUENT_V3_RECT_SOURCE_COMMIT||"unknown",browser:browserPath,renderMode,url:origin+route,capturedAt:new Date().toISOString(),checks,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,runtimeExceptions:errors,networkFailures,limits:"Forced-colors/reduced-motion are browser emulation, not native OS Contrast Themes or spoken screen-reader acceptance. This harness does not perform pixel-diff sign-off."};
 await writeFile(reportPath,JSON.stringify(report,null,2));await writeFile(reportPath.replace(/\.json$/,".png"),Buffer.from(shot.data,"base64"));
 console.log(JSON.stringify({reportPath,passed:report.passed,failed:report.failed,checks,runtimeExceptions:errors,networkFailures},null,2));
 if(report.failed||errors.length||networkFailures.length)process.exitCode=1;
}catch(e){console.error(e);console.error("Browser log:",browserLog);process.exitCode=1;}
finally{socket?.close();if(browser&&browser.exitCode===null)browser.kill();await wait(500);await rm(profile,{recursive:true,force:true}).catch(()=>{});}