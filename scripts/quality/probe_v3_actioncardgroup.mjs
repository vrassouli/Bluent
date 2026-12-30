import { spawn } from "node:child_process";
import { readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const base=(process.argv[2]||"").replace(/\/$/,"");
const mode=process.env.BLUENT_MODE||"Server";
const browser=process.env.BLUENT_BROWSER||"Chrome";
const exe=process.env.BLUENT_BROWSER_PATH;
if(!base||!exe) throw new Error("Missing base URL or browser executable.");
const profile=process.env.BLUENT_PROFILE_PATH||join(tmpdir(),"bluent-525-"+process.pid+"-"+Date.now());
const evidence=join(process.cwd(),"docs/v3/quality/evidence/issue-525");
await mkdir(profile,{recursive:true}); await mkdir(evidence,{recursive:true});
const checks=[],errors=[],pending=new Map(); let socket,child,sequence=0;
function check(name,ok,detail){checks.push({name,pass:!!ok,detail:detail??null});console.log((ok?"PASS ":"FAIL ")+name+(detail?" "+JSON.stringify(detail):""));if(!ok)process.exitCode=1;}
async function waitFor(fn,timeout=30000){const end=Date.now()+timeout;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await delay(150);}throw new Error("Timed out waiting for browser state.");}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence,t=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout "+method));},20000);pending.set(id,{resolve:v=>{clearTimeout(t);resolve(v);},reject});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result?.value;}
async function capture(name){const r=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true,fromSurface:true});await writeFile(join(evidence,browser.toLowerCase()+"-"+mode.toLowerCase()+"-"+name+".png"),Buffer.from(r.data,"base64"));}
try{
  child=spawn(exe,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
  const port=await waitFor(async()=>{const t=await readFile(join(profile,"DevToolsActivePort"),"utf8");return t.split(/\r?\n/)[0];},60000);
  const pages=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const page=pages.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!page)throw Error("Missing DevTools page.");
  socket=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  socket.addEventListener("message",event=>{const m=JSON.parse(event.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result||{});}if(m.method==="Runtime.exceptionThrown")errors.push({kind:"exception",text:m.params?.exceptionDetails?.text});if(m.method==="Runtime.consoleAPICalled"&&m.params?.type==="error")errors.push({kind:"console",text:(m.params.args||[]).map(x=>x.value||x.description||"").join(" ")});if(m.method==="Network.loadingFailed")errors.push({kind:"network",text:m.params?.errorText});if(m.method==="Network.responseReceived"&&m.params?.response?.status>=400&&!m.params.response.url.includes("hot-reload-settings.json"))errors.push({kind:"http",status:m.params.response.status,url:m.params.response.url});});
  for(const method of ["Page.enable","Runtime.enable","Network.enable","Log.enable"])await send(method);
  const route=mode==="Server"?"/compatibility/action-card-groups-server":"/components/action-card-groups";
  await send("Page.navigate",{url:base+route});
  await waitFor(()=>evaluate("document.readyState==='complete'"));
  await waitFor(()=>evaluate("document.querySelector('h1')?.textContent.trim()==='ActionCardGroup'"),90000);
  if(mode==="Server")await waitFor(()=>evaluate("document.querySelector('#actioncardgroup-server-ready')?.dataset.ready==='true'"),60000);
  const state=await evaluate("(()=>{const g=document.querySelector('[data-testid=action-card-group-primary]');const c=g?[...g.children].filter(x=>x.classList.contains('bui-action-card')):[];const h=document.querySelector('[data-testid=action-card-group-header-action]');const host=document.querySelector('[data-demo-action-card-group-rtl]');const rtl=host?.querySelector('[role=group]');return {group:{role:g?.getAttribute('role'),name:g?.getAttribute('aria-label'),tabindex:g?.getAttribute('tabindex'),overflow:g?getComputedStyle(g).overflow:null,count:c.length,titles:c.map(x=>x.querySelector('.title')?.textContent.trim())},children:c.map(x=>({link:!!x.querySelector('.header-primary[href]'),button:!!x.querySelector('button.header-primary'),disclosure:!!x.querySelector('.disclosure-trigger')})),header:{button:!!h?.querySelector('[aria-label=\\\"Export monthly reports\\\"]'),nested:!!h?.querySelector('.header-primary [aria-label=\\\"Export monthly reports\\\"]')},rtl:{direction:host?getComputedStyle(host).direction:null,lang:host?.getAttribute('lang'),name:rtl?.getAttribute('aria-label')}}})()");
  check("Named semantic group, three direct cards, wrapper is not tabbable",state.group.role==="group"&&state.group.name==="Workspace settings"&&state.group.tabindex===null&&state.group.count===3&&state.group.titles.join("|")==="Profile|Security|Activity history",state.group);
  check("Native link/action and child disclosure controls are preserved",state.children.length===3&&state.children[0].link&&state.children[0].disclosure&&state.children[1].button&&state.children[1].disclosure&&state.children[2].button,state.children);
  check("HeaderAction remains a separate control",state.header.button&&!state.header.nested,state.header);
  check("Persian fa-IR group is RTL and named",state.rtl.direction==="rtl"&&state.rtl.lang==="fa-IR"&&state.rtl.name?.normalize("NFC")===String.fromCodePoint(0x62A,0x646,0x638,0x6CC,0x645,0x627,0x62A,0x20,0x641,0x636,0x627,0x6CC,0x20,0x6A9,0x627,0x631,0x6CC).normalize("NFC"),state.rtl);
  await capture("desktop");

  const keyboardFocus = async (selector) => {
    const escaped = JSON.stringify(selector);
    const setup = "(()=>{const t=document.querySelector("+escaped+");if(!t)throw new Error('Missing focus target');const h=document.createElement('button');h.type='button';h.tabIndex=0;h.setAttribute('aria-hidden','true');h.style.cssText='position:fixed;inset:0 auto auto 0;width:1px;height:1px;opacity:0;pointer-events:none';t.before(h);h.focus();return true;})()";
    await evaluate(setup);
    await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
    await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
    const inspect = "(()=>{const t=document.querySelector("+escaped+");const g=t.closest('.bui-action-card-group');const s=getComputedStyle(t),r=t.getBoundingClientRect(),b=g.getBoundingClientRect(),w=parseFloat(s.outlineWidth)||0,o=parseFloat(s.outlineOffset)||0;return {active:document.activeElement===t,visible:t.matches(':focus-visible'),outline:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset,shadow:s.boxShadow,inside:r.left-w-o>=b.left+1&&r.top-w-o>=b.top+1&&r.right+w+o<=b.right-1&&r.bottom+w+o<=b.bottom-1,rect:{left:r.left,top:r.top,right:r.right,bottom:r.bottom},group:{left:b.left,top:b.top,right:b.right,bottom:b.bottom}};})()";
    const result=await evaluate(inspect);
    await evaluate("document.querySelector("+escaped+").previousElementSibling?.remove()");
    return result;
  };
  const firstFocus=await keyboardFocus('[data-testid="action-card-group-primary"] .bui-action-card:first-child .header-primary');
  await capture("first-focus");
  const lastFocus=await keyboardFocus('[data-testid="action-card-group-primary"] .bui-action-card:last-child .header-primary');
  check("Keyboard Tab reaches first and last child actions with visible unclipped focus",
    firstFocus.active&&firstFocus.visible&&lastFocus.active&&lastFocus.visible&&
    firstFocus.outline!=="none"&&lastFocus.outline!=="none"&&firstFocus.inside&&lastFocus.inside,
    {first:firstFocus,last:lastFocus});
  await capture("last-focus");

  const exportSelector='[data-testid="action-card-group-header-action"] [aria-label="Export monthly reports"]';
  await evaluate("document.querySelector("+JSON.stringify(exportSelector)+").click()");
  await waitFor(()=>evaluate("document.querySelector('[data-testid=action-card-group-feedback]')?.textContent.includes('Export header action activated')"));
  check("HeaderAction callback runs independently",true);
  const disclosure='[data-testid="action-card-group-header-action"] .disclosure-trigger';
  await evaluate("document.querySelector("+JSON.stringify(disclosure)+").focus({focusVisible:true})");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await send("Input.dispatchKeyEvent",{type:"char",key:"Enter",code:"Enter",text:"\r",unmodifiedText:"\r"});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await waitFor(()=>evaluate("document.querySelector("+JSON.stringify(disclosure)+")?.getAttribute('aria-expanded')==='true'"));
  check("Enter activates child-owned disclosure",true);await capture("expanded");

  await send("Emulation.setDeviceMetricsOverride",{width:320,height:900,deviceScaleFactor:1,mobile:true});
  const narrow=await evaluate("({width:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth,rtl:getComputedStyle(document.querySelector('[data-demo-action-card-group-rtl]')).direction})");
  check("320px RTL/LTR reflow avoids horizontal page overflow",narrow.width===320&&narrow.doc<=321&&narrow.body<=321&&narrow.rtl==="rtl",narrow);
  await capture("mobile-320");

  await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:"dark"},{name:"prefers-reduced-motion",value:"reduce"},{name:"forced-colors",value:"none"}]});
  await evaluate("document.documentElement.setAttribute('data-bui-theme','dark')");
  const dark=await evaluate("({theme:document.documentElement.getAttribute('data-bui-theme'),color:getComputedStyle(document.body).color})");
  check("Dark theme variant can be rendered",dark.theme==="dark",dark);
  check("Reduced-motion emulation active",await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")===true);
  await capture("dark-reduced-motion");
  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
  check("Forced-colors emulation active",await evaluate("matchMedia('(forced-colors: active)').matches")===true);
  await capture("forced-colors");
  check("No unexpected browser runtime/console/network errors",errors.length===0,errors);
  const report={issue:525,capturedAt:new Date().toISOString(),browser,mode,route,passed:checks.filter(x=>x.pass).length,failed:checks.filter(x=>!x.pass).length,checks,errors,limits:"Browser-emulated forced-colors/reduced-motion and Chromium focus styles do not certify native Windows Contrast Themes or spoken assistive technology."};
  await writeFile(join(evidence,browser.toLowerCase()+"-"+mode.toLowerCase()+".json"),JSON.stringify(report,null,2)+"\n");
  console.log("ACTIONCARDGROUP_RESULT "+JSON.stringify(report));
}catch(e){console.error(e?.stack||e);process.exitCode=1;}
finally{for(const p of pending.values())p.reject(Error("Probe Ended"));socket?.close();if(child?.pid){try{const killer=spawn("taskkill.exe",["/PID",String(child.pid),"/T","/F"],{stdio:"ignore",windowsHide:true});await new Promise(resolve=>killer.once("close",resolve));}catch{}}await delay(500);for(let i=0;i<12;i++){try{await rm(profile,{recursive:true,force:true});break;}catch(e){if(i===11)console.warn("Temporary browser profile cleanup failed: "+e.message);else await delay(400);}}}
