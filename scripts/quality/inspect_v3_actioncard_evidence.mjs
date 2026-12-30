#!/usr/bin/env node
// #453: validate retained browser screenshots; this is artifact integrity, not approved visual parity.
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {inspectV3Png} from './inspect_v3_png_evidence.mjs';

const root='docs/v3/quality/evidence/issue-453';
const runs=[
  ['chrome-server.json','chrome-server','Chrome','Server'],
  ['chrome-webassembly.json','chrome-webassembly','Chrome','WebAssembly'],
  ['edge-server.json','edge-server','Edge','Server'],
  ['edge-webassembly.json','edge-webassembly','Edge','WebAssembly']
];
const scenarios=[
  ['desktop',1440,1200],
  ['expanded-collapsed',1440,1200],
  ['forced-colors',1440,1200],
  ['mobile-320',320,900],
  ['mobile-rtl-320',320,900]
];
const names=await readdir(root);
let total=0;
for(const [jsonName,prefix,browser,mode] of runs){
  const file=join(root,jsonName);
  const report=JSON.parse(await readFile(file,'utf8'));
  if(report.issue!==453||report.browser!==browser||report.mode!==mode||report.passed!==16||report.failed!==0||report.checks?.length!==16||report.checks.some(c=>!c.pass)||report.errors?.length!==0)
    throw Error('Run report does not match the expected complete 16/16 result: '+jsonName);
  const images=[];
  for(const [scenario,viewportWidth,viewportHeight] of scenarios){
    const imageName=prefix+'-'+scenario+'.png';
    if(!names.includes(imageName))throw Error('Missing screenshot: '+imageName);
    const bytes=await readFile(join(root,imageName));
    const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
    const widthIsExpected=viewportWidth===1440?(width>=1425&&width<=1440):width===viewportWidth;
    if(!widthIsExpected||height<viewportHeight)
      throw Error('Screenshot does not cover the expected viewport '+viewportWidth+'x'+viewportHeight+': '+imageName+' is '+width+'x'+height);
    const evidence=inspectV3Png(bytes,{width,height});
    if(evidence.uniqueSampleColors<4)throw Error('Screenshot is blank/near-uniform: '+imageName);
    images.push({file:imageName,scenario,viewport:{width:viewportWidth,height:viewportHeight},capture:'full-page (captureBeyondViewport)',...evidence});
  }
  if(new Set(images.map(x=>x.sha256)).size!==images.length)
    throw Error('Expected five distinct screenshot hashes within '+prefix);
  report.imageEvidence={count:images.length,valid:true,classification:'valid-nonblank-png-only-not-approved-visual-parity',distinctSha256Count:new Set(images.map(x=>x.sha256)).size,images};
  await writeFile(file,JSON.stringify(report,null,2)+'\n','utf8');
  total+=images.length;
  console.log('PASS '+jsonName+': 16/16 browser assertions, 5 valid full-page PNGs, '+report.imageEvidence.distinctSha256Count+' unique SHA-256 digests');
}
if(total!==20)throw Error('Expected 20 screenshot artifacts, inspected '+total);
console.log('ACTIONCARD_EVIDENCE_RESULT '+JSON.stringify({issue:453,runs:runs.length,browserAssertions:64,screenshots:total,classification:'valid-nonblank-png-only-not-approved-visual-parity'}));
