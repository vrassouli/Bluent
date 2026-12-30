import { spawn } from "node:child_process";
import { mkdtemp, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5088").replace(/\/$/,"");
const route="/compatibility/chart-title-server";
const browserPath=process.env.BLUENT_CHART_BROWSER_PATH;
const browserName=process.env.BLUENT_CHART_BROWSER_NAME||"Microsoft Edge";
if(!browserPath) throw new Error("Missing Edge executable path");
const profile=await mkdtemp(join(tmpdir(),"bluent-v3-533-title-server-"));
const evidenceDir=join(process.cwd(),"docs","v3","quality","evidence","issue-533","runtime");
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
  const path=join(evidenceDir,"edge-title-server-"+label+".png");
  await writeFile(path,Buffer.from(result.data,"base64"));
  return path;
}
async function canvasData(){return evaluate("document.querySelector('canvas')?.toDataURL()??null");}
async function click(selector){
  return evaluate("(()=>{const b=document.querySelector("+JSON.stringify(selector)+");if(!b||b.disabled)return false;b.click();return true;})()");
}
const report={issue:533,mode:"Production InteractiveServer",browser:browserName+" (headless CDP)",base,route,capturedAt:new Date().toISOString(),checks,errors,screenshots:[]};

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
      if(waiter){
        pending.delete(message.id);
        message.error?waiter.reject(Error(JSON.stringify(message.error))):waiter.resolve(message.result||{});
      }
    }
    if(message.method==="Network.requestWillBeSent") urls.set(message.params.requestId,message.params.request?.url||"");
    if(message.method==="Network.webSocketCreated"&&String(message.params.url).includes("/_blazor")) signalR=true;
    if(message.method==="Network.webSocketHandshakeResponseReceived") handshake=message.params.response?.status??null;
    if(message.method==="Runtime.exceptionThrown") errors.push({kind:"exception",text:message.params?.exceptionDetails?.text});
    if(message.method==="Runtime.consoleAPICalled"&&message.params?.type==="error"){
      errors.push({kind:"console",text:(message.params.args||[]).map(item=>item.value||item.description||"").join(" ")});
    }
    if(message.method==="Network.responseReceived"&&message.params.response?.status>=400){
      errors.push({kind:"http",status:message.params.response.status,url:message.params.response.url});
    }
    if(message.method==="Network.loadingFailed"&&!String(message.params?.errorText||"").includes("ERR_ABORTED")){
      const url=urls.get(message.params.requestId)||"";
      if(!url.includes("hot-reload-settings.json")) errors.push({kind:"network",url,text:message.params.errorText});
    }
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:base+route});
  await waitFor(()=>evaluate("document.readyState==='complete'"),20000,"document ready");
  await waitFor(()=>evaluate("document.querySelector('h1')?.textContent?.includes('Title InteractiveServer')===true"),60000,"probe page rendered");
  await waitFor(()=>evaluate("document.querySelector('#title-server-state')?.dataset.ready==='true'&&document.querySelector('canvas')?.width>0&&document.querySelector('canvas')?.height>0"),90000,"interactive chart ready");

  const initial=await evaluate("(()=>{const c=document.querySelector('canvas'),s=document.querySelector('#title-server-state');return{canvasCount:document.querySelectorAll('canvas').length,role:c?.getAttribute('role'),label:c?.getAttribute('aria-label'),tabIndex:c?.tabIndex,shortcuts:c?.getAttribute('aria-keyshortcuts'),describedBy:c?.getAttribute('aria-describedby'),ready:s?.dataset.ready,visible:s?.dataset.visible,text:s?.dataset.text,tableRows:document.querySelectorAll('#title-server-table tbody tr').length,tableHeaders:[...document.querySelectorAll('#title-server-table thead th')].map(x=>x.textContent.trim())};})()");
  check("InteractiveServer route initializes the Chart.js canvas",initial.canvasCount===1&&initial.ready==="true",initial);
  check("Chart retains accessible name, focus stop and keyboard description",initial.role==="img"&&initial.label?.includes("actual and forecast")&&initial.tabIndex===0&&initial.shortcuts?.includes("ArrowRight")&&!!initial.describedBy,initial);
  check("consumer supplies a semantic three-column data table",initial.tableRows===6&&JSON.stringify(initial.tableHeaders)===JSON.stringify(["Month","Actual","Forecast"]),initial);
  check("Title starts visible with its initial text",initial.visible==="true"&&initial.text?.includes("Actual and forecast values"),initial);
  report.screenshots.push(await screenshot("initial"));

  const initialCanvas=await canvasData();
  const toggleHidden=await click("#title-server-toggle");
  await waitFor(()=>evaluate("document.querySelector('#title-server-state')?.dataset.visible==='false'"),20000,"server title hidden");
  const hiddenCanvas=await waitFor(async()=>{const value=await canvasData();return value&&value!==initialCanvas?value:null;},15000,"canvas redraw after hiding title");
  check("title visibility toggles off through the live server parameter",toggleHidden&&hiddenCanvas!==initialCanvas,{toggleHidden,canvasChanged:hiddenCanvas!==initialCanvas});
  report.screenshots.push(await screenshot("hidden"));

  const textSet=await evaluate("(()=>{const input=document.querySelector(\u0027#title-server-text\u0027);if(!input)return false;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,\u0027value\u0027)?.set;if(!setter)return false;setter.call(input,\u0027Persian title · revised live text\u0027);input.dispatchEvent(new Event(\u0027input\u0027,{bubbles:true}));return true;})()");
  await waitFor(()=>evaluate("document.querySelector(\u0027#title-server-state\u0027)?.dataset.text===\u0027Persian title · revised live text\u0027"),20000,"server title text update while hidden");
  const hiddenAfterTextCanvas=await canvasData();
  check("InteractiveServer receives title text changes while the title is hidden",textSet&&hiddenAfterTextCanvas===hiddenCanvas,{textSet,canvasRemainsHidden:hiddenAfterTextCanvas===hiddenCanvas});
  const toggleShown=await click("#title-server-toggle");
  await waitFor(()=>evaluate("document.querySelector(\u0027#title-server-state\u0027)?.dataset.visible===\u0027true\u0027"),20000,"server title shown");
  const changedTextCanvas=await waitFor(async()=>{const value=await canvasData();return value&&value!==hiddenCanvas?value:null;},15000,"canvas redraw with updated title text");
  check("showing the title paints the latest InteractiveServer text",toggleShown&&changedTextCanvas!==hiddenCanvas,{toggleShown,canvasChanged:changedTextCanvas!==hiddenCanvas});
  const visibleTextSet=await evaluate("(()=>{const input=document.querySelector(\u0027#title-server-text\u0027);if(!input)return false;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,\u0027value\u0027)?.set;if(!setter)return false;setter.call(input,\u0027Persian title · live edit while visible\u0027);input.dispatchEvent(new Event(\u0027input\u0027,{bubbles:true}));return true;})()");
  await waitFor(()=>evaluate("document.querySelector(\u0027#title-server-state\u0027)?.dataset.text===\u0027Persian title · live edit while visible\u0027"),20000,"server title visible text update");
  const visibleCanvas=await waitFor(async()=>{const value=await canvasData();return value&&value!==changedTextCanvas?value:null;},15000,"canvas redraw after visible title text update");
  check("input text edits redraw the visible Title through InteractiveServer",visibleTextSet&&visibleCanvas!==changedTextCanvas,{visibleTextSet,canvasChanged:visibleCanvas!==changedTextCanvas});
  report.screenshots.push(await screenshot("updated"));

  const final=await evaluate("(()=>{const s=document.querySelector('#title-server-state'),c=document.querySelector('canvas');return{visible:s?.dataset.visible,text:s?.dataset.text,canvas:{width:c?.width,height:c?.height,tabIndex:c?.tabIndex},tableRows:document.querySelectorAll('#title-server-table tbody tr').length,duplicateTitleText:[...document.querySelectorAll('p,span,h2,h3,h4')].filter(x=>x.textContent.trim()==='Persian title · live edit while visible').length};})()");
  check("title remains canvas-only without a duplicate semantic text node",final.duplicateTitleText===0,final);
  check("production page established a SignalR circuit",signalR, {signalR,handshake});
  check("no console, exception or HTTP errors",errors.length===0,errors);
  report.final=final;
}catch(error){
  errors.push({kind:"fatal",text:String(error?.stack||error)});
}finally{
  try{socket?.close();}catch{}
  try{if(browser&&browser.exitCode===null)browser.kill();}catch{}
  await delay(200);
  report.finishedAt=new Date().toISOString();
  report.passed=checks.filter(item=>item.passed).length;
  report.failed=checks.filter(item=>!item.passed).length;
  const path=join(evidenceDir,"edge-title-server-runtime.json");
  await writeFile(path,JSON.stringify(report,null,2)+"\n","utf8");
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
  console.log(JSON.stringify({report:path,passed:report.passed,failed:report.failed,errors:errors.length},null,2));
}
if(errors.length)process.exitCode=1;
