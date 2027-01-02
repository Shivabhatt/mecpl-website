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
    let suppressClickUntil = 0;

    function finishSwipe(x, y) {
      if (!start) return;
      const deltaX = x - start.x;
      const deltaY = y - start.y;
      start = null;

      const threshold = Math.max(28, Math.min(48, stage.clientWidth * 0.1));
      if (Math.abs(deltaX) < threshold || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) {
        return;
      }

      suppressClickUntil = Date.now() + 600;
      stage.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: deltaX < 0 ? "ArrowRight" : "ArrowLeft",
          bubbles: true,
          cancelable: true,
        }),
      );
    }

    function clearSwipe() {
      start = null;
    }

    if ("PointerEvent" in window) {
      stage.addEventListener(
        "pointerdown",
        (event) => {
          if (!event.isPrimary || event.pointerType === "mouse") return;
          start = { x: event.clientX, y: event.clientY };
          try {
            stage.setPointerCapture(event.pointerId);
          } catch {
            // Pointer capture is optional; pointerup still handles the gesture.
          }
        },
        { passive: true },
      );
      stage.addEventListener(
        "pointerup",
        (event) => finishSwipe(event.clientX, event.clientY),
        { passive: true },
      );
      stage.addEventListener("pointercancel", clearSwipe, { passive: true });
    } else {
      stage.addEventListener(
        "touchstart",
        (event) => {
          if (event.touches.length !== 1) {
            clearSwipe();
            return;
          }
          start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        },
        { passive: true },
      );
      stage.addEventListener(
        "touchend",
        (event) => {
          if (event.changedTouches.length !== 1) {
            clearSwipe();
            return;
          }
          finishSwipe(event.changedTouches[0].clientX, event.changedTouches[0].clientY);
        },
        { passive: true },
      );
      stage.addEventListener("touchcancel", clearSwipe, { passive: true });
    }

    stage.addEventListener(
      "click",
      (event) => {
        if (Date.now() > suppressClickUntil) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        suppressClickUntil = 0;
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
