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
 * applied to the existing SVG text node and the host meter's aria-valuetext.
 */
export class Gauge {
    private _gauge?: GaugeInstance;
    private _container?: HTMLElement;
    private _valueClass = "value-text";
    private _showValue = true;
    private _min = 0;
    private _max = 100;
    private _currentValue = 0;
    private _wasForcedColors?: boolean;
    private _labelText?: string;
    private _labelRequest = 0;
    private _disposed = false;
    private _themeObserver?: MutationObserver;
    private readonly _mediaQueries: MediaQueryList[] = [];
    private readonly refreshTheme = (): void => this.applyTheme();

    constructor(
        private readonly _dotNetRef: GaugeHostReference,
        private readonly _id: string
    ) {}

    public init(config: GaugeConfig): void {
        const container = document.getElementById(this._id);
        if (!(container instanceof HTMLElement)) {
            throw new Error("Gauge host element '" + this._id + "' was not found.");
        }

        this._disposed = false;
        this._container = container;
        this._labelRequest++;
        this._labelText = undefined;
        this._valueClass = config.valueClass ?? "value-text";
        this._showValue = config.showValue ?? true;
        this._min = config.min ?? 0;
        this._max = config.max ?? 100;
        this._wasForcedColors = undefined;

        const defaultColors: Record<string, string> = {
            "20": "var(--colorPaletteGreenBorder2, #107C10)",
            "40": "var(--colorPaletteMarigoldBorder2, #EAA300)",
            "60": "var(--colorPaletteDarkOrangeBorder2, #DA3B01)",
            "100": "var(--colorPaletteRedBorder2, #C50F1F)"
        };

        const configuredColors = Object.entries(config.colors ?? defaultColors)
            .map(([threshold, color]) => [Number(threshold), color] as const)
            .filter(([threshold, color]) => Number.isFinite(threshold) && typeof color === "string" && color.trim().length > 0 && (typeof CSS === "undefined" || !CSS.supports || CSS.supports("stroke", color)));
        const colors = (configuredColors.length > 0
            ? configuredColors
            : Object.entries(defaultColors).map(([threshold, color]) => [Number(threshold), color] as const))
            .sort(([left], [right]) => left - right);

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

        this.applySvgPresentation();
        this.observeThemeChanges(container);
    }

    /**
     * svg-gauge exposes value updates but no options-update API. Rebuild only
     * its owned SVG subtree; the Blazor host element and its accessibility
     * attributes remain stable.
     */
    public update(config: GaugeConfig): void {
        this.ensureInitialized();
        this.clearSvg();
        this.init(config);
    }

    public setValue(value: number): void {
        this.ensureInitialized();
        const normalizedValue = this.normalizeValue(value);
        this._currentValue = normalizedValue;
        this._gauge!.setValue(normalizedValue);
        this.applyTheme();
        void this.updateLabelAsync(normalizedValue);
    }

    public setValueAnimated(value: number, duration = 1): void {
        this.ensureInitialized();
        if (this.prefersReducedMotion()) {
            this.setValue(value);
            return;
        }

        const normalizedValue = this.normalizeValue(value);
        this._currentValue = normalizedValue;
        this._gauge!.setValueAnimated(normalizedValue, duration);
        this.applyTheme();
        void this.updateLabelAsync(normalizedValue);
    }

    public destroy(): void {
        if (this._disposed) {
            return;
        }

        this._disposed = true;
        this.clearSvg();
        this._container = undefined;
    }

    private clearSvg(): void {
        this._themeObserver?.disconnect();
        this._themeObserver = undefined;

        for (const mediaQuery of this._mediaQueries) {
            mediaQuery.removeEventListener("change", this.refreshTheme);
        }
        this._mediaQueries.length = 0;

        this._labelRequest++;
        this._labelText = undefined;
        this._gauge = undefined;
        this._container?.replaceChildren();
        this._container?.removeAttribute("aria-valuetext");
    }

    private ensureInitialized(): void {
        if (!this._gauge || !this._container || this._disposed) {
            throw new Error("Gauge not initialized. Call init() first.");
        }
    }

