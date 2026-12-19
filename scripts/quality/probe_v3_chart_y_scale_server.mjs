import { spawn } from "node:child_process";
import { mkdtemp, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5088").replace(/\/$/,"");
const route="/compatibility/chart-y-scale-server";
const browserPath=process.env.BLUENT_CHART_BROWSER_PATH;
const browserName=process.env.BLUENT_CHART_BROWSER_NAME||"Microsoft Edge";
if(!browserPath) throw new Error("Missing Edge executable path");
const profile=await mkdtemp(join(tmpdir(),"bluent-v3-536-yscale-server-"));
const evidenceDir=join(process.cwd(),"docs","v3","quality","evidence","issue-536","runtime");
await mkdir(evidenceDir,{recursive:true});
const checks=[],errors=[],pending=new Map(),urls=new Map();
let browser,socket,sequence=0,handshake=null,signalR=false;

function check(name,passed,detail=null){
  checks.push({name,passed:!!passed,detail});
  console.log((passed?"PASS ":"FAIL ")+name);
  if(!passed) errors.push({kind:"assertion",name,detail});
}
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++sequence;
    const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout "+method));},20000);
    pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});
    socket.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression){
  const result=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails) throw Error(result.result?.description||result.exceptionDetails.text);
  return result.result?.value;
}
async function waitFor(fn,ms,label){
  const end=Date.now()+ms;
  while(Date.now()<end){try{const value=await fn();if(value)return value;}catch{}await delay(250);}
  throw Error("Timeout: "+label);
}
async function screenshot(label){
  const result=await send("Page.captureScreenshot",{format:"png",fromSurface:true});
  const path=join(evidenceDir,"edge-yscale-server-"+label+".png");
  await writeFile(path,Buffer.from(result.data,"base64"));
  return path;
}
async function click(selector){
  return evaluate("(()=>{const b=document.querySelector("+JSON.stringify(selector)+");if(!b||b.disabled)return false;b.click();return true;})()");
}
async function readScaleRuntime(){
  const expression=[
    "(async()=>{",
    "const url=new URL('/_content/Bluent.UI.Charts/bluent.ui.charts.js',location.origin).href;",
    "const module=await import(url);",
    "const ChartClass=module.ChartJs;",
    "const canvas=document.querySelector('canvas');",
    "const id=canvas?.id;",
    "const adapter=ChartClass?.instances?.get(id);",
    "const chart=adapter?._chart;",
    "const incoming=adapter?._currentConfig?.options?.scales?.y;",
    "const actual=chart?.options?.scales?.y; const yAxis=chart?.scales?.y;",
    "window.__yscaleProbe ??= {ChartClass,id,adapter,chart};",
    "return {hasAdapter:!!adapter,hasChart:!!chart,incomingDisplay:incoming?.display,incomingTitle:incoming?.title?.text,actualDisplay:actual?.display,actualTitle:actual?.title?.text,highValuePixel:yAxis?.getPixelForValue(10),lowValuePixel:yAxis?.getPixelForValue(3),sameAdapter:adapter===window.__yscaleProbe.adapter,sameChart:chart===window.__yscaleProbe.chart,points:(chart?.data?.datasets?.[0]?.data??[]).map(p=>({x:p.x,y:p.y}))};",
    "})()"
  ].join("");
  return evaluate(expression);
}
const report={issue:536,mode:"Production InteractiveServer",browser:browserName+" (headless CDP)",base,route,capturedAt:new Date().toISOString(),checks,errors,screenshots:[]};

