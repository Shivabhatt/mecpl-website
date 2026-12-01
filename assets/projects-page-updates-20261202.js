// Projects-only enhancements; preserve the published site bundle and other routes.
(() => {
  const initialized = new WeakSet();
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "/assets/projects-page-updates-20261202.css";

  function initialize(section) {
    if (initialized.has(section)) return;
    const pins = [...section.querySelectorAll('[data-testid^="button-project-map-"]')];
    const originalHighlights = [...section.querySelectorAll('[data-testid="project-map-location-highlight"]')];
    const template = originalHighlights[0];
    const video = section.querySelector("video");
    if (!template || !video || pins.length !== 35) {
      console.error("Projects update could not initialize: unexpected published map structure.");
      return;
    }
    initialized.add(section);
    if (!stylesheet.isConnected) document.head.append(stylesheet);

    // Contact's unchanged shell omits the earlier shared counter script.
    // Initialize only Projects counters when entering through that route.
    document.querySelectorAll(".completed-projects-page .project-metric-value").forEach((element) => {
      if (element.dataset.mecplCounterReady) return;
      const original = element.textContent.trim();
      const target = Number(original.replace(/,/g, ""));
      if (!Number.isFinite(target)) return;
      element.dataset.mecplCounterReady = "true";
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const digits = original.match(/\.(\d+)/)?.[1].length || 0;
      const format = new Intl.NumberFormat("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
      element.textContent = format.format(0);
      const counterObserver = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        counterObserver.disconnect();
        const start = performance.now();
        const tick = (now) => {
          if (!element.isConnected) return;
          const progress = Math.min((now - start) / 2400, 1);
          element.textContent = progress === 1 ? original : format.format(target * (1 - (1 - progress) ** 2));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { rootMargin: "0px 0px -20% 0px", threshold: 0 });
      counterObserver.observe(element);
    });

    const records = pins.map((pin, index) => {
      const label = pin.getAttribute("aria-label") || "";
      const category = index < 12 ? "Residential" : index < 20 ? "Commercial"
        : index < 24 ? "Industrial" : index === 24 ? "Special" : "Ongoing Projects";
      const location = label.slice(label.lastIndexOf(" in ") + 4);
      pin.dataset.projectCategory = category;
      return { pin, index, category, location };
    });
    const originalPositions = new Map(originalHighlights.map((pin) => [
      pin.querySelector(".project-map-location-label").textContent.trim(),
      { left: pin.style.left, top: pin.style.top },
    ]));
    originalHighlights.forEach((pin) => { pin.dataset.projectFilterHidden = "true"; });
    let renderedCategory;
    let highlights = [];

    const applyFilter = () => {
      const activeTab = section.querySelector('[data-testid="section-project-filters"] button[aria-pressed="true"]');
      const category = activeTab?.textContent.trim() || "All";
      const visible = records.filter((record) => category === "All" || record.category === category);
      records.forEach(({ pin, category: pinCategory }) => {
        const hidden = category !== "All" && category !== pinCategory;
        if (pin.dataset.projectFilterHidden !== String(hidden)) pin.dataset.projectFilterHidden = String(hidden);
      });
      if (renderedCategory !== category) {
        renderedCategory = category;
        highlights.forEach(({ element }) => element.remove());
        const groups = new Map();
        visible.forEach((record) => {
          if (!groups.has(record.location)) groups.set(record.location, []);
          groups.get(record.location).push(record);
        });
        highlights = [...groups.entries()]
          .sort((a, b) => b[1].length - a[1].length || a[1][0].index - b[1][0].index)
          .slice(0, 5)
          .map(([location, projects]) => {
            const element = template.cloneNode(true);
            delete element.dataset.projectFilterHidden;
            element.dataset.testid = "project-map-filtered-location";
            const shortName = location.replace(/,\s*Pune$/, "");
            const countText = `${projects.length} ${projects.length === 1 ? "project" : "projects"}`;
            element.setAttribute("aria-label", `Show ${countText} in ${shortName}`);
            element.title = `${shortName}: ${countText}`;
            const position = originalPositions.get(shortName);
            // Undo the small per-project offset to recover its locality center.
            const offset = (projects[0].index % 3) - 1;
            element.style.left = position?.left || `${parseFloat(projects[0].pin.style.left) - offset * 2.5}%`;
            element.style.top = position?.top || `${parseFloat(projects[0].pin.style.top) - offset * 1.32}%`;
            const label = element.querySelector(".project-map-location-label");
            label.textContent = shortName;
            label.style.left = shortName === "Keshav Nagar" ? "auto" : "100%";
            label.style.right = shortName === "Keshav Nagar" ? "100%" : "auto";
            label.style.top = shortName === "Wagholi" ? "auto" : "100%";
            label.style.bottom = shortName === "Wagholi" ? "100%" : "auto";
            label.style.transform = "none";
            label.style.margin = shortName === "Keshav Nagar" ? "4px 4px 0 0" : "4px 0 4px 4px";
            const select = () => projects[0].pin.click();
            element.addEventListener("mouseenter", select);
            element.addEventListener("focus", select);
            element.addEventListener("click", select);
            template.parentElement.append(element);
            return { element, projects };
          });
        if (!visible.some(({ pin }) => pin.getAttribute("aria-pressed") === "true")) visible[0]?.pin.click();
      }
      const selected = records.find(({ pin }) => pin.getAttribute("aria-pressed") === "true");
      highlights.forEach(({ element, projects }) => {
        const pressed = String(projects.some((record) => record.location === selected?.location));
        if (element.getAttribute("aria-pressed") !== pressed) element.setAttribute("aria-pressed", pressed);
      });
    };
    applyFilter();
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (section.isConnected) applyFilter();
        else observer.disconnect();
      });
    });
    observer.observe(section, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });

    const clips = [
      { src: "/assets/video/trump-towers-exterior.mp4?v=exterior-only",
        poster: "/assets/video/posters/trump-towers-exterior.jpg?v=exterior-only",
        label: "Exterior footage of Trump Towers" },
      { src: "/assets/video/projects-explorer.mp4",
        poster: "/assets/video/posters/projects-explorer.jpg",
        label: "MECPL project showcase footage" },
    ];
    let clipIndex = 0;
    let visible = false;
    const play = () => { void video.play().catch(() => { /* Keep the exterior poster if autoplay is blocked. */ }); };
    const setClip = () => {
      video.pause();
      video.removeAttribute("autoplay");
      video.removeAttribute("loop");
      video.autoplay = false;
      video.loop = false;
      video.muted = true;
      video.src = clips[clipIndex].src;
      video.poster = clips[clipIndex].poster;
      video.setAttribute("aria-label", clips[clipIndex].label);
      video.load();
      if (visible) play();
    };
    setClip();
    video.addEventListener("ended", () => {
      clipIndex = (clipIndex + 1) % clips.length;
      setClip();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting || false;
      if (visible) play();
      else video.pause();
      if (!section.isConnected) visibility.disconnect();
    }, { threshold: 0.25 });
    visibility.observe(video);
  }

  const scan = () => document.querySelectorAll("#project-explorer").forEach(initialize);
  scan();
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