    private normalizeValue(value: number): number {
        if (!Number.isFinite(value)) {
            throw new RangeError("Gauge value must be finite.");
        }

        return Math.min(this._max, Math.max(this._min, value));
    }
    private prefersReducedMotion(): boolean {
        return typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    private applySvgPresentation(): void {
        const svg = this._container?.querySelector("svg");
        if (!svg) {
            return;
        }

        const paths = svg.querySelectorAll<SVGPathElement>("path");
        const track = paths.item(0);
        const valueDial = paths.item(1);

        // Use the Bluent meter weight in viewBox units; consumers can still
        // override the presentation attributes through the public SVG classes.
        track?.setAttribute("stroke-width", "9");
        valueDial?.setAttribute("stroke-width", "9");
        valueDial?.setAttribute("stroke-linecap", "round");

        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        svg.style.display = "block";
        svg.style.width = "100%";
        svg.style.maxWidth = "100%";
        svg.style.height = "auto";

        // The SVG is decorative: the stable host owns the meter semantics.
        this.applyTheme();
    }

    private observeThemeChanges(container: HTMLElement): void {
        if (typeof MutationObserver !== "undefined") {
            this._themeObserver = new MutationObserver(records => {
                if (records.some(record => record.attributeName !== "style" || this.affectsTheme(record))) {
                    this.applyTheme();
                }
            });

            let ancestor: Element | null = container;
            while (ancestor) {
                this._themeObserver.observe(ancestor, {
                    attributes: true,
                    attributeOldValue: true,
                    attributeFilter: ["class", "style", "data-theme", "data-bui-theme"]
                });
                ancestor = ancestor.parentElement;
            }
        }

        if (typeof window.matchMedia === "function") {
            for (const query of [
                "(forced-colors: active)",
                "(prefers-color-scheme: dark)",
                "(prefers-reduced-motion: reduce)"
            ]) {
                const mediaQuery = window.matchMedia(query);
                mediaQuery.addEventListener("change", this.refreshTheme);
                this._mediaQueries.push(mediaQuery);
            }
        }
    }

    private affectsTheme(record: MutationRecord): boolean {
        if (record.attributeName !== "style" || !(record.target instanceof HTMLElement)) {
            return true;
        }

        const before = document.createElement("div");
        before.style.cssText = record.oldValue ?? "";
        const after = document.createElement("div");
        after.style.cssText = record.target.getAttribute("style") ?? "";
        const layoutOnly = new Set(["width", "height", "display", "box-sizing"]);

        const properties = new Set<string>();
        for (let index = 0; index < before.style.length; index++) {
            properties.add(before.style.item(index));
        }
        for (let index = 0; index < after.style.length; index++) {
            properties.add(after.style.item(index));
        }

        for (const property of properties) {
            if (layoutOnly.has(property)) {
                continue;
            }

            if (
                before.style.getPropertyValue(property) !== after.style.getPropertyValue(property) ||
                before.style.getPropertyPriority(property) !== after.style.getPropertyPriority(property)
            ) {
                return true;
            }
        }

        return false;
    }

    private applyTheme(): void {
        const svg = this._container?.querySelector("svg");
        if (!svg) {
            return;
        }

        const forcedColors = typeof window.matchMedia === "function" &&
            window.matchMedia("(forced-colors: active)").matches;
        const paths = svg.querySelectorAll<SVGPathElement>("path");
        const track = paths.item(0);
        const valueDial = paths.item(1);
        const valueText = svg.querySelector<SVGTextElement>("text");

        if (track) {
            track.setAttribute(
                "stroke",
                forcedColors ? "CanvasText" : "var(--colorNeutralStroke2, #E1DFDD)"
            );
        }

        if (valueDial && forcedColors) {
            valueDial.style.stroke = "Highlight";
        } else if (valueDial && this._wasForcedColors === true) {
            // Re-evaluate the consumer's threshold map after leaving Forced Colors.
            this._gauge?.setValue(this._currentValue);
        }

        this._wasForcedColors = forcedColors;

        if (valueText) {
            valueText.setAttribute(
                "fill",
                forcedColors ? "CanvasText" : "var(--colorNeutralForeground1, #242424)"
            );
            valueText.setAttribute(
                "font-family",
                "var(--fontFamilyBase, system-ui, sans-serif)"
            );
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
            const container = this._container;

            if (this._showValue) {
                const className = this._valueClass.split(/\s+/).filter(Boolean)[0];
                const labelElement = className ? container?.getElementsByClassName(className).item(0) : null;

                if (labelElement) {
                    labelElement.textContent = label;
                } else {
                    this._gauge?.setValue(value);
                }
            }

            // Keep the host meter's accessible value available even when
            // HideValue suppresses the SVG's visual label.
            container?.setAttribute("aria-valuetext", label);
        } catch {
            // Formatting is supplemental; preserve the SVG library's fallback label.
        }
    }

    public static create(dotNetRef: GaugeHostReference, id: string): Gauge {
        return new Gauge(dotNetRef, id);
    }
}
