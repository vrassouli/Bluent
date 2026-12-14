import createGauge, { GaugeInstance, GaugeOptions } from "svg-gauge";

interface GaugeConfig {
    startAngle?: number | null;
    endAngle?: number | null;
    radius?: number | null;
    min?: number | null;
    max?: number | null;
    showValue?: boolean;
    gaugeClass?: string | null;
    dialClass?: string | null;
    valueDialClass?: string | null;
    valueClass?: string | null;
    viewBox?: string | null;
    colors?: Record<string, string> | null;
}

interface GaugeHostReference {
    invokeMethodAsync<T>(methodIdentifier: string, ...args: unknown[]): Promise<T>;
}

/**
 * Bridges the SVG gauge to Blazor. The SVG library needs a synchronous label
 * callback, while Blazor formatting may be asynchronous; resolved labels are
 * applied to the existing SVG text node after each value change.
 */
export class Gauge {
    private _gauge?: GaugeInstance;
    private _valueClass = "value-text";
    private _labelText?: string;
    private _labelRequest = 0;
    private _disposed = false;

    constructor(
        private readonly _dotNetRef: GaugeHostReference,
        private readonly _id: string
    ) {}

    public init(config: GaugeConfig): void {
        const container = document.getElementById(this._id);
        if (!container) {
            throw new Error("Gauge host element '" + this._id + "' was not found.");
        }

        const defaultColors: Record<string, string> = {
            "20": "#5ee432",
            "40": "#fffa50",
            "60": "#f7aa38",
            "100": "#ef4655"
        };

        const configuredColors = Object.entries(config.colors ?? defaultColors)
            .map(([threshold, color]) => [Number(threshold), color] as const)
            .filter(([threshold, color]) => Number.isFinite(threshold) && typeof color === "string");
        const colors = (configuredColors.length > 0
            ? configuredColors
            : Object.entries(defaultColors).map(([threshold, color]) => [Number(threshold), color] as const))
            .sort(([left], [right]) => left - right);

        this._valueClass = config.valueClass ?? "value-text";
        this._gauge = createGauge(container, {
            min: config.min ?? 0,
            max: config.max ?? 100,
            dialStartAngle: config.startAngle ?? 135,
            dialEndAngle: config.endAngle ?? 45,
            radius: config.radius ?? 40,
            showValue: config.showValue ?? true,
            gaugeClass: config.gaugeClass ?? undefined,
            dialClass: config.dialClass ?? undefined,
            valueDialClass: config.valueDialClass ?? undefined,
            valueClass: this._valueClass,
            viewBox: config.viewBox ?? undefined,
            label: (value: number) =>
                this._labelText ?? (Math.round(value).toString() + "/" + (config.max ?? 100).toString()),
            color: (value: number) => {
                for (const [upperBound, color] of colors) {
                    if (value < upperBound) {
                        return color;
                    }
                }

                return colors[colors.length - 1][1];
            }
        } satisfies GaugeOptions);
    }

    public setValue(value: number): void {
        this.ensureInitialized();
        this._gauge!.setValue(value);
        void this.updateLabelAsync(value);
    }

    public setValueAnimated(value: number, duration = 1): void {
        this.ensureInitialized();
        this._gauge!.setValueAnimated(value, duration);
        void this.updateLabelAsync(value);
    }

    public destroy(): void {
        this._disposed = true;
        this._labelRequest++;
        this._gauge = undefined;
        document.getElementById(this._id)?.replaceChildren();
    }

    private ensureInitialized(): void {
        if (!this._gauge) {
            throw new Error("Gauge not initialized. Call init() first.");
        }
    }

    private async updateLabelAsync(value: number): Promise<void> {
        const request = ++this._labelRequest;

        try {
            const label = await this._dotNetRef.invokeMethodAsync<string>("GetLabelAsync", value);
            if (this._disposed || request !== this._labelRequest || typeof label !== "string") {
                return;
            }

            this._labelText = label;
            const container = document.getElementById(this._id);
            const className = this._valueClass.split(/\s+/).filter(Boolean)[0];
            const labelElement = className ? container?.getElementsByClassName(className).item(0) : null;

            if (labelElement) {
                labelElement.textContent = label;
            } else {
                this._gauge?.setValue(value);
            }
        } catch {
            // Formatting is supplemental; preserve the SVG library's fallback label.
        }
    }

    public static create(dotNetRef: GaugeHostReference, id: string): Gauge {
        return new Gauge(dotNetRef, id);
    }
}
