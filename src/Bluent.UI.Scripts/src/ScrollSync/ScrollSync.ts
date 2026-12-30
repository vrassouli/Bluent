export class ScrollSync {
    private readonly _source: HTMLElement;
    private readonly _targets: HTMLElement[];
    private readonly _options: SyncOptions;
    private readonly _onScroll = () => this.sync();

    constructor(source: HTMLElement, targets: HTMLElement[], options: SyncOptions) {
        this._source = source;
        this._targets = targets;
        this._options = options;

        this._source.addEventListener("scroll", this._onScroll, { passive: true });
        this.sync();
    }

    dispose(): void {
        this._source.removeEventListener("scroll", this._onScroll);
    }

    private sync(): void {
        this._targets.forEach(target => {
            if (this._options.syncHorizontal && target.scrollLeft !== this._source.scrollLeft)
                target.scrollLeft = this._source.scrollLeft;

            if (this._options.syncVertical && target.scrollTop !== this._source.scrollTop)
                target.scrollTop = this._source.scrollTop;
        });
    }
}

interface SyncOptions {
    syncHorizontal: boolean;
    syncVertical: boolean;
}
