import { MediaCapture, MediaCaptureStartResult } from "./MediaCapture";

export class AudioCapture {
    private _dotNetRef: any;
    private _recorder: MediaCapture;
    private _id: string;
    private _disposed = false;
    private _audioUrl: string | null = null;

    constructor(dotNetRef: any, id: string, format: string) {
        this._dotNetRef = dotNetRef;
        this._id = id;
        this._recorder = new MediaCapture(format);
        this._recorder.onStopped = this.onStopped.bind(this);
        this._recorder.onCaptureError = this.onError.bind(this);
    }

    public isSupported(): boolean { return this._recorder.isSupported(); }

    public async record(): Promise<MediaCaptureStartResult> {
        if (this._disposed) return { started: false, reason: "disposed" };
        this.emptyPlayList();
        return await this._recorder.start();
    }

    public stop(): void {
        if (!this._disposed) this._recorder.stop();
    }

    public dispose(): void {
        if (this._disposed) return;
        this._disposed = true;
        this._recorder.dispose();
        this.emptyPlayList();
        this.revokeAudioUrl();
        this._dotNetRef = null;
    }

    private async onStopped(data: Blob): Promise<void> {
        if (this._disposed) return;
        try {
            const buffer = new Uint8Array(await data.arrayBuffer());
            if (this._disposed) return;
            try {
                await this._dotNetRef?.invokeMethodAsync("OnAudioCaptured", buffer);
            }
            catch {
                // Keep the browser playback path available if the .NET circuit ends.
            }
            if (!this._disposed && buffer.byteLength > 0) this.generateAudioElement(data);
        }
        catch {
            // A disposed Blazor circuit must not prevent browser-side cleanup.
        }
    }

    private async onError(reason: string): Promise<void> {
        if (this._disposed) return;
        try { await this._dotNetRef?.invokeMethodAsync("OnAudioCaptureError", reason); }
        catch { /* The .NET component can already be disposed or disconnected. */ }
    }

    private generateAudioElement(data: Blob): void {
        const playList = this.getPlayList();
        if (!playList) return;
        this.emptyPlayList();
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "metadata";
        this._audioUrl = window.URL.createObjectURL(data);
        audio.src = this._audioUrl;
        playList.appendChild(audio);
    }

    private emptyPlayList(): void {
        this.getPlayList()?.replaceChildren();
        this.revokeAudioUrl();
    }

    private revokeAudioUrl(): void {
        if (!this._audioUrl) return;
        window.URL.revokeObjectURL(this._audioUrl);
        this._audioUrl = null;
    }

    private getPlayList(): HTMLElement | null {
        const root = document.getElementById(this._id);
        return root?.querySelector<HTMLElement>(":scope > .play-list") ?? null;
    }

    static create(dotNetRef: any, id: string, format: string): AudioCapture {
        return new AudioCapture(dotNetRef, id, format);
    }
}
