// The preloader marks the site "ready"; sections wait for it before playing intros.

const EVENT = "ocean:ready";

export function markSiteReady() {
  if (typeof document === "undefined") return;
  if (document.documentElement.dataset.ready === "1") return;
  document.documentElement.dataset.ready = "1";
  window.dispatchEvent(new Event(EVENT));
}

export function onSiteReady(callback) {
  if (typeof document === "undefined") return () => {};
  if (document.documentElement.dataset.ready === "1") {
    callback();
    return () => {};
  }
  window.addEventListener(EVENT, callback, { once: true });
  return () => window.removeEventListener(EVENT, callback);
}

// Smooth-scroll to a selector or pixel offset, with a native fallback.
export function scrollToTarget(target, options = {}) {
  if (typeof window === "undefined") return;
  if (window.lenis) {
    window.lenis.scrollTo(target, { duration: 1.4, ...options });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
    return;
  }
  document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}
