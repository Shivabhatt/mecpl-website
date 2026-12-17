(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const heroStates = new Set();
  let frameRequest = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function captureHero(hero, background, overlay, content) {
    if (!hero || hero.dataset.mecplScrollReady === "true") return;

    let animatedBackgrounds = Array.isArray(background)
      ? background.filter(Boolean)
      : background
        ? [background]
        : [];

    if (!animatedBackgrounds.length) {
      const computed = getComputedStyle(hero);
      if (computed.backgroundImage && computed.backgroundImage !== "none") {
        const bgEl = document.createElement("div");
        bgEl.className = "mecpl-scroll-background";
        Object.assign(bgEl.style, {
          position: "absolute",
          inset: "-8%",
          zIndex: "0",
          pointerEvents: "none",
          backgroundImage: computed.backgroundImage,
          backgroundPosition: computed.backgroundPosition,
          backgroundSize: computed.backgroundSize,
          backgroundRepeat: computed.backgroundRepeat,
          backgroundColor: computed.backgroundColor,
        });
        hero.prepend(bgEl);
        hero.style.backgroundImage = "none";
        animatedBackgrounds = [bgEl];
      }
    }

    if (!animatedBackgrounds.length) return;

    hero.dataset.mecplScrollReady = "true";
    hero.style.transformOrigin = "center top";
    hero.style.willChange = "transform, border-radius";
    hero.style.overflow = "hidden";
    for (const bg of animatedBackgrounds) {
      bg.style.willChange = "transform, filter";
    }
    if (overlay) {
      overlay.style.willChange = "opacity";
      overlay.dataset.mecplScrollBaseOpacity = getComputedStyle(overlay).opacity;
    }
    if (content) content.style.willChange = "transform, opacity";

    heroStates.add({ hero, backgrounds: animatedBackgrounds, overlay, content });
  }

  function attachHeroes() {
    const home = document.querySelector('[data-testid="section-hero"]');
    if (home) {
      const homeVideos = [...home.querySelectorAll("video")];
      const homeContent =
        home.querySelector(".home-hero-scroll-content") ||
        home.querySelector("h1")?.closest("div[style*='z-index: 10'], div[style*='zIndex']") ||
        home.querySelector("h1")?.parentElement?.parentElement;
      const homeOverlay =
        home.querySelector(".home-hero-scroll-shade") ||
        [...home.children].find((child) => child instanceof HTMLElement && child.tagName === "DIV" && child.style.zIndex === "1");
      captureHero(home, homeVideos, homeOverlay, homeContent);
    }

    const projects = document.querySelector('[data-testid="section-projects-hero"]');
    if (projects) {
      const projectBgs = [...projects.querySelectorAll("img, video")];
      const projectContent =
        projects.querySelector(".projects-hero-scroll-content") ||
        projects.querySelector("h1")?.closest("div.relative");
      const projectOverlay =
        projects.querySelector(".projects-hero-scroll-shade") ||
        projects.querySelector(".bg-black\\/40");
      captureHero(projects, projectBgs, projectOverlay, projectContent);
    }

    const about = document.querySelector('[data-testid="section-about-story"]');
    if (about) {
      const aboutBg = about.querySelector(".about-hero-background");
      const aboutContent =
        about.querySelector(".about-hero-scroll-content") ||
        about.querySelector("h1")?.closest("div");
      const aboutOverlay =
        about.querySelector(".about-hero-scroll-shade") ||
        about.querySelector("div.absolute.inset-0");
      captureHero(about, aboutBg, aboutOverlay, aboutContent);
    }

    const cert = document.querySelector(".cert-hero");
    if (cert) {
      captureHero(
        cert,
        cert.querySelector(".cert-hero-bg"),
        cert.querySelector(".cert-hero-shade"),
        cert.querySelector(".cert-hero-inner"),
      );
    }

    const awards = document.querySelector(".emblem-hero");
    if (awards) {
      captureHero(
        awards,
        awards.querySelector(".emblem-hero-bg"),
        awards.querySelector(".emblem-hero-shade"),
        awards.querySelector(".emblem-hero-content"),
      );
    }

    const careerImage = document.querySelector(".careers-hero-background");
    const careers = careerImage?.closest("section");
    if (careers) {
      const overlay = [...careers.children].find((child) =>
        child instanceof HTMLElement &&
        child.tagName === "DIV" &&
        child.className.includes("linear-gradient"),
      );
      const content = [...careers.children].find((child) =>
        child instanceof HTMLElement &&
        child.classList.contains("relative") &&
        child.classList.contains("z-10"),
      );
      captureHero(careers, careerImage, overlay, content);
    }

    const contact = document.querySelector(".contact-hero");
    if (contact) {
      captureHero(
        contact,
        contact.querySelector(".contact-hero__image"),
        contact.querySelector(".contact-hero__veil"),
        contact.querySelector(".contact-hero__left") || contact.querySelector(".contact-hero__content"),
      );
    }
  }

  function updateHeroes() {
    frameRequest = 0;
    const scrollY = window.scrollY;

    for (const state of heroStates) {
      const { hero, backgrounds, overlay, content } = state;
      if (!hero.isConnected) {
        heroStates.delete(state);
        continue;
      }

      const start = hero.getBoundingClientRect().top + scrollY;
      const progress = reducedMotion.matches ? 0 : clamp((scrollY - start) / 600, 0, 1);
      const scale = 1 - progress * 0.15;

      hero.style.transform = `translate3d(0, ${progress * 60}px, 0) scale(${scale})`;
      hero.style.borderRadius = `${progress * 48}px`;
      for (const bg of backgrounds) {
        bg.style.transform = `scale(${1 + progress * 0.2})`;
        bg.style.filter = `blur(${progress * 8}px) brightness(${1 - progress * 0.4})`;
      }

      if (overlay) {
        const baseOpacity = Number.parseFloat(overlay.dataset.mecplScrollBaseOpacity || "1");
        overlay.style.opacity = String(baseOpacity + (1 - baseOpacity) * progress);
      }
      if (content) {
        content.style.transform = `translate3d(0, ${progress * -100}px, 0)`;
        content.style.opacity = String(1 - progress);
      }
    }
  }

  function scheduleUpdate() {
    if (!frameRequest) frameRequest = window.requestAnimationFrame(updateHeroes);
  }

  function addStoryFilm(timeline) {
    if (timeline.nextElementSibling?.hasAttribute("data-mecpl-story-film")) return;

    const section = document.createElement("section");
    section.className = "mecpl-live-story-film";
    section.dataset.mecplStoryFilm = "true";
    section.setAttribute("aria-labelledby", "mecpl-live-story-film-title");
    section.innerHTML = `
      <header class="mecpl-live-story-film__heading">
        <h2 id="mecpl-live-story-film-title">The Story Behind What We Build</h2>
        <p>For more than five decades, our people have brought engineering, partnerships and purpose together to build what lasts.</p>
      </header>
      <div class="mecpl-live-story-film__stage">
        <div class="mecpl-live-story-film__pin">
          <div class="mecpl-live-story-film__frame">
            <video controls muted loop playsinline preload="none" poster="/assets/video/about-company-story-poster.jpg" aria-label="MECPL company story">
              <source src="/assets/video/about-company-story.mp4" type="video/mp4">
              Your browser does not support HTML video.
            </video>
          </div>
        </div>
      </div>`;

    timeline.parentElement.insertBefore(section, timeline.nextElementSibling);
    const stage = section.querySelector(".mecpl-live-story-film__stage");
    const frame = section.querySelector(".mecpl-live-story-film__frame");
    const video = section.querySelector("video");
    if (!stage || !frame || !video) return;

    if (!reducedMotion.matches) {
      const updateFilm = () => {
        const top = stage.getBoundingClientRect().top + window.scrollY;
        const travel = Math.max(1, stage.offsetHeight - window.innerHeight);
        const progress = clamp((window.scrollY - top) / travel, 0, 1);
        frame.style.transform = `scale(${0.5 + progress * 0.5})`;
      };
      stage.dataset.mecplFilmStage = "true";
      stage.__mecplUpdateFilm = updateFilm;
      scheduleFilmUpdate();

      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      }, { threshold: 0.01 });
      observer.observe(stage);
      section.__mecplVideoObserver = observer;
    }
  }

  let filmFrameRequest = 0;
  function scheduleFilmUpdate() {
    if (filmFrameRequest) return;
    filmFrameRequest = window.requestAnimationFrame(() => {
      filmFrameRequest = 0;
      for (const stage of document.querySelectorAll("[data-mecpl-film-stage]")) {
        stage.__mecplUpdateFilm?.();
      }
    });
  }

  function attachStoryFilm() {
    const timeline = document.querySelector(".journey-balanced");
    if (timeline && !timeline.nextElementSibling?.hasAttribute("data-mecpl-story-film")) {
      addStoryFilm(timeline);
    }
  }

  function scan() {
    attachHeroes();
    attachStoryFilm();
    scheduleUpdate();
  }

  window.addEventListener("scroll", () => {
    scheduleUpdate();
    scheduleFilmUpdate();
  }, { passive: true });
  window.addEventListener("resize", () => {
    scheduleUpdate();
    scheduleFilmUpdate();
  }, { passive: true });

  const observer = new MutationObserver(scan);
  const start = () => {
    scan();
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
