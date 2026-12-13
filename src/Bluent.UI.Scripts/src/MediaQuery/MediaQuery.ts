export interface BreakpointCallback {
    invokeMethodAsync(methodName: string, breakpoint: number): Promise<void>;
}

const breakpoints = [0, 576, 768, 992, 1200, 1400];

export class MediaQueryObserver {
    private readonly _callback: BreakpointCallback;
    private readonly _queries: MediaQueryList[] = [];
    private _lastBreakpoint: number | null = null;
    private _callbackQueue: Promise<void> = Promise.resolve();
    private _disposed = false;

    public static create(callback: BreakpointCallback): MediaQueryObserver {
        return new MediaQueryObserver(callback);
    }

    constructor(callback: BreakpointCallback) {
        this._callback = callback;
        for (const width of breakpoints)
            this._queries.push(window.matchMedia(`(min-width: ${width}px)`));

        this._queries.forEach(query => query.addEventListener('change', this.onChange));
        this.publishBreakpoint();
    }

    private readonly onChange = (): void => this.publishBreakpoint();

    private publishBreakpoint(): void {
        if (this._disposed)
            return;

        let current = 0;
        for (let index = this._queries.length - 1; index >= 0; index--) {
            if (this._queries[index].matches) {
                current = breakpoints[index];
                break;
            }
        }

        if (this._lastBreakpoint === current)
            return;

        this._lastBreakpoint = current;
        this._callbackQueue = this._callbackQueue
            .then(async () => {
                if (!this._disposed)
                    await this._callback.invokeMethodAsync('OnBreakpointChangedAsync', current);
            })
            .catch(() => {
                // Circuit teardown or component disposal can race a media-query event.
            });
    }

    public dispose(): void {
        if (this._disposed)
            return;

        this._disposed = true;
        this._queries.forEach(query => query.removeEventListener('change', this.onChange));
        this._queries.length = 0;
    }
}
