window.bluentDemo = {
    isNarrowViewport() {
        return window.matchMedia("(max-width: 720px)").matches;
    },
    scrollToTop(element) {
        element?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    },
    playPageTransition(element) {
        if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            return;

        // Restart the existing entry animations on the stable wrapper. The wrapper
        // deliberately does not key/remount @Body: Router owns page component lifetime.
        element.classList.remove("anim-slide-in-end", "anim-fade-in");
        void element.offsetWidth;
        element.classList.add("anim-slide-in-end", "anim-fade-in");
    }
};
