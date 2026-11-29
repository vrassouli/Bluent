export class OtpField {
    private host: HTMLElement | null = null;
    private hiddenInput: HTMLInputElement | null = null;
    private cells: HTMLInputElement[] = [];
    private length: number = 4;
    private initialized = false;
    private autoSubmit = false;
    private autoSubmitTriggered = false;

    private onInputHandler = (e: Event) => this.onInput(e);
    private onKeyDownHandler = (e: KeyboardEvent) => this.onKeyDown(e);
    private onPasteHandler = (e: ClipboardEvent) => this.onPaste(e);
    private onFocusHandler = (e: FocusEvent) => this.onFocus(e);

    constructor() { }

    /**
     * Initialize OTP field behavior on the element with the given id or the element itself.
     * Does NOT dispatch synthetic input/change events on initial render.
     */
    public init(idOrElement: string | HTMLElement, forceReinit = false): void {
        const host = typeof idOrElement === 'string' ? document.getElementById(idOrElement) : idOrElement;
        if (!host) return;

        if (this.initialized) {
            if (!forceReinit && this.host === host) {
                this.sync();
                return;
            }
            this.dispose();
        }

        const existingOwner = (host as any).__otpOwner as OtpField | undefined;
        if (existingOwner && existingOwner !== this) {
            if (!forceReinit) return;
            existingOwner.dispose();
        }

        this.host = host;
        (host as any).__otpInited = true;
        (host as any).__otpOwner = this;

        this.bindFromDom();
        this.initialized = true;
    }

    /**
     * Synchronize JS state and cell listeners after Blazor parameter updates (e.g. Length, AutoSubmit, disabled).
     * Does NOT dispatch synthetic input/change events or trigger AutoSubmit.
     */
    public sync(): void {
        if (!this.host || !this.initialized) return;
        this.detachCellListeners();
        this.bindFromDom();
    }

    /** Cleanly remove all listeners and clear ownership markers. */
    public dispose(): void {
        this.detachCellListeners();
        if (this.host) {
            if ((this.host as any).__otpOwner === this) {
                delete (this.host as any).__otpOwner;
            }
            delete (this.host as any).__otpInited;
            this.host.removeAttribute('data-otp-synced-length');
        }
        this.cells = [];
        this.host = null;
        this.hiddenInput = null;
        this.initialized = false;
        this.autoSubmitTriggered = false;
    }

    private bindFromDom(): void {
        if (!this.host) return;

        const parsedLength = parseInt(this.host.getAttribute('data-otp-length') || '4', 10);
        this.length = Number.isFinite(parsedLength) && parsedLength >= 1 ? parsedLength : 1;

        const autoAttr = this.host.getAttribute('data-otp-auto-submit');
        this.autoSubmit = (autoAttr || '').toLowerCase() === 'true';

        const hiddenId = this.host.getAttribute('data-otp-hidden');
        this.hiddenInput = hiddenId ? document.getElementById(hiddenId) as HTMLInputElement | null : null;

        this.cells = Array.from(this.host.querySelectorAll<HTMLInputElement>('.otp-cell-input'));
        this.cells.forEach((inp, idx) => {
            inp.setAttribute('data-idx', String(idx));
            inp.addEventListener('input', this.onInputHandler);
            inp.addEventListener('keydown', this.onKeyDownHandler);
            inp.addEventListener('paste', this.onPasteHandler);
            inp.addEventListener('focus', this.onFocusHandler);
        });

        this.host.setAttribute('data-otp-synced-length', String(this.length));

        // Pre-populated complete values must NOT auto-submit on init or sync.
        const currentDigits = this.joinValue();
        this.autoSubmitTriggered = currentDigits.length >= this.length;
    }

    private detachCellListeners(): void {
        this.cells.forEach(inp => {
            inp.removeEventListener('input', this.onInputHandler);
            inp.removeEventListener('keydown', this.onKeyDownHandler);
            inp.removeEventListener('paste', this.onPasteHandler);
            inp.removeEventListener('focus', this.onFocusHandler);
        });
    }

    /**
     * Normalize ASCII 0-9, Persian U+06F0..U+06F9, and Arabic-Indic U+0660..U+0669 to ASCII 0-9,
     * stripping all non-digit characters and preserving leading zeros.
     */
    private normalizeDigits(s: string): string {
        if (!s) return '';
        let out = '';
        for (let i = 0; i < s.length; i++) {
            const code = s.charCodeAt(i);
            if (code >= 0x30 && code <= 0x39) {
                out += s[i];
            } else if (code >= 0x06F0 && code <= 0x06F9) {
                out += String.fromCharCode(0x30 + (code - 0x06F0));
            } else if (code >= 0x0660 && code <= 0x0669) {
                out += String.fromCharCode(0x30 + (code - 0x0660));
            }
        }
        return out;
    }

    private focusIdx(i: number): void {
        if (i >= 0 && i < this.cells.length && !this.cells[i].disabled) {
            this.cells[i].focus();
        }
    }

    private joinValue(): string {
        return this.cells.map(i => this.normalizeDigits(i.value).slice(0, 1)).join('');
    }

    private commitValue(): void {
        if (!this.hiddenInput || !this.host) return;
        const joined = this.joinValue().slice(0, this.length);
        this.hiddenInput.value = joined;

        const raw = this.host.getAttribute('data-otp-blazor-event') || 'onchange';
        const evtName = raw.startsWith('on') ? raw.slice(2) : raw;
        this.hiddenInput.dispatchEvent(new Event(evtName, { bubbles: true }));

        if (this.autoSubmit) {
            if (joined.length === this.length) {
                if (!this.autoSubmitTriggered) {
                    this.autoSubmitTriggered = true;
                    const form = this.hiddenInput.form || this.host.closest('form');
                    if (form) {
                        setTimeout(() => {
                            try {
                                if (typeof (form as any).requestSubmit === 'function') {
                                    (form as any).requestSubmit();
                                } else {
                                    form.submit();
                                }
                            } catch { /* swallow */ }
                        }, 0);
                    }
                }
            } else {
                this.autoSubmitTriggered = false;
            }
        } else {
            this.autoSubmitTriggered = false;
        }
    }

    private distributeFrom(startIdx: number, digits: string): void {
        if (!digits) return;
        const bounded = digits.slice(0, this.length);
        let p = 0;
        for (let i = startIdx; i < this.cells.length && p < bounded.length; i++) {
            if (this.cells[i].disabled) continue;
            this.cells[i].value = bounded[p++];
        }
        for (let i = 0; i < startIdx && p < bounded.length; i++) {
            if (this.cells[i].disabled) continue;
            this.cells[i].value = bounded[p++];
        }
        const firstEmpty = this.cells.findIndex(inp => !inp.disabled && inp.value === '');
        this.focusIdx(firstEmpty === -1 ? this.cells.length - 1 : firstEmpty);
        this.commitValue();
    }

    private onInput(e: Event): void {
        const t = e.target;
        if (!(t instanceof HTMLInputElement) || t.disabled) return;
        const idx = parseInt(t.getAttribute('data-idx') || '0', 10);
        const v = this.normalizeDigits(t.value);
        if (v.length === 0) {
            t.value = '';
            this.commitValue();
            return;
        }
        if (v.length > 1) {
            this.distributeFrom(idx, v);
        } else {
            t.value = v;
            if (idx < this.cells.length - 1) this.focusIdx(idx + 1);
            this.commitValue();
        }
    }

    private onKeyDown(e: KeyboardEvent): void {
        const t = e.target;
        if (!(t instanceof HTMLInputElement) || t.disabled) return;
        const idx = parseInt(t.getAttribute('data-idx') || '0', 10);

        if (e.metaKey || e.ctrlKey || e.altKey) return;

        switch (e.key) {
            case 'Backspace':
                e.preventDefault();
                if (t.value !== '') {
                    t.value = '';
                    this.commitValue();
                } else if (idx > 0) {
                    const prev = this.cells[idx - 1];
                    if (prev && !prev.disabled) {
                        const hadValue = prev.value !== '';
                        prev.value = '';
                        prev.focus();
                        if (hadValue) {
                            this.commitValue();
                        }
                    }
                }
                break;
            case 'Delete':
                e.preventDefault();
                if (t.value !== '') {
                    t.value = '';
                    this.commitValue();
                }
                break;
            case 'ArrowLeft':
                e.preventDefault();
                if (idx > 0) this.focusIdx(idx - 1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                if (idx < this.cells.length - 1) this.focusIdx(idx + 1);
                break;
            case 'Home':
                e.preventDefault();
                this.focusIdx(0);
                break;
            case 'End':
                e.preventDefault();
                this.focusIdx(this.cells.length - 1);
                break;
            default:
                if (e.key.length === 1 && this.normalizeDigits(e.key).length === 0) {
                    e.preventDefault();
                }
                break;
        }
    }

    private onPaste(e: ClipboardEvent): void {
        const t = e.target;
        if (!(t instanceof HTMLInputElement) || t.disabled) return;
        const idx = parseInt(t.getAttribute('data-idx') || '0', 10);
        const cd = e.clipboardData || (window as any).clipboardData;
        const text = cd ? cd.getData('text') : '';
        const digits = this.normalizeDigits(text);
        e.preventDefault();
        if (!digits) return;
        this.distributeFrom(idx, digits);
    }

    private onFocus(e: FocusEvent): void {
        const t = e.target;
        if (t instanceof HTMLInputElement && !t.disabled) {
            t.select();
        }
    }

    public static create(): OtpField { return new OtpField(); }
}
