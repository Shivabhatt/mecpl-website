(() => {
  const selector = ".careers-page .lf-stage[aria-roledescription='carousel']";

  function attachSwipe(stage) {
    if (
      stage.hasAttribute("data-life-touch-swipe") ||
      stage.dataset.lifeTouchSwipeCompat === "true"
    ) {
      return;
    }

    stage.dataset.lifeTouchSwipeCompat = "true";
    stage.style.touchAction = "pan-y";
    let start = null;
    let suppressClick = false;
    let suppressClickTimer;

    stage.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) {
          start = null;
          return;
        }

        start = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
        };
      },
      { passive: true },
    );

    stage.addEventListener(
      "touchend",
      (event) => {
        if (!start || event.changedTouches.length !== 1) {
          start = null;
          return;
        }

        const deltaX = event.changedTouches[0].clientX - start.x;
        const deltaY = event.changedTouches[0].clientY - start.y;
        start = null;

        if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) {
          return;
        }

        suppressClick = true;
        window.clearTimeout(suppressClickTimer);
        suppressClickTimer = window.setTimeout(() => {
          suppressClick = false;
        }, 500);

        stage.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: deltaX < 0 ? "ArrowRight" : "ArrowLeft",
            bubbles: true,
            cancelable: true,
          }),
        );
      },
      { passive: true },
    );

    stage.addEventListener(
      "touchcancel",
      () => {
        start = null;
      },
      { passive: true },
    );

    stage.addEventListener(
      "click",
      (event) => {
        if (!suppressClick) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        suppressClick = false;
        window.clearTimeout(suppressClickTimer);
      },
      true,
    );
  }

  function scan(root = document) {
    if (root instanceof Element && root.matches(selector)) attachSwipe(root);
    root.querySelectorAll?.(selector).forEach(attachSwipe);
  }

  scan();
  new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node instanceof Element) scan(node);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
