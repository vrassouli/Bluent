import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const origin=process.argv[2], browserPath=process.env.BLUENT_V3_LINE_BROWSER, reportPath=process.env.BLUENT_V3_LINE_REPORT;
const route=process.env.BLUENT_V3_LINE_ROUTE || '/components/basic-shapes';
const renderMode=process.env.BLUENT_V3_LINE_RENDER_MODE || 'Blazor WebAssembly Debug';
if(!origin||!browserPath||!reportPath) throw new Error("Usage: probe_v3_line.mjs <baseUrl>; browser/report env vars are required.");
const profile=await mkdtemp(join(tmpdir(),process.env.BLUENT_V3_LINE_PROFILE_PREFIX||"bluent-v3-537-line-"));
const checks=[],errors=[],networkFailures=[],pending=new Map();
let browser,socket,requestId=0,browserLog="";
function record(name,passed,detail=null){checks.push({name,passed:!!passed,detail});console.log((passed?"PASS ":"FAIL ")+name);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++requestId,t=setTimeout(()=>{pending.delete(id);reject(new Error("CDP timeout: "+method));},15000);pending.set(id,{resolve:v=>{clearTimeout(t);resolve(v);},reject:e=>{clearTimeout(t);reject(e);}});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.result?.description||r.exceptionDetails.text);return r.result?.value;}
async function until(fn,label,timeout=90000){const end=Date.now()+timeout;let last;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch(e){last=String(e);}await wait(250);}throw new Error("Timed out waiting for "+label+(last?": "+last:""));}
async function viewport(width,height){await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});await wait(800);}
async function clickAt(x,y){await send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});await send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});await send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",buttons:0,clickCount:1});await wait(400);}
async function key(k,c,v){await send("Input.dispatchKeyEvent",{type:"rawKeyDown",key:k,code:c,windowsVirtualKeyCode:v});await send("Input.dispatchKeyEvent",{type:"keyUp",key:k,code:c,windowsVirtualKeyCode:v});await wait(350);}
async function input(selector,value){const ok=await evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return false;e.value="+JSON.stringify(String(value))+";e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");if(!ok)throw new Error("Missing input "+selector);await wait(500);}
async function state(){return evaluate("(()=>{const c=document.querySelector('[aria-label=\"Interactive basic shapes preview\"]'),s=c?.querySelector('svg'),g=s?.querySelector('g[transform]'),h=g?.querySelector('g.bui-drawing-element:has(line)'),l=h?.querySelector('line');if(!c||!s||!g||!h||!l)return null;const x1=+l.getAttribute('x1'),y1=+l.getAttribute('y1'),x2=+l.getAttribute('x2'),y2=+l.getAttribute('y2'),m=l.getScreenCTM(),p1=new DOMPoint(x1,y1).matrixTransform(m),p2=new DOMPoint(x2,y2).matrixTransform(m),p=l.getPointAtLength(l.getTotalLength()/2).matrixTransform(m),dx=p2.x-p1.x,dy=p2.y-p1.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,r=c.getBoundingClientRect();return {canvas:{width:r.width,scrollWidth:c.scrollWidth,clientWidth:c.clientWidth},svg:{role:s.getAttribute('role'),label:s.getAttribute('aria-label'),tabIndex:s.tabIndex,width:s.getBoundingClientRect().width},line:{x1,y1,x2,y2,stroke:l.getAttribute('stroke'),strokeWidth:l.getAttribute('stroke-width'),length:l.getTotalLength()},host:{role:h.getAttribute('role'),label:h.getAttribute('aria-label'),tabIndex:h.tabIndex,shortcuts:h.getAttribute('aria-keyshortcuts'),selected:!!h.querySelector(':scope > g rect'),focused:document.activeElement===h,children:h.children.length},points:{mid:{x:p.x,y:p.y},near:{x:p.x+nx*10,y:p.y+ny*10},outside:{x:p.x+nx*25,y:p.y+ny*25}},doc:{width:document.documentElement.scrollWidth,viewport:innerWidth}};})()");}
try{
 browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--no-default-browser-check","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{windowsHide:true,stdio:["ignore","pipe","pipe"]});
 for(const s of [browser.stdout,browser.stderr])s.on("data",c=>browserLog=(browserLog+String(c)).slice(-5000));
 const port=await until(async()=>{try{return Number((await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]);}catch{return false;}},"Edge CDP port",45000);
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json(),target=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!target)throw new Error("CDP page missing");
 socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{socket.addEventListener("open",res,{once:true});socket.addEventListener("error",rej,{once:true});});
 socket.addEventListener("message",ev=>{const m=JSON.parse(String(ev.data));if(m.method==="Runtime.exceptionThrown")errors.push(m.params?.exceptionDetails?.text||"runtime exception");if(m.method==="Runtime.consoleAPICalled"&&m.params?.type==="error")errors.push(m.params.args?.map(x=>x.value||x.description).join(" ")||"console error");if(m.method==="Network.loadingFailed")networkFailures.push({id:m.params.requestId,error:m.params.errorText,canceled:m.params.canceled});if(!m.id)return;const w=pending.get(m.id);if(!w)return;pending.delete(m.id);m.error?w.reject(new Error(JSON.stringify(m.error))):w.resolve(m.result||{});});
 await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Page.navigate",{url:origin+route});
 await until(()=>evaluate("document.readyState==='complete'"),"document ready");
 await until(()=>evaluate("!!document.querySelector('[aria-label=\"Interactive basic shapes preview\"] svg g[transform] g.bui-drawing-element line')"),"Line DOM",120000);
 await until(()=>evaluate("!!document.querySelector('#basic-line-x1')&&!!document.querySelector('#basic-line-stroke-width')"),"Line inputs");
 if(renderMode==='InteractiveServer') await until(()=>evaluate("document.querySelector('#line-server-ready')?.getAttribute('data-ready')==='true'"),'InteractiveServer circuit ready',60000);
 await wait(1200);
 await evaluate("document.querySelector('[aria-label=\"Interactive basic shapes preview\"]').scrollIntoView({block:'center',inline:'nearest'})");
 await wait(500);
 let s=await state();
 record("Basic Shapes renders SVG canvas and named focusable Line host",!!s&&s.svg.role==="group"&&s.host.role==="group"&&s.host.tabIndex===0&&!!s.host.label,{svg:s?.svg,host:s?.host,line:s?.line});
 record("Line host advertises shared Enter/Escape keyboard shortcuts",!!s&&s.host.shortcuts?.includes("Enter")&&s.host.shortcuts?.includes("Escape"),s?.host.shortcuts);
 await evaluate("window.__linePointerDebug=[];const svg=document.querySelector('[aria-label=\\\"Interactive basic shapes preview\\\"] svg');svg.addEventListener('pointerdown',e=>{const a=svg.getBoundingClientRect(),b=e.target.getBoundingClientRect?e.target.getBoundingClientRect():null;window.__linePointerDebug.push({target:e.target.tagName,targetClass:e.target.getAttribute?.('class'),clientX:e.clientX,clientY:e.clientY,offsetX:e.offsetX,offsetY:e.offsetY,svgRect:{left:a.left,top:a.top,width:a.width,height:a.height},targetRect:b?{left:b.left,top:b.top,width:b.width,height:b.height}:null});},{capture:true});");
 await clickAt(s.points.near.x,s.points.near.y);await wait(500);s=await state();const nearDebug=await evaluate("window.__linePointerDebug");
 record("Pointer within 10px of Line exercises near-segment hit target",!!s?.host.selected,{point:s?.points.near,host:s?.host,pointer:nearDebug});
 await clickAt(s.points.mid.x,s.points.mid.y);await wait(500);s=await state();const midDebug=await evaluate("window.__linePointerDebug");
 record("Pointer on painted Line selects it",!!s?.host.selected,{point:s?.points.mid,host:s?.host,pointer:midDebug});
 await clickAt(s.points.outside.x,s.points.outside.y);await wait(500);s=await state();
 record("Pointer outside the segment target does not select Line",!s?.host.selected,{point:s?.points.outside,host:s?.host,pointer:await evaluate("window.__linePointerDebug")});
 const focused=await evaluate("(()=>{const h=document.querySelector('[aria-label=\"Interactive basic shapes preview\"] svg g.bui-drawing-element:has(line)');h?.focus();return !!h&&document.activeElement===h;})()");
 record("Line host is independently focusable",focused,await evaluate("document.activeElement?.getAttribute('aria-label')"));
 await key("Enter","Enter",13);s=await state();record("Enter selects focused Line",!!s?.host.selected,s?.host);
 await evaluate("document.querySelector('[aria-label=\"Interactive basic shapes preview\"] svg g.bui-drawing-element:has(line)').focus()");
 await key("Escape","Escape",27);s=await state();record("Escape clears focused Line selection",!s?.host.selected,s?.host);
 await input("#basic-line-x1",130);s=await state();record("Live X1 updates existing SVG Line",s?.line.x1===130,{actual:s?.line.x1});
 await input("#basic-line-stroke","#e03c3e");s=await state();record("Live Stroke updates SVG Line",s?.line.stroke?.toLowerCase()==="#e03c3e",{actual:s?.line.stroke});
 await input("#basic-line-stroke-width",8);s=await state();record("Live StrokeWidth updates SVG Line",s?.line.strokeWidth==="8",{actual:s?.line.strokeWidth});
 const before=await evaluate("(()=>{const l=document.querySelector('[aria-label=\"Interactive basic shapes preview\"] svg g.bui-drawing-element line');return ['x1','y1','x2','y2'].map(k=>l.getAttribute(k));})()");
 await evaluate("document.querySelector('.basic-shapes-preview').setAttribute('dir','rtl')");
 const after=await evaluate("(()=>{const l=document.querySelector('[aria-label=\"Interactive basic shapes preview\"] svg g.bui-drawing-element line');return ['x1','y1','x2','y2'].map(k=>l.getAttribute(k));})()");
 record("RTL does not mirror Line coordinates or endpoint order",JSON.stringify(before)===JSON.stringify(after),{before,after});
 await evaluate("document.querySelector('.basic-shapes-preview').removeAttribute('dir')");
 await viewport(1440,900);s=await state();record("Desktop canvas remains measurable",!!s&&s.canvas.width>0&&s.svg.width>0,s?.canvas);
 await viewport(390,844);s=await state();record("390px layout has no canvas/document horizontal overflow",!!s&&s.canvas.scrollWidth<=s.canvas.clientWidth+2&&s.doc.width<=s.doc.viewport+2,{canvas:s?.canvas,doc:s?.doc});
 await viewport(320,844);s=await state();record("320px layout has no canvas/document horizontal overflow",!!s&&s.canvas.scrollWidth<=s.canvas.clientWidth+2&&s.doc.width<=s.doc.viewport+2,{canvas:s?.canvas,doc:s?.doc});
 const specimens=await evaluate("(()=>({dark:!!document.querySelector('.basic-shapes-dark-surface svg line'),rtl:!!document.querySelector('.basic-shapes-example[dir=\"rtl\"] .basic-shapes-rtl-surface svg line'),fill:!!document.querySelector('#basic-line-fill[type=\"color\"]')}))()");
 record("Existing dark, RTL and color-control specimens remain available",specimens.dark&&specimens.rtl&&specimens.fill,specimens);
 await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
 const media=await evaluate("({forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})");
 record("Browser forced-colors and reduced-motion emulation is active",media.forced&&media.reduced,media);
 await send("Emulation.setEmulatedMedia",{features:[]});await viewport(1440,900);
 const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false,fromSurface:true});
 const report={issue:537,branch:"v3/issue-537-line",browser:browserPath,renderMode,url:origin+route,capturedAt:new Date().toISOString(),checks,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,runtimeExceptions:errors,networkFailures,limits:"Forced-colors/reduced-motion are browser emulation, not native Windows Contrast Themes, spoken screen-reader acceptance or physical-device touch certification. This harness does not perform pixel-diff sign-off."};
 await writeFile(reportPath,JSON.stringify(report,null,2));await writeFile(reportPath.replace(/\.json$/,".png"),Buffer.from(shot.data,"base64"));
 console.log(JSON.stringify({reportPath,passed:report.passed,failed:report.failed,checks,runtimeExceptions:errors,networkFailures},null,2));
 if(report.failed||errors.length||networkFailures.length)process.exitCode=1;
}catch(e){console.error(e);console.error("Browser log:",browserLog);process.exitCode=1;}
finally{socket?.close();if(browser&&browser.exitCode===null)browser.kill();await wait(500);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
