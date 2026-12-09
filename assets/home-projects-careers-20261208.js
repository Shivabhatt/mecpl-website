// 2026-12-08 approved release: Projects hero video + metrics/awards swap + integer metrics, Home stats/recognition swap
(() => {
  const applyProjectsHero = () => {
    const page = document.querySelector(".completed-projects-page");
    if (!page) return;
    const hero = page.firstElementChild;
    if (!(hero instanceof HTMLElement)) return;
    if (!hero.dataset.testid) hero.dataset.testid = "section-projects-hero";

    if (!hero.querySelector("[data-testid=\"video-projects-hero-force-within-us\"]")) {
      const heroImg = hero.querySelector("img");
      const video = document.createElement("video");
      video.dataset.testid = "video-projects-hero-force-within-us";
      video.className = "absolute inset-0 h-full w-full object-cover";
      video.src = "/assets/video/banner-force-within-us.mp4";
      video.poster = "/assets/video/posters/banner-force-within-us.jpg";
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";
      video.setAttribute("muted", "");
      video.setAttribute("autoplay", "");
      video.setAttribute("loop", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("aria-hidden", "true");

      const overlay = document.createElement("div");
      overlay.className = "absolute inset-0 bg-black/40";
      overlay.style.backgroundColor = "rgba(0, 0, 0, 0.4)";
      overlay.setAttribute("aria-hidden", "true");
      overlay.dataset.mecplProjectsHeroOverlay = "true";

      // Remove previous heavy gradient and bg-black/15 overlays
      [...hero.children].forEach((child) => {
        if (!(child instanceof HTMLElement)) return;
        if (child.tagName === "DIV" && child.className.includes("inset-0") && !child.querySelector("h1")) {
          child.remove();
        }
      });

      if (heroImg && heroImg.parentElement === hero) {
        heroImg.insertAdjacentElement("afterend", overlay);
        heroImg.insertAdjacentElement("afterend", video);
      } else {
        hero.prepend(overlay);
        hero.prepend(video);
      }
      video.play?.().catch(() => {});
    }
  };

  const applyProjectsOrderAndDecimals = () => {
    const page = document.querySelector(".completed-projects-page");
    if (!page) return;
    const awards = page.querySelector("#project-awards");
    const metrics = page.querySelector("#project-metrics");
    if (awards && metrics && awards.parentElement === metrics.parentElement) {
      if (awards.compareDocumentPosition(metrics) & Node.DOCUMENT_POSITION_FOLLOWING) {
        awards.before(metrics);
      }
    }
    page.querySelectorAll("#project-metrics .project-metric-value").forEach((el) => {
      if (el.textContent && el.textContent.includes(".")) {
        el.textContent = el.textContent.replace(/\.\d+$/, "");
      }
    });
  };

  const applyHomeOrder = () => {
    const home = document.querySelector(".home-page-typography");
    if (!home) return;
    const recognition = home.querySelector("#recognition");
    const stats = home.querySelector("#stats");
    if (recognition && stats && recognition.parentElement === stats.parentElement) {
      if (recognition.compareDocumentPosition(stats) & Node.DOCUMENT_POSITION_FOLLOWING) {
        recognition.before(stats);
      }
    }
  };

  const applyAll = () => {
    applyProjectsHero();
    applyProjectsOrderAndDecimals();
    applyHomeOrder();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyAll, { once: true });
  } else {
    applyAll();
  }

  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      applyAll();
    });
  };

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
