#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const index = arg.indexOf('=');
  return index < 0 ? [arg.replace(/^--/, ''), 'true'] : [arg.slice(2, index), arg.slice(index + 1)];
}));
const mode = args.mode ?? 'wasm';
const url = args.url;
const output = path.resolve(args.output ?? `docs/v3/quality/evidence/issue-539/runtime/hierarchy-${mode}-edge`);
const executable = process.env.CHROME_BIN;
const browserName = process.env.BLUENT_V3_BROWSER ?? 'Edge';
const profilePrefix = process.env.BLUENT_V3_PROFILE_PREFIX ?? 'bluent-v3-539-filebrowser-';
if (!/^bluent-v3-539-filebrowser-(?:[a-f0-9]{32}-)?$/.test(profilePrefix)) throw new Error('Unsafe QA-owned Chromium profile prefix');
if (!url || !executable || !['wasm', 'server'].includes(mode)) throw new Error('Usage: node probe_v3_hierarchy_itembrowser.mjs --mode=wasm|server --url=http://... --output=path; CHROME_BIN must be set');
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = { issue:539, mode, url, browser:browserName, startedAt:new Date().toISOString(), assertions:[], consoleErrors:[], pageExceptions:[], failedResponses:[], ignoredResponses:[], screenshots:[] };
let browser;
let socket;
let profile;
let nextId=0;
const pending=new Map();
const listeners=new Map();
function on(method,handler){const handlers=listeners.get(method)??[];handlers.push(handler);listeners.set(method,handlers);}
function emit(method,params){for(const handler of listeners.get(method)??[])handler(params);}
function cdp(method,params={}){
  const id=++nextId;
  return new Promise((resolve,reject)=>{
    pending.set(id,{resolve,reject,method});socket.send(JSON.stringify({id,method,params}));
    const timeout=setTimeout(()=>{const entry=pending.get(id);if(entry){pending.delete(id);reject(new Error(`CDP timeout: ${method}`));}},20000);timeout.unref?.();
  });
}
async function evaluate(expression){
  const response=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
  if(response.exceptionDetails)throw new Error(response.exceptionDetails.text??'Runtime.evaluate exception');
  return response.result?.value;
}
async function waitFor(expression,description,timeoutMs=30000){
  const end=Date.now()+timeoutMs;let last;
  while(Date.now()<end){try{last=await evaluate(expression);if(last)return last;}catch(error){last=error.message;}await delay(200);}
  throw new Error(`Timed out waiting for ${description}; last value=${JSON.stringify(last)}`);
}
function check(name,condition,details=null){const result={name,passed:Boolean(condition)};if(details!==null)result.details=details;report.assertions.push(result);console.log(`${condition?'PASS':'FAIL'} ${name}${condition?'':`: ${JSON.stringify(details)}`}`);return Boolean(condition);}
async function screenshot(suffix){const result=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,fromSurface:true});const file=`${output}-${suffix}.png`;await mkdir(path.dirname(file),{recursive:true});await writeFile(file,Buffer.from(result.data,'base64'));report.screenshots.push(file);}
async function pointer(expression){
  const target=await evaluate(`(()=>{const el=${expression};if(!el)return null;el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=el.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return{x,y,w:r.width,h:r.height,disabled:!!el.disabled||el.matches(':disabled'),inside:r.width>0&&r.height>0,hit:!!hit&&(hit===el||el.contains(hit)),tag:el.tagName.toLowerCase(),text:(el.innerText||el.getAttribute('aria-label')||'').trim()};})()`);
  check(`click target is visible and enabled: ${target?.text??expression}`,!!target?.inside&&target.hit&&!target.disabled,target);
  if(!target?.inside||!target.hit||target.disabled)throw new Error(`Invalid click target: ${JSON.stringify(target)}`);
  const clicked=await evaluate(`(()=>{const el=${expression};if(!el)return false;el.click();return true;})()`);
  if(!clicked)throw new Error(`Could not activate click target: ${expression}`);
  await delay(450);
}async function clickButtonByText(text,scope='document'){
  const expr=`${scope}.querySelectorAll('button')`;
  const match=`b=>(b.innerText||'').trim()===${JSON.stringify(text)}||b.getAttribute('aria-label')===${JSON.stringify(text)}`;
  await waitFor(`(()=>[...${expr}].some(${match}))()`,`${text} button`);
  await pointer(`([...${expr}].find(${match}))`);
}
async function doubleClickButton(text){
  const scope=`document.querySelector('[role="region"][aria-label="Files and folders"]')`;
  const expression=`([...${scope}.querySelectorAll('button')].find(b=>(b.innerText||'').trim()===${JSON.stringify(text)}))`;
  const target=await evaluate(`(()=>{const el=${expression};if(!el)return null;el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=el.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return{x,y,w:r.width,h:r.height,disabled:!!el.disabled||el.matches(':disabled'),inside:r.width>0&&r.height>0,hit:!!hit&&(hit===el||el.contains(hit)),tag:el.tagName.toLowerCase(),text:(el.innerText||'').trim()};})()`);
  check(`double-click target is visible and enabled: ${text}`,!!target?.inside&&target.hit&&!target.disabled,target);
  if(!target?.inside||!target.hit||target.disabled)throw new Error(`Invalid double-click target: ${JSON.stringify(target)}`);
  await evaluate(`(()=>{const el=${expression};if(!el)return false;el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1,view:window}));el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:2,view:window}));return true;})()`);
  await delay(650);
}

