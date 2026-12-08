(() => {
  const selectors = [
    ".career-culture-stat strong",
    ".project-metric-value",
    ".cert-stats strong",
  ].join(",");
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const animationData = new WeakMap();
  let intersectionObserver;

  const describe = (element) => {
    const rawText = element.textContent?.trim() ?? "";
    const original = element.matches(".project-metric-value") ? rawText.replace(/\.\d+$/, "") : rawText;
    const suffix = original.endsWith("%") ? "%" : "";
    const rawValue = original.replace(/,/g, "").replace(/%$/, "").trim();
    const target = Number(rawValue);
    if (!original || !Number.isFinite(target)) return null;

    const isProjectMetric = element.matches(".project-metric-value");
    const isRecertificationYear =
      element.closest(".cert-stats > div")?.querySelector("span")?.textContent
        ?.toLowerCase()
        .includes("recertification") ?? false;
    const decimalDigits = 0;
    const formatter = new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: decimalDigits,
      maximumFractionDigits: decimalDigits,
      useGrouping: !suffix && !isRecertificationYear,
    });

    return {
      original,
      target,
      suffix,
      format: (value) => `${formatter.format(value)}${suffix}`,
    };
  };

  const initialize = (element) => {
    if (element.dataset.mecplCounterReady) return;
    const descriptor = describe(element);
    if (!descriptor) return;

    element.dataset.mecplCounterReady = "true";
    if (reduceMotion || !intersectionObserver) return;

    element.textContent = descriptor.format(0);
    animationData.set(element, descriptor);
    intersectionObserver.observe(element);
  };

  const scan = (root) => {
    if (!(root instanceof Element || root instanceof Document || root instanceof DocumentFragment)) return;
    if (root instanceof Element && root.matches(selectors)) initialize(root);
    root.querySelectorAll?.(selectors).forEach(initialize);
  };

  if ("IntersectionObserver" in window) {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target;
          const descriptor = animationData.get(element);
          if (!descriptor) return;

          intersectionObserver.unobserve(element);
          const startedAt = performance.now();
          const duration = 2400;
          const tick = (now) => {
            const progress = Math.min((now - startedAt) / duration, 1);
            const eased = 1 - (1 - progress) ** 2;
            element.textContent =
              progress === 1 ? descriptor.original : descriptor.format(descriptor.target * eased);
            if (progress < 1) window.requestAnimationFrame(tick);
          };
          window.requestAnimationFrame(tick);
        });
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0 },
    );
  }

  scan(document);
  new MutationObserver((records) => {
    records.forEach((record) => record.addedNodes.forEach(scan));
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
