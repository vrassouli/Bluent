import { Chart } from "chart.js/auto";
import type { ChartConfiguration } from "chart.js";

type RuntimeDataset = Record<string, unknown>;
type RuntimeOptions = Record<string, any>;

export class ChartJs {
    private static readonly instances = new Map<string, ChartJs>();

    private readonly _id: string;
    private _chart?: Chart;
    private _canvas?: HTMLCanvasElement;
    private _currentConfig?: ChartConfiguration;
    private _themeObserver?: MutationObserver;
    private _keyboardObserver?: MutationObserver;
    private readonly _mediaQueries: MediaQueryList[] = [];
    private _keyboardCleanup?: () => void;
    private _selectedDatasetIndex = -1;
    private _selectedDataIndex = -1;

    constructor(_dotNetRef: unknown, id: string) {
        this._id = id;
    }

    public init(config: ChartConfiguration): void {
        const canvas = document.getElementById(this._id);
        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new Error("Chart canvas '" + this._id + "' was not found.");
        }

        this.destroy();
        ChartJs.instances.set(this._id, this);
        this._canvas = canvas;
        this._currentConfig = config;
        this._chart = new Chart(canvas, this.applyTheme(config, canvas));
        this.observeThemeChanges(canvas);
        this.bindKeyboardAccessibility(canvas);
        this.observeKeyboardAccessibility(canvas);
    }

    public update(config: ChartConfiguration): void {
        const chart = this._chart;
        const canvas = this._canvas;
        if (!chart || !canvas) {
            throw new Error("Chart is not initialized. Call init() before update().");
        }

        this._currentConfig = config;
        this.applyConfiguration(this.applyTheme(config, canvas));
    }

    private applyConfiguration(config: ChartConfiguration): void {
        const chart = this._chart;
        if (!chart) {
            return;
        }

        chart.data.labels = config.data.labels ? [...config.data.labels] : [];
        this.syncDatasets(chart, config.data.datasets);

        const incomingOptions = config.options as RuntimeOptions | undefined;
        if (incomingOptions) {
            chart.options = {
                ...chart.options,
                ...incomingOptions,
                plugins: incomingOptions.plugins ?? {},
                scales: incomingOptions.scales ?? {}
            } as typeof chart.options;
        }

        if (config.plugins !== undefined) {
            chart.config.plugins = config.plugins ? [...config.plugins] : [];
        }

        chart.update();
        this.keepKeyboardSelectionInRange();
        if (this._canvas) this.ensureKeyboardAccessibility(this._canvas);
    }

    private ensureKeyboardAccessibility(canvas: HTMLCanvasElement): void {
        const parent = canvas.parentElement;
        const help = document.getElementById(this._id + "-chart-keyboard-help");
        const status = document.getElementById(this._id + "-chart-keyboard-status");

        if (this._keyboardCleanup && parent && help && status && help.parentElement === parent && status.parentElement === parent) {
            if (!canvas.hasAttribute("tabindex") || Number.parseInt(canvas.getAttribute("tabindex") ?? "", 10) < 0) {
                canvas.tabIndex = 0;
            }
            if (!(canvas.getAttribute("aria-keyshortcuts") || "").trim()) {
                canvas.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
            }

            const descriptionIds = (canvas.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
            if (!descriptionIds.includes(help.id)) descriptionIds.push(help.id);
            if (!descriptionIds.includes(status.id)) descriptionIds.push(status.id);
            const nextDescribedBy = descriptionIds.join(" ");
            if (canvas.getAttribute("aria-describedby") !== nextDescribedBy) {
                canvas.setAttribute("aria-describedby", nextDescribedBy);
            }
            return;
        }

        this._keyboardCleanup?.();
        this._keyboardCleanup = undefined;
        this.bindKeyboardAccessibility(canvas);
        this.observeKeyboardAccessibility(canvas);
    }

    private observeKeyboardAccessibility(canvas: HTMLCanvasElement): void {
        this._keyboardObserver?.disconnect();

        if (typeof MutationObserver === "undefined") return;

        const parent = canvas.parentElement;
        if (!parent) return;

        const observer = new MutationObserver(() => {
            if (!canvas.isConnected) return;

            if (canvas.parentElement !== parent) {
                this.observeKeyboardAccessibility(canvas);
            }

            this.ensureKeyboardAccessibility(canvas);
        });

        // Blazor can reconcile the canvas attributes and its sibling hidden
        // help/status nodes after interactive WebAssembly hydration. Watch only
        // accessibility attributes and the canvas' immediate parent so
        // unrelated Chart.js layout mutations do not trigger this repair.
        observer.observe(canvas, {
            attributes: true,
            attributeFilter: ["tabindex", "aria-keyshortcuts", "aria-describedby"]
        });
        observer.observe(parent, { childList: true });
        this._keyboardObserver = observer;
    }
    /**
     * Resolve Bluent Fluent 2 CSS tokens at the canvas. Explicit Chart.js
     * options and dataset colors override these per-instance theme defaults.
     */
    private applyTheme(
        config: ChartConfiguration,
        canvas: HTMLCanvasElement
    ): ChartConfiguration {
        const computed = getComputedStyle(canvas);
        const token = (name: string, fallback: string): string =>
            computed.getPropertyValue(name).trim() || fallback;

        const forcedColors = window.matchMedia("(forced-colors: active)").matches;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const foreground = forcedColors
            ? "CanvasText"
            : token("--colorNeutralForeground1", computed.color || "#242424");
        const secondary = forcedColors
            ? "CanvasText"
            : token("--colorNeutralForeground2", foreground);
        const stroke = forcedColors
            ? "CanvasText"
            : token("--colorNeutralStroke1", "#d1d1d1");
        const grid = forcedColors
            ? "CanvasText"
            : token("--colorNeutralStroke2", stroke);
        const surface = forcedColors
            ? "Canvas"
            : token("--colorNeutralBackground1", "#ffffff");
        const brand = forcedColors
            ? "Highlight"
            : token("--colorBrandForeground1", "#1267B4");

        const palette = forcedColors
            ? ["CanvasText", "Highlight", "LinkText", "MarkText", "ButtonText", "GrayText"]
            : [
                brand,
                token("--colorPaletteGreenBorder2", "#107C10"),
                token("--colorPaletteDarkOrangeBorder2", "#DA3B01"),
                token("--colorPaletteBerryBorder2", "#C239B3"),
                token("--colorPaletteLightGreenBorder2", "#13A10E"),
                token("--colorPaletteMarigoldBorder2", "#EAA300")
            ];

        const isRtl = computed.direction === "rtl";

        const textDirection = isRtl ? "rtl" : "ltr";


        const fontSize = Number.parseFloat(computed.fontSize);
        const font = {
            family: computed.fontFamily || "sans-serif",
            size: Number.isFinite(fontSize) && fontSize > 0 ? fontSize : 12,
            weight: computed.fontWeight || "400"
        };

        const sourceOptions = (config.options ?? {}) as RuntimeOptions;
        const sourcePlugins = sourceOptions.plugins ?? {};
        const colorsPluginEnabled = sourcePlugins.colors?.enabled === true;
        const hasColorDefinition = (descriptor: RuntimeOptions | undefined): boolean =>
            !!descriptor && (Boolean(descriptor.borderColor) || Boolean(descriptor.backgroundColor));
        const chartDefaults = Chart.defaults as unknown as RuntimeOptions;
        const hasExplicitColors =
            (config.data.datasets ?? []).some(dataset => hasColorDefinition(dataset as unknown as RuntimeOptions)) ||
            hasColorDefinition(sourceOptions) ||
            Object.values((sourceOptions.elements ?? {}) as RuntimeOptions)
                .some(element => hasColorDefinition(element as RuntimeOptions)) ||
            chartDefaults.borderColor !== "rgba(0,0,0,0.1)" ||
            chartDefaults.backgroundColor !== "rgba(0,0,0,0.1)";
        const shouldUseThemeColors = colorsPluginEnabled && !hasExplicitColors;

        const withOpacity = (color: string, opacity: number): string => {
            const scratch = document.createElement("canvas");
            const context = scratch.getContext("2d");
            if (!context) return color;

            context.fillStyle = color;
            const normalized = context.fillStyle;
            const hex = /^#([0-9a-f]{6})$/i.exec(normalized);
            if (hex) {
                const value = hex[1];
                const red = Number.parseInt(value.slice(0, 2), 16);
                const green = Number.parseInt(value.slice(2, 4), 16);
                const blue = Number.parseInt(value.slice(4, 6), 16);
                return "rgba(" + red + ", " + green + ", " + blue + ", " + opacity + ")";
            }

            const rgb = /^rgb[(] *([0-9]+) *, *([0-9]+) *, *([0-9]+) *[)]$/i.exec(normalized);
            if (rgb) {
                return "rgba(" + rgb[1] + ", " + rgb[2] + ", " + rgb[3] + ", " + opacity + ")";
            }

            const rgba = /^rgba[(](.+), *[0-9.]+ *[)]$/i.exec(normalized);
            return rgba ? "rgba(" + rgba[1] + ", " + opacity + ")" : normalized;
        };
        const translucentPalette = palette.map(color => withOpacity(color, 0.5));

        let automaticColorIndex = 0;
        const data = {
            ...config.data,
            datasets: (config.data.datasets ?? []).map((dataset, index) => {
                const source = dataset as unknown as RuntimeDataset;
                const next = { ...source };
                const type = String(source.type ?? config.type ?? "bar");
                const seriesColor = palette[index % palette.length];

                if (colorsPluginEnabled) {
                    // The built-in Chart.js Colors plugin uses a fixed RGB
                    // palette. Resolve the same opt-in behavior from this
                    // canvas instead, so each chart follows its own Fluent
                    // theme and forced-colors context. Its forceOverride=false
                    // rule is retained: any explicit color definition wins.
                    if (shouldUseThemeColors) {
                        if (["pie", "doughnut", "polarArea"].includes(type)) {
                            const values = Array.isArray(source.data) ? source.data : [];
                            next.backgroundColor = values.map(() => {
                                const color = palette[automaticColorIndex++ % palette.length];
                                return type === "polarArea" ? translucentPalette[(automaticColorIndex - 1) % palette.length] : color;
                            });
                        } else {
                            const automaticSeriesColor = palette[automaticColorIndex++ % palette.length];
                            if (source.borderColor === undefined) {
                                next.borderColor = automaticSeriesColor;
                            }
                            if (source.backgroundColor === undefined) {
                                next.backgroundColor = translucentPalette[(automaticColorIndex - 1) % palette.length];
                            }
                        }
                    }
                } else {
                    if (source.borderColor === undefined) {
                        next.borderColor = seriesColor;
                    }

                    if (source.backgroundColor === undefined) {
                        next.backgroundColor = ["pie", "doughnut", "polarArea"].includes(type)
                            ? palette
                            : seriesColor;
                    }
                }

                return next;
            }) as unknown as typeof config.data.datasets
        };

        const options: RuntimeOptions = {
            ...sourceOptions,
            color: sourceOptions.color ?? foreground,
            font: { ...font, ...(sourceOptions.font ?? {}) },
            responsive: sourceOptions.responsive ?? true,
            animation: reducedMotion ? false : sourceOptions.animation
        };

        const plugins: RuntimeOptions = { ...sourcePlugins };

        if (sourcePlugins.legend !== false) {
            const legend = sourcePlugins.legend ?? {};
            const labels = legend.labels ?? {};
            plugins.legend = {
                rtl: legend.rtl ?? isRtl,
                textDirection: legend.textDirection ?? textDirection,
                ...legend,
                labels: { color: secondary, ...labels }
            };
        }

        for (const pluginName of ["title", "subtitle"] as const) {
            const plugin = sourcePlugins[pluginName];
            if (plugin !== false) {
                plugins[pluginName] = {
                    color: pluginName === "subtitle" ? secondary : foreground,
                    ...(plugin ?? {})
                };
            }
        }

        if (sourcePlugins.tooltip !== false) {
            const tooltip = sourcePlugins.tooltip ?? {};
            plugins.tooltip = {
                rtl: tooltip.rtl ?? isRtl,
                textDirection: tooltip.textDirection ?? textDirection,
                titleColor: foreground,
                bodyColor: secondary,
                backgroundColor: surface,
                borderColor: stroke,
                borderWidth: 1,
                ...tooltip
            };
        }

        options.plugins = plugins;

        const isCartesian = config.data.datasets.some(dataset => {
            const type = String(dataset.type ?? config.type ?? "bar");
            return !["pie", "doughnut", "polarArea"].includes(type);
        });

        if (isCartesian) {
            const sourceScales = sourceOptions.scales ?? {};
            const scales: RuntimeOptions = { ...sourceScales };

            for (const key of ["x", "y"]) {
                const axis = scales[key];
                if (axis === false) {
                    continue;
                }

                const configured = axis ?? {};
                scales[key] = {
                    ...configured,
                    grid: { color: grid, ...(configured.grid ?? {}) },
                    ticks: { color: secondary, ...(configured.ticks ?? {}) },
                    border: { color: stroke, ...(configured.border ?? {}) },
                    ...(configured.title === undefined
                        ? {}
                        : { title: { color: foreground, ...configured.title } })
                };
            }

            options.scales = scales;
        }

        return { ...config, data, options } as ChartConfiguration;
    }

    private observeThemeChanges(canvas: HTMLCanvasElement): void {
        if (typeof MutationObserver !== "undefined") {
            this._themeObserver = new MutationObserver(records => {
                if (records.some(record => this.affectsChartTheme(record))) {
                    this.refreshTheme();
                }
            });
            let current: Element | null = canvas;

            // Theme classes and custom properties can be set on any ancestor.
            // Chart.js also writes canvas width/height (and initial display /
            // box-sizing) while it resizes. Those layout-only mutations must
            // not trigger refreshTheme -> chart.update -> another animation,
            // otherwise the responsive ResizeObserver can be starved.
            while (current) {
                this._themeObserver.observe(current, {
                    attributes: true,
                    attributeOldValue: true,
                    attributeFilter: ["class", "style", "data-theme", "data-bui-theme"]
                });
                current = current.parentElement;
            }
        }

        for (const query of [
            "(forced-colors: active)",
            "(prefers-reduced-motion: reduce)",
            "(prefers-color-scheme: dark)"
        ]) {
            const media = window.matchMedia(query);
            media.addEventListener("change", this.refreshTheme);
            this._mediaQueries.push(media);
        }
    }

    private affectsChartTheme(record: MutationRecord): boolean {
        if (record.attributeName !== "style" || !(record.target instanceof Element)) {
            return true;
        }

        const previous = document.createElement("div");
        previous.style.cssText = record.oldValue ?? "";
        const current = document.createElement("div");
        current.style.cssText = record.target.getAttribute("style") ?? "";
        const layoutOnly = new Set(["width", "height", "display", "box-sizing"]);
        const properties = new Set<string>();

        for (let index = 0; index < previous.style.length; index++) {
            properties.add(previous.style.item(index));
        }
        for (let index = 0; index < current.style.length; index++) {
            properties.add(current.style.item(index));
        }

        for (const property of properties) {
            if (layoutOnly.has(property)) continue;
            if (previous.style.getPropertyValue(property) !== current.style.getPropertyValue(property)
                || previous.style.getPropertyPriority(property) !== current.style.getPropertyPriority(property)) {
                return true;
            }
        }

        return false;
    }

    private readonly refreshTheme = (): void => {
        if (!this._chart || !this._canvas || !this._currentConfig) {
            return;
        }

        this.applyConfiguration(this.applyTheme(this._currentConfig, this._canvas));
    };


    private bindKeyboardAccessibility(canvas: HTMLCanvasElement): void {
        const parent = canvas.parentElement;
        if (!parent || !this._chart) return;

        const help = document.createElement("span");
        const status = document.createElement("span");
        const helpId = this._id + "-chart-keyboard-help";
        const statusId = this._id + "-chart-keyboard-status";
        const hiddenStyle = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";

        help.id = helpId;
        help.textContent = getComputedStyle(canvas).direction === "rtl"
            ? "از چپ و راست برای حرکت بین داده‌ها و از بالا و پایین برای تغییر سری استفاده کنید. Home و End به ابتدا و انتها می‌روند؛ Escape انتخاب را پاک می‌کند."
            : "Use Left and Right to move between data points. Up and Down change the series. Home and End move to the first and last points. Escape clears the selection.";
        help.style.cssText = hiddenStyle;
        status.id = statusId;
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.setAttribute("aria-atomic", "true");
        status.style.cssText = hiddenStyle;
        parent.append(help, status);

        const previousTabIndex = canvas.getAttribute("tabindex");
        const previousShortcuts = canvas.getAttribute("aria-keyshortcuts");
        const previousDescribedBy = canvas.getAttribute("aria-describedby");
        if (!canvas.hasAttribute("tabindex") || Number.parseInt(canvas.getAttribute("tabindex") ?? "", 10) < 0) {
                canvas.tabIndex = 0;
            }
        if (!(canvas.getAttribute("aria-keyshortcuts") || "").trim()) {
            canvas.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
        }
        const descriptionIds = (previousDescribedBy || "").split(" ").filter(Boolean);
        if (!descriptionIds.includes(helpId)) descriptionIds.push(helpId);
        if (!descriptionIds.includes(statusId)) descriptionIds.push(statusId);
        canvas.setAttribute("aria-describedby", descriptionIds.join(" "));

        const announce = (datasetIndex: number, dataIndex: number): void => {
            const dataset = this._chart?.data.datasets[datasetIndex] as unknown as RuntimeDataset | undefined;
            if (!dataset) return;
            const values = Array.isArray(dataset.data) ? dataset.data : [];
            const raw = values[dataIndex];
            const label = this._chart?.data.labels?.[dataIndex];
            const series = typeof dataset.label === "string" && dataset.label.length > 0
                ? dataset.label : "Series " + (datasetIndex + 1);
            let value = String(raw ?? "");
            if (raw && typeof raw === "object") {
                const point = raw as Record<string, unknown>;
                if ("x" in point || "y" in point) {
                    value = "x " + String(point.x ?? "") + ", y " + String(point.y ?? "");
                } else if ("r" in point) {
                    value = String(point.r);
                }
            }
            const category = label === undefined || label === null ? "Data point " + (dataIndex + 1) : String(label);
            status.textContent = series + ", " + category + ": " + value + ".";
        };

        const selectPoint = (datasetIndex: number, dataIndex: number): void => {
            const chart = this._chart;
            if (!chart) return;
            const dataset = chart.data.datasets[datasetIndex];
            const values = Array.isArray(dataset?.data) ? dataset.data : [];
            if (!dataset || dataIndex < 0 || dataIndex >= values.length) return;

            this._selectedDatasetIndex = datasetIndex;
            this._selectedDataIndex = dataIndex;
            const active = [{ datasetIndex, index: dataIndex }];
            chart.setActiveElements(active);
            const element = chart.getDatasetMeta(datasetIndex).data[dataIndex] as unknown as { getCenterPoint?: () => { x: number; y: number } };
            const position = element?.getCenterPoint?.();
            if (position) chart.tooltip?.setActiveElements(active, position);
            chart.update("none");
            announce(datasetIndex, dataIndex);
        };

        const onFocus = (): void => {
            const chart = this._chart;
            if (!chart) return;
            const first = chart.data.datasets.findIndex(dataset => Array.isArray(dataset.data) && dataset.data.length > 0);
            if (first < 0) status.textContent = "No chart data is available.";
            else selectPoint(first, 0);
        };

        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.altKey || event.ctrlKey || event.metaKey || !this._chart) return;
            if (event.key === "Escape") {
                event.preventDefault();
                this._selectedDatasetIndex = -1;
                this._selectedDataIndex = -1;
                this._chart.setActiveElements([]);
                this._chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
                this._chart.update("none");
                status.textContent = "Chart point selection cleared.";
                return;
            }

            const datasetIndex = Math.max(0, this._selectedDatasetIndex);
            const dataIndex = Math.max(0, this._selectedDataIndex);
            const values = this._chart.data.datasets[datasetIndex]?.data;
            if (!Array.isArray(values) || values.length === 0) return;

            if (event.key === "Home" || event.key === "End") {
                event.preventDefault();
                selectPoint(datasetIndex, event.key === "Home" ? 0 : values.length - 1);
                return;
            }

            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                const rtl = getComputedStyle(canvas).direction === "rtl";
                const step = event.key === "ArrowRight" ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
                selectPoint(datasetIndex, Math.max(0, Math.min(values.length - 1, dataIndex + step)));
                return;
            }

            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                const step = event.key === "ArrowDown" ? 1 : -1;
                const candidates = this._chart.data.datasets
                    .map((dataset, index) => ({ index, length: Array.isArray(dataset.data) ? dataset.data.length : 0 }))
                    .filter(item => item.length > dataIndex);
                const current = candidates.findIndex(item => item.index === datasetIndex);
                const next = Math.max(0, Math.min(candidates.length - 1, current + step));
                if (candidates.length === 0) return;
                event.preventDefault();
                selectPoint(candidates[next].index, dataIndex);
            }
        };

        canvas.addEventListener("focusin", onFocus);
        canvas.addEventListener("keydown", onKeyDown);

        // A canvas can receive focus before the Blazor interop module finishes
        // initializing. In that case the focus event has already passed.
        if (document.activeElement === canvas) {
            if (this._selectedDatasetIndex >= 0 && this._selectedDataIndex >= 0) {
                announce(this._selectedDatasetIndex, this._selectedDataIndex);
            } else {
                onFocus();
            }
        }

        this._keyboardCleanup = () => {
            canvas.removeEventListener("focusin", onFocus);
            canvas.removeEventListener("keydown", onKeyDown);
            help.remove();
            status.remove();
            if (previousTabIndex === null) canvas.removeAttribute("tabindex");
            else canvas.setAttribute("tabindex", previousTabIndex);
            if (previousShortcuts === null) canvas.removeAttribute("aria-keyshortcuts");
            else canvas.setAttribute("aria-keyshortcuts", previousShortcuts);
            if (previousDescribedBy === null) canvas.removeAttribute("aria-describedby");
            else canvas.setAttribute("aria-describedby", previousDescribedBy);
        };
    }

    private keepKeyboardSelectionInRange(): void {
        const chart = this._chart;
        if (!chart || !this._canvas || this._selectedDatasetIndex < 0) return;
        const dataset = chart.data.datasets[this._selectedDatasetIndex];
        const values = Array.isArray(dataset?.data) ? dataset.data : [];
        if (values.length === 0) {
            this._selectedDatasetIndex = -1;
            this._selectedDataIndex = -1;
            chart.setActiveElements([]);
            chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
            return;
        }
        this._selectedDataIndex = Math.min(this._selectedDataIndex, values.length - 1);
        const active = [{ datasetIndex: this._selectedDatasetIndex, index: this._selectedDataIndex }];
        chart.setActiveElements(active);
        const element = chart.getDatasetMeta(this._selectedDatasetIndex).data[this._selectedDataIndex] as unknown as { getCenterPoint?: () => { x: number; y: number } };
        const point = element?.getCenterPoint?.();
        if (point) chart.tooltip?.setActiveElements(active, point);
        chart.update("none");
    }

    private syncDatasets(
        chart: Chart,
        newDatasets: ChartConfiguration["data"]["datasets"]
    ): void {
        const existing = chart.data.datasets as unknown as RuntimeDataset[];
        const incoming = (newDatasets ?? []) as unknown as RuntimeDataset[];
        const used = new Set<RuntimeDataset>();
        const keyed = new Map<string, RuntimeDataset[]>();

        // The public API has no stable dataset key. Label + type is used;
        // unnamed and duplicate-label series use positional fallback.
        const identity = (dataset: RuntimeDataset): string | undefined => {
            if (typeof dataset.label !== "string" || dataset.label.length === 0) {
                return undefined;
            }

            return String(dataset.type ?? "") + "\u0000" + dataset.label;
        };

        for (const dataset of existing) {
            const key = identity(dataset);
            if (key === undefined) {
                continue;
            }

            const matches = keyed.get(key) ?? [];
            matches.push(dataset);
            keyed.set(key, matches);
        }

        const managedKeys = [
            "type", "data", "label", "backgroundColor", "borderColor",
            "borderWidth", "borderRadius", "borderSkipped", "fill", "tension"
        ];
        const next: RuntimeDataset[] = [];

        incoming.forEach((source, index) => {
            const key = identity(source);
            const matches = key === undefined ? undefined : keyed.get(key);
            let target = matches?.find(candidate => !used.has(candidate));

            if (!target && index < existing.length && !used.has(existing[index])) {
                target = existing[index];
            }

            if (!target) {
                target = {};
            } else {
                used.add(target);
            }

            for (const property of managedKeys) {
                if (Object.prototype.hasOwnProperty.call(source, property)) {
                    target[property] = source[property];
                } else {
                    delete target[property];
                }
            }

            for (const property of Object.keys(source)) {
                if (property === "data") {
                    const values = source[property];
                    target[property] = Array.isArray(values) ? [...values] : values;
                } else {
                    target[property] = source[property];
                }
            }

            next.push(target);
        });

        chart.data.datasets = next as unknown as typeof chart.data.datasets;
    }

    public destroy(): void {
        this._keyboardObserver?.disconnect();
        this._keyboardObserver = undefined;
        this._keyboardCleanup?.();
        this._keyboardCleanup = undefined;
        this._selectedDatasetIndex = -1;
        this._selectedDataIndex = -1;
        this._themeObserver?.disconnect();
        this._themeObserver = undefined;

        for (const media of this._mediaQueries) {
            media.removeEventListener("change", this.refreshTheme);
        }
        this._mediaQueries.length = 0;

        this._chart?.destroy();
        this._chart = undefined;
        this._canvas = undefined;
        this._currentConfig = undefined;

        if (ChartJs.instances.get(this._id) === this) {
            ChartJs.instances.delete(this._id);
        }
    }

    public static create(dotNetRef: unknown, id: string): ChartJs {
        ChartJs.instances.get(id)?.destroy();

        const instance = new ChartJs(dotNetRef, id);
        ChartJs.instances.set(id, instance);
        return instance;
    }
}
