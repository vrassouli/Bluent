import { OtpField } from './OtpField/OtpField';

// --- Idempotency guard ---
let lastRunStamp = 0;
function runOncePerTick(fn: () => void) {
    const now = Date.now();
    if (now - lastRunStamp < 30) return; // collapse bursts
    lastRunStamp = now;
    fn();
}

function initOtpFields(root: ParentNode = document) {
    const nodeList = (root as Document | Element).querySelectorAll?.('.bui-otp-field>.otp');
    const hosts: HTMLElement[] = nodeList ? Array.from(nodeList).filter(el => el instanceof HTMLElement) as HTMLElement[] : [];
    hosts.forEach(host => {
        if (host.getAttribute('data-otp-managed') === 'blazor') return;
        const hostId = host.id;
        if (hostId) {
            try {
                const otp = new OtpField();
                otp.init(hostId);
            } catch (e) {
                // eslint-disable-next-line no-console
                console.warn('OtpField init failed', e);
            }
        }
    });
}

function initComponents(root: ParentNode = document) {
    initOtpFields(root);
}

export function initializeBluentUI(root: ParentNode = document) {
    try {
        initComponents(root);
    } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Bluent UI initialization error', err);
    }
}

// --- Event wiring strategy ---
// 1. DOMContentLoaded (earlier than full load) for first paint
// 2. load as safety net
// 3. enhancedload (Blazor enhanced navigation) – fires on document (and via Blazor.addEventListener if available)
// 4. Expose manual trigger

function wireListeners() {
    // Already wired? (use a symbol flag)
    const FLAG = '__bluentListeners';
    if ((window as any)[FLAG]) return;
    (window as any)[FLAG] = true;

    // Initial DOM ready
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        runOncePerTick(() => initializeBluentUI(document));
    } else {
        document.addEventListener('DOMContentLoaded', () => runOncePerTick(() => initializeBluentUI(document)), { once: true });
    }

    // Load (late safety)
    window.addEventListener('load', () => runOncePerTick(() => initializeBluentUI(document)));

    // Enhanced navigation (Blazor .NET 8) – event is dispatched on document
    document.addEventListener('enhancedload', () => runOncePerTick(() => initializeBluentUI(document)));

    // If Blazor exposes addEventListener API (future / current), use it as well
    const blazorAny = (window as any).Blazor;
    if (blazorAny && typeof blazorAny.addEventListener === 'function') {
        try {
            blazorAny.addEventListener('enhancedload', () => runOncePerTick(() => initializeBluentUI(document)));
        } catch { /* silent */ }
    }

    // Manual global trigger (back-compat)
    (window as any).BluentInit = initializeBluentUI;
}

wireListeners();