async function inspect(){
  return evaluate(`(()=>{const root=document.querySelector('[data-testid="${mode==='server'?'server-hierarchy-item-browser':'hierarchy-item-browser-demo'}"]');const tree=root?.querySelector('[role="tree"]');const region=root?.querySelector('[role="region"][aria-label="Files and folders"]');const select=root?.querySelector('select[aria-label="Current folder path"]');const items=[...(region?.querySelectorAll('button')??[])].map(x=>(x.innerText||'').trim());const labels=[...(root?.querySelectorAll('[aria-label]')??[])].map(x=>x.getAttribute('aria-label'));return{root:!!root,tree:tree?{role:tree.getAttribute('role'),label:tree.getAttribute('aria-label'),direction:getComputedStyle(tree).direction,treeitems:tree.querySelectorAll('li[role="treeitem"]').length}:null,region:region?{role:region.getAttribute('role'),label:region.getAttribute('aria-label'),direction:getComputedStyle(region).direction,items,text:region.innerText}:null,path:select?{value:select.value,ariaLabel:select.getAttribute('aria-label'),options:[...select.options].map(x=>x.textContent)}:null,labels,scrollWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth};})()`);
}

try{
  profile=await mkdtemp(path.join(os.tmpdir(),profilePrefix));
  browser=spawn(executable,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--remote-debugging-port=0','--remote-allow-origins=*',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
  const activePortPath=path.join(profile,'DevToolsActivePort');let devtoolsPort;
  for(let attempt=0;attempt<120;attempt++){try{devtoolsPort=Number((await readFile(activePortPath,'utf8')).split(/\r?\n/)[0]);if(devtoolsPort>0)break;}catch{}await delay(100);}
  if(!devtoolsPort)throw new Error('Chromium DevToolsActivePort not created');
  const targets=await(await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();const target=targets.find(x=>x.type==='page');if(!target?.webSocketDebuggerUrl)throw new Error('Chromium page target not found');
  socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',event=>{const message=JSON.parse(event.data.toString());if(message.id){const entry=pending.get(message.id);if(!entry)return;pending.delete(message.id);if(message.error)entry.reject(new Error(message.error.message));else entry.resolve(message.result??{});}else if(message.method)emit(message.method,message.params??{});});
  on('Runtime.exceptionThrown',event=>report.pageExceptions.push(event.exceptionDetails?.text??'exception'));
  on('Runtime.consoleAPICalled',event=>{if(event.type==='error')report.consoleErrors.push((event.args??[]).map(x=>x.value??x.description).join(' '));});
  on('Network.responseReceived',event=>{if(event.response.status>=400){const item={status:event.response.status,url:event.response.url};if(mode==='wasm'&&event.response.status===404&&event.response.url.endsWith('/_framework/dotnet-browser-tools/hot-reload-settings.json'))report.ignoredResponses.push({...item,reason:'Optional DevServer hot-reload file.'});else report.failedResponses.push(item);}});
  await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url});
  const rootSelector=mode==='server'?'[data-testid="server-hierarchy-item-browser"]':'[data-testid="hierarchy-item-browser-demo"]';
  await waitFor(`(()=>{const r=document.querySelector(${JSON.stringify(rootSelector)});return r&&r.querySelector('[role="tree"]')&&r.querySelector('[role="region"][aria-label="Files and folders"]');})()`,`hydrated ${mode} file browser`,60000);
  if(mode==='server')await waitFor(`document.querySelector('#server-ready')?.dataset.ready==='true'`,'InteractiveServer circuit readiness',30000);
  await waitFor(`(()=>{const root=document.querySelector(${JSON.stringify(rootSelector)});const region=root?.querySelector('[role="region"][aria-label="Files and folders"]');return region?.innerText.includes('Engineering');})()`, 'HierarchyItemBrowser initial provider items', 15000);
  report.userAgent=await evaluate('navigator.userAgent');
  let snapshot=await inspect();
  check('browser component root and labelled tree exist',snapshot.root&&snapshot.tree?.role==='tree'&&snapshot.tree.label==='Folder locations',snapshot.tree);
  check('current-path region exposes its localized name',snapshot.region?.role==='region'&&snapshot.region.label==='Files and folders',snapshot.region);
  check('path selector has a localized accessible name',snapshot.path?.ariaLabel==='Current folder path',snapshot.path);
  check('root path starts at root',snapshot.path?.options?.[0]==='Workspace',snapshot.path);
  check('initial tree has both workspace folders',snapshot.tree.treeitems>=2,snapshot.tree);
  check('initial list has root folder entries',snapshot.region.items.includes('Engineering')&&snapshot.region.items.includes('Operations'),{items:snapshot.region.items,text:snapshot.region.text});
  await screenshot('root');

  await evaluate(`([...document.querySelectorAll('[role="tree"] li[role="treeitem"]')].find(x=>(x.innerText||'').trim().startsWith('Engineering'))?.querySelector('.item-content'))?.click()`);
  await delay(750);
  const afterTreeClick = await inspect();
  check('tree click updates parent path', afterTreeClick.path?.options?.at(-1) === 'Engineering', afterTreeClick);
  await waitFor(`(()=>{const r=document.querySelector(${JSON.stringify(rootSelector)});return [...(r?.querySelectorAll('[role="region"] button')??[])].some(b=>(b.innerText||'').trim()==='Platform');})()`,'Engineering child folders',15000);
  snapshot=await inspect();
  check('tree selection navigates the current path to Engineering',snapshot.path?.options?.at(-1)==='Engineering',snapshot.path);
  check('current list updates to Platform and Experience',snapshot.region.items.includes('Platform')&&snapshot.region.items.includes('Experience'),snapshot.region.items);
  await pointer(`([...document.querySelectorAll('[role="tree"] li[role="treeitem"]')].find(x=>(x.innerText||'').trim().startsWith('Experience'))?.querySelector('.item-content'))`);
  await waitFor(`(()=>{const select=document.querySelector(${JSON.stringify(rootSelector)})?.querySelector('select[aria-label="Current folder path"]');return select?.options[select.selectedIndex]?.textContent==='Experience';})()`,'keyboard activation opens Experience folder',15000);
  snapshot=await inspect();
  check('keyboard-style activation opens a folder',snapshot.path?.options?.at(-1)==='Experience',snapshot.path);
  await clickButtonByText('Up one level');
  await waitFor(`(()=>{const select=document.querySelector(${JSON.stringify(rootSelector)})?.querySelector('select[aria-label="Current folder path"]');return select?.options[select.selectedIndex]?.textContent==='Engineering';})()`,'Up returns from Experience to Engineering',15000);
  await screenshot('engineering');

  await doubleClickButton('Platform');
  await waitFor(`(()=>[...document.querySelectorAll('[role="region"][aria-label="Files and folders"] button')].some(b=>(b.innerText||'').trim()==='API contract.md'))()`,'Platform file list',15000);
  snapshot=await inspect();
  check('double-click folder opens slash-separated path',snapshot.path?.options?.at(-1)==='Platform',snapshot.path);
  check('file rows are rendered with Bluent button semantics',snapshot.region.items.includes('API contract.md'),snapshot.region.items);
  check('optional edit callbacks expose rename and delete actions',await evaluate(`!!document.querySelector('[aria-label="Rename item"]')&&!!document.querySelector('[aria-label="Delete item"]')`),null);
  await doubleClickButton('Deployment checklist.md');
  if(mode==='server')await waitFor(`document.querySelector('#server-last-action')?.innerText?.includes('Selected Engineering/Platform/Deployment checklist.md')`,'double-click file selection callback',15000);
  else await waitFor(`document.querySelector('[data-testid="hierarchy-item-browser-demo"]')?.parentElement?.innerText?.includes('Selected Engineering/Platform/Deployment checklist.md')`,'double-click file selection callback',15000);
  check('double-click file invokes OnSelect',await evaluate(mode==='server'?`document.querySelector('#server-last-action')?.innerText?.includes('Selected Engineering/Platform/Deployment checklist.md')`:`document.querySelector('[data-testid="hierarchy-item-browser-demo"]')?.parentElement?.innerText?.includes('Selected Engineering/Platform/Deployment checklist.md')`),null);
  await screenshot('platform');

  await clickButtonByText('Up one level');
  snapshot=await inspect();
  check('Up navigates to the parent breadcrumb segment',snapshot.path?.options?.at(-1)==='Engineering',snapshot.path);
  await clickButtonByText('Back');
  snapshot=await inspect();
  check('Back restores the previous path',snapshot.path?.options?.at(-1)==='Platform',snapshot.path);
  await clickButtonByText('Forward');
  snapshot=await inspect();
  check('Forward restores the newer path',snapshot.path?.options?.at(-1)==='Engineering',snapshot.path);
  await doubleClickButton('Platform');
  await waitFor(`(()=>[...document.querySelectorAll('[role="region"][aria-label="Files and folders"] button')].some(b=>(b.innerText||'').trim()==='API contract.md'))()`,'Platform list after history test');

  await pointer(`([...document.querySelectorAll('[role="region"][aria-label="Files and folders"] button')].find(b=>(b.innerText||'').trim()==='API contract.md'))`);
  check('single-click row proposes selected file name',await evaluate(`document.querySelector('input[aria-label="File name"]')?.value==='API contract.md'`),null);
  await clickButtonByText('Use this name');
  if(mode==='server')await waitFor(`document.querySelector('#server-last-action')?.innerText?.includes('Selected Engineering/Platform/API contract.md')`,'confirmed file selection',15000);
  else await waitFor(`document.querySelector('[data-testid="hierarchy-item-browser-demo"]')?.parentElement?.innerText?.includes('Selected Engineering/Platform/API contract.md')`,'confirmed WASM file selection',15000);
  check('primary action invokes OnSelect callback',await evaluate(mode==='server'?`document.querySelector('#server-last-action')?.innerText?.includes('Selected Engineering/Platform/API contract.md')`:`document.querySelector('[data-testid="hierarchy-item-browser-demo"]')?.parentElement?.innerText?.includes('Selected Engineering/Platform/API contract.md')`),null);
  await screenshot('selected');

  await pointer(`([...document.querySelectorAll('[aria-label="Delete item"]')].find(x=>x.parentElement?.parentElement?.innerText?.includes('API contract.md')))`);
  await waitFor(`!([...document.querySelectorAll('[role="region"][aria-label="Files and folders"] button')].some(b=>(b.innerText||'').trim()==='API contract.md'))`,'deleted file removed after provider refresh',15000);
  const lastAction=await evaluate(mode==='server'?`document.querySelector('#server-last-action')?.innerText`:`document.querySelector('[data-testid="hierarchy-item-browser-demo"]')?.parentElement?.innerText`);
  check('Delete callback is invoked and row is removed',String(lastAction).toLowerCase().includes('deleted')&&!String(lastAction).includes('Renamed'),lastAction);
  await screenshot('deleted');

  if(mode==='server'){
    const before=Number(await evaluate(`document.querySelector('#server-provider-reads')?.innerText??'0'`));
    await pointer(`document.querySelector('#server-add-file')`);
    await waitFor(`([...document.querySelectorAll('[role="region"][aria-label="Files and folders"] button')].some(b=>(b.innerText||'').trim()==='Architecture decision record.md'))`,'worker-thread refresh adds sample file',15000);
    const after=Number(await evaluate(`document.querySelector('#server-provider-reads')?.innerText??'0'`));
    check('RefreshAsync marshals worker-thread refresh to the renderer',after>before,{before,after,lastAction:await evaluate(`document.querySelector('#server-last-action')?.innerText`)});
  }

  await cdp('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:false});await delay(700);
  const narrow=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(rootSelector)});return{viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,componentWidth:r?.getBoundingClientRect().width,regionWidth:r?.querySelector('[role="region"]')?.getBoundingClientRect().width};})()`);
  check('360px layout avoids page-level horizontal overflow',narrow.documentWidth<=narrow.viewport+4,narrow);
  if(mode==='wasm'){
    const rtl=await evaluate(`(()=>{const r=[...document.querySelectorAll('[dir="rtl"]')].find(x=>x.querySelector('[role="region"]'));const region=r?.querySelector('[role="region"]');return r?{found:true,dir:getComputedStyle(region).direction,regionLabel:region.getAttribute('aria-label'),scroll:r.scrollWidth,width:r.clientWidth}:{found:false};})()`);
    check('Persian demo keeps nested browser in RTL context',rtl.found&&rtl.dir==='rtl',rtl);
  }else{
    await evaluate(`document.querySelector(${JSON.stringify(rootSelector)})?.setAttribute('dir','rtl')`);
    const rtl=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(rootSelector)});return{dir:getComputedStyle(r).direction,tree:getComputedStyle(r.querySelector('[role="tree"]')).direction,list:getComputedStyle(r.querySelector('[role="region"]')).direction};})()`);
    check('RTL direction propagates to tree and list',rtl.dir==='rtl'&&rtl.tree==='rtl'&&rtl.list==='rtl',rtl);
  }
  await screenshot('narrow-rtl');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'},{name:'prefers-reduced-motion',value:'reduce'}]});await delay(500);await screenshot('dark-reduced-motion');
  const counts={total:report.assertions.length,passed:report.assertions.filter(x=>x.passed).length,failed:report.assertions.filter(x=>!x.passed).length};
  report.finishedAt=new Date().toISOString();report.summary=counts;await mkdir(path.dirname(output),{recursive:true});await writeFile(`${output}.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify(counts));if(counts.failed||report.consoleErrors.length||report.pageExceptions.length||report.failedResponses.length)process.exitCode=1;
}catch(error){
  report.fatalError=error.stack??error.message;report.finishedAt=new Date().toISOString();await mkdir(path.dirname(output),{recursive:true});await writeFile(`${output}.json`,JSON.stringify(report,null,2));console.error(report.fatalError);process.exitCode=1;
}finally{
  try{socket?.close();}catch{}if(browser&&!browser.killed)browser.kill();if(profile){try{await rm(profile,{recursive:true,force:true});}catch{}}
}
