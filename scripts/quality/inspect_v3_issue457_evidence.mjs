#!/usr/bin/env node
// #457: fail-closed verification of the retained real-browser reports and screenshots.
// Valid PNG integrity is not approved design parity or native accessibility certification.
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {inspectV3Png} from './inspect_v3_png_evidence.mjs';

const root='docs/v3/quality/evidence/issue-457';
const runs=[
  {folder:'Chrome-WASM',browser:'Chrome',mode:'WASM',expectedChecks:114,placements:true},
  {folder:'Edge-WASM',browser:'Edge',mode:'WASM',expectedChecks:114,placements:true},
  {folder:'Chrome-Server',browser:'Chrome',mode:'Server',expectedChecks:83,placements:false},
  {folder:'Edge-Server',browser:'Edge',mode:'Server',expectedChecks:83,placements:false}
];
const imageNames=(browser,mode)=>[
  'popover-'+browser+'.png',
  'popover-rtl-emulated-contrast-'+browser+'.png',
  'popover-stack-open-'+browser+'.png',
  'popover-stack-'+browser+'.png',
  ...(mode==='WASM'?['popover-theme-dark-open-'+browser+'.png']:[])
];
let assertions=0,screenshots=0;
const summary=[];
for(const run of runs){
  const dir=join(root,run.folder);
  const jsonName=`popover-${run.browser}.json`;
  const report=JSON.parse(await readFile(join(dir,jsonName),'utf8'));
  const failed=(report.checks??[]).filter(check=>!check.pass);
  if(report.schema!==1||report.browser!==run.browser||report.checks?.length!==run.expectedChecks||failed.length!==0||report.errors?.length!==0)
    throw Error(`${run.folder}: expected ${run.expectedChecks} successful checks, found ${report.checks?.length}; failed=${failed.length}; errors=${report.errors?.length}`);
  if(!Array.isArray(report.cleanupAttempts)||report.cleanupAttempts.length!==1||report.cleanupAttempts.some(x=>!x.supported||!/remaining=0/.test(x.output??'')))
    throw Error(`${run.folder}: owned QA browser cleanup is not proven complete`);
  const placementNames=['Top','TopStart','TopEnd','Bottom','BottomStart','BottomEnd','Left','LeftStart','LeftEnd','Right','RightStart','RightEnd'];
  const placementChecks=report.checks.filter(check=>placementNames.some(name=>check.name.startsWith('#457 '+name+' ')));
  if(run.placements){
    const names=['Top','TopStart','TopEnd','Bottom','BottomStart','BottomEnd','Left','LeftStart','LeftEnd','Right','RightStart','RightEnd'];
    const inventory=report.checks.find(check=>check.name==='#457 live showcase contains all twelve existing Placement triggers');
    if(!inventory?.pass||inventory.details?.count!==12||names.some(name=>!inventory.details.labels.includes(name)))
      throw Error(`${run.folder}: complete placement inventory is missing`);
    if(placementChecks.length!==24||placementChecks.some(check=>!check.pass))
      throw Error(`${run.folder}: expected the inventory plus 24 successful open/geometry/Escape checks, found ${placementChecks.length}`);
    const themeNames=[
      '#457 detached theme probe opens and exposes its real Bluent Switch',
      '#457 native Switch is a descendant of the open detached Popover surface',
      '#457 detached surface provides a stable Light-theme baseline',
      '#457 Dark theme updates the still-open detached surface without replacing its DOM identity',
      '#457 returning to Light restores original colors and preserves the open Popover',
      '#457 theme probe surface dismisses cleanly after round-trip'
    ];
    const themeChecks=report.checks.filter(check=>themeNames.includes(check.name));
    if(themeChecks.length!==themeNames.length||themeChecks.some(check=>!check.pass))
      throw Error(run.folder+': detached Light/Dark/Light runtime assertions incomplete or failed');
  }else if(placementChecks.length!==0){
    throw Error(`${run.folder}: Server compatibility fixture unexpectedly reports placement coverage`);
  }
  const images=[];
  for(const filename of imageNames(run.browser,run.mode)){
    const bytes=await readFile(join(dir,filename));
    const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
    const inspected=inspectV3Png(bytes,{width,height});
    if(inspected.evidenceLevel!=='valid-nonblank-png-only-not-approved-visual-parity'||inspected.uniqueSampleColors<4)
      throw Error(`${run.folder}/${filename}: screenshot integrity check did not pass`);
    images.push({file:filename,...inspected});
  }
  if(new Set(images.map(x=>x.sha256)).size!==images.length)
    throw Error(run.folder+': expected '+images.length+' distinct screenshots');
  report.imageEvidence={count:images.length,valid:true,classification:'valid-nonblank-png-only-not-approved-visual-parity',distinctSha256Count:images.length,images};
  await writeFile(join(dir,jsonName),JSON.stringify(report,null,2)+'\n','utf8');
  assertions+=report.checks.length;screenshots+=images.length;
  summary.push({browser:run.browser,mode:run.mode,checks:report.checks.length,failed:0,cleanup:'remaining=0',screenshots:images.length,sha256:images.map(x=>x.sha256)});
  console.log('PASS '+run.folder+': '+report.checks.length+'/'+report.checks.length+' assertions; '+images.length+' valid PNGs; browser cleanup remaining=0');
}
if(assertions!==394||screenshots!==18)throw Error(`Unexpected evidence totals: ${assertions} assertions / ${screenshots} screenshots`);
const manifest={issue:457,branch:'v3/issue-457-popover',browserAssertions:assertions,screenshots,classification:'valid-nonblank-png-only-not-approved-visual-parity',runs:summary};
await writeFile(join(root,'manifest.json'),JSON.stringify(manifest,null,2)+'\n','utf8');
console.log('POPOVER_ISSUE_457_EVIDENCE_RESULT '+JSON.stringify({issue:457,runs:summary.length,browserAssertions:assertions,screenshots}));