try{
  browser=spawn(browserPath,[
    "--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions",
    "--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"
  ],{stdio:"ignore",windowsHide:true});
  const port=await waitFor(async()=>{
    const raw=await readFile(join(profile,"DevToolsActivePort"),"utf8").catch(()=>"");
    const value=Number(raw.trim().split(/\r?\n/)[0]);
    return value>0?value:null;
  },60000,"DevTools port");
  const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const target=tabs.find(tab=>tab.type==="page"&&tab.webSocketDebuggerUrl);
  if(!target) throw Error("No browser page target.");
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    socket.addEventListener("open",resolve,{once:true});
    socket.addEventListener("error",reject,{once:true});
  });
  socket.addEventListener("message",event=>{
    const message=JSON.parse(String(event.data));
    if(message.id){
      const waiter=pending.get(message.id);
      if(waiter){pending.delete(message.id);message.error?waiter.reject(Error(JSON.stringify(message.error))):waiter.resolve(message.result||{});}
    }
    if(message.method==="Network.requestWillBeSent") urls.set(message.params.requestId,message.params.request?.url||"");
    if(message.method==="Network.webSocketCreated"&&String(message.params.url).includes("/_blazor")) signalR=true;
    if(message.method==="Network.webSocketHandshakeResponseReceived") handshake=message.params.response?.status??null;
    if(message.method==="Runtime.exceptionThrown") errors.push({kind:"exception",text:message.params?.exceptionDetails?.text});
    if(message.method==="Runtime.consoleAPICalled"&&message.params?.type==="error") errors.push({kind:"console",text:(message.params.args||[]).map(item=>item.value||item.description||"").join(" ")});
    if(message.method==="Network.responseReceived"&&message.params.response?.status>=400) errors.push({kind:"http",status:message.params.response.status,url:message.params.response.url});
    if(message.method==="Network.loadingFailed"&&!String(message.params?.errorText||"").includes("ERR_ABORTED")){
      const url=urls.get(message.params.requestId)||"";
      if(!url.includes("hot-reload-settings.json")) errors.push({kind:"network",url,text:message.params.errorText});
    }
  });

  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:base+route});
  await waitFor(()=>evaluate("document.readyState==='complete'"),20000,"document ready");
  await waitFor(()=>evaluate("document.querySelector('h1')?.textContent?.includes('YScale InteractiveServer')===true"),60000,"probe page rendered");
  await waitFor(()=>evaluate("document.querySelector('#yscale-server-state')?.dataset.ready==='true'&&document.querySelector('canvas')?.width>0&&document.querySelector('canvas')?.height>0"),30000,"interactive chart ready");

  const initial=await evaluate("(()=>{const c=document.querySelector('canvas'),s=document.querySelector('#yscale-server-state');return{canvasCount:document.querySelectorAll('canvas').length,role:c?.getAttribute('role'),label:c?.getAttribute('aria-label'),tabIndex:c?.tabIndex,shortcuts:c?.getAttribute('aria-keyshortcuts'),describedBy:c?.getAttribute('aria-describedby'),direction:getComputedStyle(c).direction,ready:s?.dataset.ready,visible:s?.dataset.visible,text:s?.dataset.text,tableRows:document.querySelectorAll('#yscale-server-table tbody tr').length,tableHeaders:[...document.querySelectorAll('#yscale-server-table thead th')].map(x=>x.textContent.trim())};})()");
  check("InteractiveServer initializes one accessible Chart.js canvas",initial.canvasCount===1&&initial.ready==="true"&&initial.role==="img"&&initial.tabIndex===0&&!!initial.describedBy,initial);
  check("consumer supplies the semantic five-point X/Y table",initial.tableRows===5&&JSON.stringify(initial.tableHeaders)===JSON.stringify(["اندازه‌گیری (X)","مقدار مشاهده‌شده (Y)"]),initial);
  check("Chart retains keyboard navigation, accessible naming and Persian RTL direction",initial.label?.includes("numeric measurement")&&initial.shortcuts?.includes("ArrowRight")&&initial.direction==="rtl",initial);
  report.screenshots.push(await screenshot("initial"));

  const initialRuntime=await waitFor(async()=>{const x=await readScaleRuntime();return x?.hasChart&&x?.actualTitle==="مشاهده"?x:null;},15000,"initial Chart.js YScale runtime");
  check("initial y-scale options reach the live Chart.js instance",initialRuntime.incomingDisplay===true&&initialRuntime.actualDisplay===true&&initialRuntime.incomingTitle==="مشاهده"&&initialRuntime.actualTitle==="مشاهده",initialRuntime);
  check("numeric Scatter points retain their original Y value order",JSON.stringify(initialRuntime.points.map(p=>p.y))===JSON.stringify([10,7.5,3,6.2,8.4]),initialRuntime.points);
  check("Chart.js maps larger numeric Y values above smaller values",initialRuntime.highValuePixel < initialRuntime.lowValuePixel,{highValuePixel:initialRuntime.highValuePixel,lowValuePixel:initialRuntime.lowValuePixel});

  const toggleHidden=await click("#yscale-server-toggle");
  await waitFor(()=>evaluate("document.querySelector('#yscale-server-state')?.dataset.visible==='false'"),20000,"server y-axis hidden");
  const hiddenRuntime=await waitFor(async()=>{const x=await readScaleRuntime();return x?.actualDisplay===false&&x?.incomingDisplay===false?x:null;},15000,"live Chart.js axis hidden");
  check("Display=false reaches the live Chart.js y scale without replacing Chart",toggleHidden&&hiddenRuntime.sameAdapter&&hiddenRuntime.sameChart&&hiddenRuntime.actualDisplay===false,hiddenRuntime);
  report.screenshots.push(await screenshot("hidden"));

  const textSet=await evaluate("(()=>{const input=document.querySelector('#yscale-server-text');if(!input)return false;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;if(!setter)return false;setter.call(input,'مشاهده · عنوان زنده');input.dispatchEvent(new Event('input',{bubbles:true}));return true;})()");
  await waitFor(()=>evaluate("document.querySelector('#yscale-server-state')?.dataset.text==='مشاهده · عنوان زنده'"),20000,"server YScale title update");
  const changedRuntime=await waitFor(async()=>{const x=await readScaleRuntime();return x?.actualTitle==="مشاهده · عنوان زنده"&&x?.incomingTitle==="مشاهده · عنوان زنده"?x:null;},15000,"live Chart.js axis title update");
  check("Text update reaches adapter and live Chart.js y-axis title in place",textSet&&changedRuntime.sameAdapter&&changedRuntime.sameChart&&changedRuntime.actualDisplay===false,changedRuntime);
  report.screenshots.push(await screenshot("updated-title"));

  const toggleShown=await click("#yscale-server-toggle");
  await waitFor(()=>evaluate("document.querySelector('#yscale-server-state')?.dataset.visible==='true'"),20000,"server y-axis restored");
  const restoredRuntime=await waitFor(async()=>{const x=await readScaleRuntime();return x?.actualDisplay===true&&x?.incomingDisplay===true?x:null;},15000,"live Chart.js axis restored");
  check("Display=true restores the axis on the original Chart.js instance",toggleShown&&restoredRuntime.sameAdapter&&restoredRuntime.sameChart&&restoredRuntime.actualTitle==="مشاهده · عنوان زنده",restoredRuntime);
  check("production page establishes a SignalR circuit",signalR,{signalR,handshake});
  report.screenshots.push(await screenshot("restored"));

  await send("Emulation.setDeviceMetricsOverride",{width:320,height:900,deviceScaleFactor:1,mobile:false});
  const narrow=await evaluate("(()=>{const c=document.querySelector('canvas'),p=c?.parentElement?.getBoundingClientRect();return{canvas:c?.getBoundingClientRect().width,parent:p?.width,body:document.documentElement.scrollWidth,viewport:innerWidth};})()");
  check("narrow viewport keeps the Chart canvas within its host",narrow.canvas<=narrow.parent+1&&narrow.body<=narrow.viewport+1,narrow);
  report.screenshots.push(await screenshot("narrow-320"));

  check("no browser console, exception or HTTP errors",errors.length===0,errors);
  report.final={initial:initialRuntime,hidden:hiddenRuntime,changed:changedRuntime,restored:restoredRuntime,narrow};
}catch(error){
  report.signalR=signalR; report.handshake=handshake; report.requestUrls=[...urls.values()].filter(url=>/blazor|chart|_framework/i.test(url));
  try {
    report.diagnostics=await evaluate(`(async()=>{
      const state=document.querySelector('#yscale-server-state');
      const canvas=document.querySelector('canvas');
      const script=document.querySelector('script[src*="blazor.web"]');
      let bootstrap=null;
      try { const response=await fetch(script?.src); const source=await response.text(); bootstrap={status:response.status,type:response.headers.get('content-type'),encoding:response.headers.get('content-encoding'),length:source.length,head:source.slice(0,220)}; }
      catch(error) { bootstrap={error:String(error)}; }
      return {
        readyState:document.readyState,
        ready:state?.dataset.ready,
        visible:state?.dataset.visible,
        text:state?.dataset.text,
        script:script?{src:script.src,type:script.type,defer:script.defer,async:script.async,outer:script.outerHTML}:null,
        bootstrap,
        canvas:canvas?{width:canvas.width,height:canvas.height,rect:canvas.getBoundingClientRect().toJSON()}:null,
        blazor:typeof Blazor,
        resources:performance.getEntriesByType('resource').filter(x=>/blazor|chart|_framework|_blazor/i.test(x.name)).map(x=>({name:x.name,duration:x.duration,transferSize:x.transferSize,decodedBodySize:x.decodedBodySize,encodedBodySize:x.encodedBodySize})),
        bodyText:document.body.innerText.slice(0,500)
      };
    })()`);
  } catch(diagnosticError) { report.diagnosticError=String(diagnosticError); }  errors.push({kind:"fatal",text:String(error?.stack||error)});
}finally{
  try{socket?.close();}catch{}
  try{if(browser&&browser.exitCode===null)browser.kill();}catch{}
  await delay(200);
  report.finishedAt=new Date().toISOString();
  report.passed=checks.filter(item=>item.passed).length;
  report.failed=checks.filter(item=>!item.passed).length;
  const path=join(evidenceDir,"edge-yscale-server-runtime.json");
  await writeFile(path,JSON.stringify(report,null,2)+"\n","utf8");
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
  console.log(JSON.stringify({report:path,passed:report.passed,failed:report.failed,errors:errors.length},null,2));
}
if(errors.length)process.exitCode=1;
