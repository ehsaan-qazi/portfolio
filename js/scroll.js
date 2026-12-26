class Lenis {
    constructor(options = {}) {
        this.options = {
            duration: options.duration || 1.2,
            easing: options.easing || (t => Math.min(1, 1.001 - Math.pow(2, -10 * t))),
            smooth: options.smooth !== false,
            ...options
        };

        this.animationFrame = null;
        this.isScrolling = false;
        this.isStopped = false;
        this.targetScroll = window.scrollY;
        this.currentScroll = window.scrollY;

        if (this.options.smooth) {
            this.initSmoothScroll();
        }
    }

    initSmoothScroll() {
        this.update = this.update.bind(this);
        this.animationFrame = requestAnimationFrame(this.update);

        window.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
        window.addEventListener('scroll', this.onScroll.bind(this));
    }

    onWheel(e) {
        if (this.isStopped || e.ctrlKey || e.target.closest('.chatbot, .td-scene-wrapper, .mobile-nav-overlay')) return;
        if (e.cancelable) e.preventDefault();
        this.targetScroll += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
        this.targetScroll = Math.max(0, Math.min(this.targetScroll, document.documentElement.scrollHeight - window.innerHeight));

        this.isScrolling = true;
    }

    onScroll() {
        if (!this.isScrolling) {
            this.currentScroll = window.scrollY;
            this.targetScroll = window.scrollY;
        }
    }

    update() {
        if (!this.isStopped) {
            const delta = this.targetScroll - this.currentScroll;
            this.currentScroll += delta * 0.1;

            if (Math.abs(delta) > 0.5) {
                window.scrollTo(0, this.currentScroll);
            } else {
                this.isScrolling = false;
            }
        }

        this.animationFrame = requestAnimationFrame(this.update);
    }

    scrollTo(target, options = {}) {
        if (this.isStopped) return;

        let targetY = 0;

        if (typeof target === 'number') {
            targetY = target;
        } else if (typeof target === 'string') {
            const element = document.querySelector(target);
            if (element) {
                targetY = element.offsetTop;
            }
        } else if (target instanceof Element) {
            targetY = target.getBoundingClientRect().top + window.scrollY;
        }

        if (options.offset) {
            targetY += options.offset;
        }

        this.targetScroll = Math.max(0, Math.min(targetY, document.documentElement.scrollHeight - innerHeight));
        this.isScrolling = true;
    }

    stop() {
        this.isStopped = true;
    }

    start() {
        this.isStopped = false;
    }

    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.lenis = new Lenis({
        duration: 1.2,
        smooth: true
    });

});
