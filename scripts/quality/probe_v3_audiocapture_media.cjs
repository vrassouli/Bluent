#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const sourcePath = path.join(root, 'src/Bluent.UI.Scripts/src/AudioCapture/MediaCapture.ts');
const tsPath = require.resolve('typescript', { paths: [path.join(root, 'src/Bluent.UI.Scripts')] });
const ts = require(tsPath);
const compiled = ts.transpile(fs.readFileSync(sourcePath, 'utf8'), { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 });
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bluent-audiocapture-'));
fs.writeFileSync(path.join(tempDir, 'MediaCapture.cjs'), compiled);
const { MediaCapture } = require(path.join(tempDir, 'MediaCapture.cjs'));

let getUserMediaImpl, streams, recorderInstances, actualMimeType, supportedMimeTypes, rejectPreferredMime;
class FakeTrack { constructor() { this.stopCount = 0; } stop() { this.stopCount++; } }
class FakeStream { constructor() { this.tracks = [new FakeTrack()]; } getTracks() { return this.tracks; } }
class FakeMediaRecorder {
    static isTypeSupported(type) { return supportedMimeTypes.has(type); }
    constructor(stream, options) {
        if (options && rejectPreferredMime) throw new DOMException('Rejected preferred MIME', 'NotSupportedError');
        this.stream = stream; this.mimeType = options?.mimeType || actualMimeType; this.state = 'inactive';
        this.ondataavailable = this.onstart = this.onstop = this.onerror = null;
        this.options = options; recorderInstances.push(this);
    }
    start() { this.state = 'recording'; this.onstart?.(new Event('start')); }
    stop() {
        if (this.state === 'inactive') throw new DOMException('Inactive', 'InvalidStateError');
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['audio-data'], { type: this.mimeType }) });
        this.onstop?.(new Event('stop'));
    }
    fail(name = 'NotReadableError') {
        this.onerror?.(Object.assign(new Event('error'), { error: new DOMException(name, name) }));
    }
}
function reset() {
    streams = []; recorderInstances = []; actualMimeType = 'audio/webm;codecs=opus';
    supportedMimeTypes = new Set(['audio/ogg; codecs=opus']); rejectPreferredMime = false;
    getUserMediaImpl = async () => { const stream = new FakeStream(); streams.push(stream); return stream; };
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia: (...args) => getUserMediaImpl(...args) } } });
    globalThis.window = { isSecureContext: true };
    globalThis.MediaRecorder = FakeMediaRecorder;
}
(async () => {
    const results = [];
    const check = async (name, fn) => { await fn(); results.push(name); };

    reset(); await check('preferred MIME is negotiated and actual type is returned', async () => {
        const capture = new MediaCapture('audio/ogg; codecs=opus'); let output;
        capture.onStopped = blob => { output = blob; };
        assert.equal((await capture.start()).started, true);
        assert.deepEqual(recorderInstances[0].options, { mimeType: 'audio/ogg; codecs=opus' });
        capture.stop(); assert.equal(output.type, 'audio/ogg; codecs=opus');
        assert.equal(streams[0].tracks[0].stopCount, 1);
    });

    reset(); await check('unsupported preferred MIME falls back without mislabelling', async () => {
        const capture = new MediaCapture('audio/mp3'); let output;
        capture.onStopped = blob => { output = blob; };
        assert.equal((await capture.start()).started, true);
        assert.equal(recorderInstances[0].options, undefined);
        capture.stop(); assert.equal(output.type, actualMimeType);
    });

    reset(); rejectPreferredMime = true; await check('constructor rejection retries browser default', async () => {
        const capture = new MediaCapture('audio/ogg; codecs=opus');
        assert.equal((await capture.start()).started, true);
        assert.equal(recorderInstances.length, 1);
        assert.equal(recorderInstances[0].options, undefined);
        capture.dispose(); assert.equal(streams[0].tracks[0].stopCount, 1);
    });

    reset();
    window.isSecureContext = false;
    let insecurePrompted = false;
    getUserMediaImpl = async () => { insecurePrompted = true; throw new Error('getUserMedia must not be called in an insecure context'); };
    await check('insecure context reports a security failure instead of unsupported capability', async () => {
        const capture = new MediaCapture('audio/webm');
        assert.equal(capture.isSupported(), true, 'Keep the action available so it can explain the secure-context requirement.');
        assert.deepEqual(await capture.start(), { started: false, reason: 'security-error' });
        assert.equal(insecurePrompted, false);
    });

    reset(); getUserMediaImpl = async () => { throw new DOMException('Blocked', 'NotAllowedError'); };
    await check('permission denial maps to stable reason', async () => {
        const capture = new MediaCapture('audio/webm');
        assert.deepEqual(await capture.start(), { started: false, reason: 'permission-denied' });
    });

    reset(); await check('dispose stops tracks and suppresses late success callback', async () => {
        const capture = new MediaCapture('audio/webm'); let stopped = false;
        capture.onStopped = () => { stopped = true; };
        assert.equal((await capture.start()).started, true);
        capture.dispose(); assert.equal(streams[0].tracks[0].stopCount, 1);
        assert.equal(stopped, false); assert.equal(capture.state, 'inactive');
    });

    reset(); let resolveStream;
    getUserMediaImpl = () => new Promise(resolve => { resolveStream = resolve; });
    await check('dispose racing getUserMedia stops the late stream', async () => {
        const capture = new MediaCapture('audio/webm');
        const starting = capture.start(); capture.dispose();
        const lateStream = new FakeStream(); resolveStream(lateStream);
        assert.deepEqual(await starting, { started: false, reason: 'disposed' });
        assert.equal(lateStream.tracks[0].stopCount, 1); assert.equal(recorderInstances.length, 0);
    });

    reset(); await check('runtime recorder error emits failure and suppresses success', async () => {
        const capture = new MediaCapture('audio/webm'); let errorReason, stopped = false;
        capture.onCaptureError = reason => { errorReason = reason; };
        capture.onStopped = () => { stopped = true; };
        assert.equal((await capture.start()).started, true);
        recorderInstances[0].fail('NotReadableError');
        assert.equal(errorReason, 'device-unavailable'); assert.equal(stopped, false);
        assert.equal(streams[0].tracks[0].stopCount, 1);
    });

    reset(); await check('inactive recorder error immediately detaches handlers and releases microphone tracks', async () => {
        const capture = new MediaCapture('audio/webm');
        let errorReason, stopped = false;
        capture.onCaptureError = reason => { errorReason = reason; };
        capture.onStopped = () => { stopped = true; };
        assert.equal((await capture.start()).started, true);
        const recorder = recorderInstances[0];
        recorder.state = 'inactive';
        recorder.fail('NotReadableError');
        assert.equal(errorReason, 'device-unavailable');
        assert.equal(capture.state, 'inactive');
        assert.equal(streams[0].tracks[0].stopCount, 1);
        assert.equal(recorder.onstop, null);
        assert.equal(stopped, false);
    });

    assert.equal(results.length, 9);
    for (const result of results) console.log(`PASS ${result}`);
    console.log(`\n${results.length}/${results.length} media lifecycle assertions passed`);
})().catch(error => { console.error(error); process.exitCode = 1; })
    .finally(() => fs.rmSync(tempDir, { recursive: true, force: true }));
