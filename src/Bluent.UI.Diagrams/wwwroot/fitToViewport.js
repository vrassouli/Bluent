export function getViewportSize(element) {
    if (!(element instanceof SVGSVGElement)) {
        return { width: 0, height: 0 };
    }

    const rect = element.getBoundingClientRect();
    return {
        width: Number.isFinite(rect.width) ? rect.width : 0,
        height: Number.isFinite(rect.height) ? rect.height : 0
    };
}

export function observeViewport(element, dotNetReference) {
    if (!(element instanceof SVGSVGElement)) {
        throw new TypeError("A DrawingCanvas SVG viewport is required.");
    }

    let disposed = false;
    let lastWidth = -1;
    let lastHeight = -1;
    let animationFrame = 0;

    const notify = (width, height) => {
        if (disposed || !Number.isFinite(width) || !Number.isFinite(height) ||
            width <= 0 || height <= 0 ||
            (Math.abs(width - lastWidth) < 0.25 && Math.abs(height - lastHeight) < 0.25)) {
            return;
        }

        lastWidth = width;
        lastHeight = height;
        void dotNetReference.invokeMethodAsync("OnViewportResizedAsync", width, height)
            .catch(() => {
                // Disposal or an InteractiveServer circuit disconnect can race a resize.
            });
    };

    const readAndNotify = () => {
        animationFrame = 0;
        const rect = element.getBoundingClientRect();
        notify(rect.width, rect.height);
    };

    function scheduleRead() {
        if (!disposed && animationFrame === 0) {
            animationFrame = window.requestAnimationFrame(readAndNotify);
        }
    }

    let observer;
    if (typeof ResizeObserver === "function") {
        observer = new ResizeObserver(() => scheduleRead());
        observer.observe(element);
    } else {
        window.addEventListener("resize", scheduleRead);
    }

    scheduleRead();

    return {
        dispose() {
            if (disposed) {
                return;
            }

            disposed = true;
            observer?.disconnect();
            window.removeEventListener("resize", scheduleRead);
            if (animationFrame !== 0) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = 0;
            }
        }
    };
}
