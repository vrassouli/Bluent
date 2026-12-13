import assert from 'node:assert/strict';
import ts from '../../src/Bluent.UI.Scripts/node_modules/typescript/lib/typescript.js';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const sourcePath = path.resolve('src/Bluent.UI.Scripts/src/MediaQuery/MediaQuery.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const javascript = ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS });
const module = { exports: {} };
const sandbox = { module, exports: module.exports, window: null, Promise };

let viewportWidth = 500;
const mediaQueries = [];
class FakeMediaQueryList {
  constructor(query) {
    this.query = query;
    this.threshold = Number(query.slice(query.indexOf(':') + 1, query.indexOf('px')).trim());
    this.matches = viewportWidth >= this.threshold;
    this.listeners = new Set();
  }
  addEventListener(type, listener) { assert.equal(type, 'change'); this.listeners.add(listener); }
  removeEventListener(type, listener) { assert.equal(type, 'change'); this.listeners.delete(listener); }
  notify() { for (const listener of [...this.listeners]) listener({ matches: this.matches, media: this.query }); }
}
const windowShim = {
  matchMedia(query) { const result = new FakeMediaQueryList(query); mediaQueries.push(result); return result; }
};
sandbox.window = windowShim;
vm.runInNewContext(javascript, sandbox, { filename: 'MediaQuery.ts' });
const { MediaQueryObserver } = module.exports;
assert.equal(typeof MediaQueryObserver.create, 'function');

const values = [];
const callback = { async invokeMethodAsync(name, value) { assert.equal(name, 'OnBreakpointChangedAsync'); values.push(value); } };
const observer = MediaQueryObserver.create(callback);
const settle = async () => { await new Promise(resolve => setTimeout(resolve, 0)); };
await settle();
assert.deepEqual(values, [0], 'initial sample resolves to Xs');
assert.equal(mediaQueries.length, 6, 'all six Bluent breakpoints are observed');
assert.ok(mediaQueries.every(query => query.listeners.size === 1), 'each query has exactly one listener');

const cases = [
  [575, 0], [576, 576], [767, 576], [768, 768], [991, 768],
  [992, 992], [1199, 992], [1200, 1200], [1399, 1200], [1400, 1400]
];
for (const [width, expected] of cases) {
  const before = values.length;
  viewportWidth = width;
  for (const query of mediaQueries) {
    const next = viewportWidth >= query.threshold;
    if (query.matches !== next) { query.matches = next; query.notify(); }
  }
  await settle();
  if (expected === (before === 0 ? 0 : values[before - 1])) assert.equal(values.length, before, `duplicate suppressed at ${width}px`);
  else { assert.equal(values.at(-1), expected, `boundary resolves correctly at ${width}px`); assert.equal(values.length, before + 1, `one callback at ${width}px`); }
}

const last = values.length;
for (const width of [767, 768, 767, 768]) {
  const before = values.length;
  viewportWidth = width;
  for (const query of mediaQueries) {
    const next = width >= query.threshold;
    if (query.matches !== next) { query.matches = next; query.notify(); }
  }
  await settle();
  assert.equal(values.length, before + 1, `rapid resize produces one notification at ${width}px`);
}
assert.deepEqual(values.slice(last), [576, 768, 576, 768], 'rapid resize callbacks preserve transition order');

observer.dispose();
observer.dispose();
assert.ok(mediaQueries.every(query => query.listeners.size === 0), 'all listeners are removed on disposal');
const beforeDisposedResize = values.length;
viewportWidth = 1400;
for (const query of mediaQueries) { query.matches = viewportWidth >= query.threshold; query.notify(); }
await settle();
assert.equal(values.length, beforeDisposedResize, 'events after disposal are ignored');
console.log(`MediaQuery JS probe passed: ${values.length} ordered callbacks; six thresholds, 10 boundary checks, duplicate suppression, rapid changes, idempotent disposal, zero remaining listeners.`);
