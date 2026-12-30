export interface MediaCaptureStartResult {
    started: boolean;
    reason?: string;
}

export class MediaCapture {
    private _mediaRecorder: MediaRecorder | null = null;
    private _stream: MediaStream | null = null;
    private _chunks: Blob[] = [];
    private _state: RecordingState = "inactive";
    private _format: string;
    private _disposed = false;
    private _failed = false;

    constructor(format: string) {
        this._format = format;
    }

    public get state(): RecordingState { return this._state; }

    public isSupported(): boolean {
        // Insecure contexts can hide navigator.mediaDevices entirely. Keep the
        // control actionable there so start() can report the HTTPS requirement
        // through the existing NotAvailable callback instead of NotSupported.
        if (typeof window !== "undefined" && window.isSecureContext === false)
            return true;

        return typeof navigator !== "undefined" &&
            typeof MediaRecorder !== "undefined" &&
            !!navigator.mediaDevices &&
            typeof navigator.mediaDevices.getUserMedia === "function";
    }

    public async start(): Promise<MediaCaptureStartResult> {
        if (this._disposed) return { started: false, reason: "disposed" };
        if (typeof window !== "undefined" && window.isSecureContext === false)
            return { started: false, reason: "security-error" };
        if (!this.isSupported()) return { started: false, reason: "not-supported" };
        if (this._state !== "inactive") return { started: false, reason: "already-recording" };

        this._chunks = [];
        this._failed = false;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (this._disposed) {
                this.stopTracks(stream);
                return { started: false, reason: "disposed" };
            }

            this._stream = stream;
            const options = this.getRecorderOptions();
            try {
                this._mediaRecorder = options ? new MediaRecorder(stream, options) : new MediaRecorder(stream);
            }
            catch (error) {
                // isTypeSupported is advisory; retry with the browser default if
                // the preferred MIME option still fails recorder construction.
                if (!options) throw error;
                this._mediaRecorder = new MediaRecorder(stream);
            }
            this._mediaRecorder.ondataavailable = this.onDataAvailable;
            this._mediaRecorder.onstart = this.onStart;
            this._mediaRecorder.onstop = this.onStop;
            this._mediaRecorder.onerror = this.handleRecorderError;
            this._mediaRecorder.start();
            this._state = this._mediaRecorder.state;
            return { started: true };
        }
        catch (error) {
            const recorder = this._mediaRecorder;
            if (recorder) {
                recorder.ondataavailable = null;
                recorder.onstart = null;
                recorder.onstop = null;
                recorder.onerror = null;
                if (recorder.state !== "inactive") {
                    try { recorder.stop(); }
                    catch { /* Start failure may already have stopped the recorder. */ }
                }
            }
            this.releaseStream();
            this._mediaRecorder = null;
            this._chunks = [];
            this._state = "inactive";
            return { started: false, reason: this.getStartFailureReason(error) };
        }
    }

    public stop(): void {
        const recorder = this._mediaRecorder;
        if (!recorder || recorder.state === "inactive") {
            this._state = "inactive";
            this.releaseStream();
            return;
        }
        try { recorder.stop(); }
        catch (error) {
            this._failed = true;
            recorder.ondataavailable = null;
            recorder.onstart = null;
            recorder.onstop = null;
            recorder.onerror = null;
            this._mediaRecorder = null;
            this._state = "inactive";
            this._chunks = [];
            this.releaseStream();
            void this.onCaptureError?.(this.getRuntimeFailureReason(error));
        }
    }

    public dispose(): void {
        if (this._disposed) return;
        this._disposed = true;
        this._failed = true;
        const recorder = this._mediaRecorder;
        this._mediaRecorder = null;
        if (recorder) {
            recorder.ondataavailable = null;
            recorder.onstart = null;
            recorder.onstop = null;
            recorder.onerror = null;
            if (recorder.state !== "inactive") {
                try { recorder.stop(); }
                catch { /* A concurrently stopped recorder is already being released. */ }
            }
        }
        this.releaseStream();
        this._chunks = [];
        this._state = "inactive";
        this.onStopped = undefined;
        this.onCaptureError = undefined;
    }

    public onStopped?: (data: Blob) => void | Promise<void>;
    public onCaptureError?: (reason: string) => void | Promise<void>;

    private getRecorderOptions(): MediaRecorderOptions | undefined {
        const format = this._format?.trim();
        if (!format || typeof MediaRecorder.isTypeSupported !== "function") return undefined;
        try {
            // Format is a preferred encoder MIME type. Unsupported preferences
            // fall back to the browser default; the final Blob uses actual MIME.
            return MediaRecorder.isTypeSupported(format) ? { mimeType: format } : undefined;
        }
        catch { return undefined; }
    }

    private onStart = (): void => {
        this._chunks = [];
        this._state = this._mediaRecorder?.state ?? "inactive";
    };

    private onStop = (): void => {
        const recorder = this._mediaRecorder;
        this._state = "inactive";
        const actualMimeType = recorder?.mimeType || this._chunks.find(chunk => !!chunk.type)?.type || "";
        const blob = actualMimeType ? new Blob(this._chunks, { type: actualMimeType }) : new Blob(this._chunks);
        this.releaseStream();
        this._mediaRecorder = null;
        this._chunks = [];
        if (!this._disposed && !this._failed) void this.onStopped?.(blob);
        this._failed = false;
    };

    private onDataAvailable = (event: BlobEvent): void => {
        if (event.data && event.data.size > 0) this._chunks.push(event.data);
    };

    private handleRecorderError = (event: Event): void => {
        const error = (event as Event & { error?: DOMException }).error;
        this._failed = true;
        void this.onCaptureError?.(this.getRuntimeFailureReason(error));
        const recorder = this._mediaRecorder;
        if (!recorder) {
            this.releaseStream();
            this._state = "inactive";
            this._chunks = [];
            return;
        }

        if (recorder.state === "inactive") {
            this.releaseFailedRecorder(recorder);
            return;
        }

        try {
            recorder.stop();
            // stop() finalizes asynchronously. Release the hardware input now;
            // the recorder's queued stop event still owns the final error state.
            this.releaseStream();
        }
        catch {
            this.releaseFailedRecorder(recorder);
        }
    };

    private releaseFailedRecorder(recorder: MediaRecorder): void {
        recorder.ondataavailable = null;
        recorder.onstart = null;
        recorder.onstop = null;
        recorder.onerror = null;
        if (this._mediaRecorder === recorder)
            this._mediaRecorder = null;
        this.releaseStream();
        this._chunks = [];
        this._state = "inactive";
    }

    private getStartFailureReason(error: unknown): string {
        const name = this.getErrorName(error);
        switch (name) {
            case "NotAllowedError":
            case "PermissionDeniedError": return "permission-denied";
            case "NotFoundError":
            case "DevicesNotFoundError": return "no-device";
            case "NotReadableError":
            case "TrackStartError": return "device-unavailable";
            case "SecurityError": return "security-error";
            case "NotSupportedError": return "recorder-unavailable";
            default: return "capture-failed";
        }
    }

    private getRuntimeFailureReason(error: unknown): string {
        const name = this.getErrorName(error);
        if (name === "NotReadableError" || name === "AbortError") return "device-unavailable";
        if (name === "SecurityError") return "security-error";
        return "capture-failed";
    }

    private getErrorName(error: unknown): string {
        if (error && typeof error === "object" && "name" in error)
            return String((error as { name: unknown }).name);
        return "";
    }

    private releaseStream(stream: MediaStream | null = this._stream): void {
        if (!stream) return;
        this.stopTracks(stream);
        if (stream === this._stream) this._stream = null;
    }

    private stopTracks(stream: MediaStream): void {
        stream.getTracks().forEach(track => {
            try { track.stop(); }
            catch { /* Track.stop is best-effort during browser shutdown. */ }
        });
    }
}
