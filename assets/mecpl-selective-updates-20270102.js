(function () {
  if (window.__mecplSelectiveUpdates20261215) return;
  window.__mecplSelectiveUpdates20261215 = true;

  const updateStyle = document.createElement("style");
  updateStyle.id = "mecpl-selective-updates-20261215";
  updateStyle.textContent = `
    #project-awards {
      padding-left: 24px !important;
      padding-right: 24px !important;
      background-color: #232529 !important;
    }
    #project-awards > div {
      width: 100% !important;
      max-width: none !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
    #project-awards .project-award-card-copy {
      width: 100% !important;
      max-width: 256px;
    }
    #project-awards .project-award-card-copy > span:first-child {
      color: #ffffff !important;
    }
    #project-awards .project-award-card-copy > span:last-child {
      color: rgba(255, 255, 255, 0.7) !important;
    }
    @media (min-width: 640px) {
      #project-awards > div {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      }
    }
    @media (min-width: 768px) {
      #project-awards {
        padding-left: 120px !important;
        padding-right: 120px !important;
      }
    }
    @media (min-width: 1024px) {
      #project-awards > div {
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
      }
    }
  `;
  document.head.appendChild(updateStyle);

  const normalize = (value) => (value || "").replace(/\s+/g, " ").trim();
  const setText = (element, value) => {
    if (element && normalize(element.textContent) !== normalize(value)) {
      element.textContent = value;
    }
  };

  function updateHomeHero() {
    const hero = document.querySelector('[data-testid="section-hero"]');
    if (!hero) return;

    const heading = hero.querySelector("h1");
    if (heading && normalize(heading.textContent) === "GIANT BEHIND THE GIANTS") {
      const template = heading.querySelector(".hp-banner-line");
      const inlineStyle = template?.getAttribute("style");
      const lines = ["ENGINEERING EXCELLENCE", "BUILDING LEGACIES"].map((copy) => {
        const line = document.createElement("div");
        line.className = "hp-banner-line";
        if (inlineStyle) line.setAttribute("style", inlineStyle);
        line.textContent = copy;
        return line;
      });
      heading.replaceChildren(...lines);
    }

    const subtitle = hero.querySelector("p.home-intro-description");
    if (subtitle?.textContent.includes("We're Millennium Engineers & Contractors")) {
      subtitle.replaceChildren(
        document.createTextNode("For over 45 years, we've combined engineering expertise and execution"),
        document.createElement("br"),
        document.createTextNode("excellence to turn ambitious ideas into enduring structures people trust."),
      );
      subtitle.style.maxWidth = "min(560px, 90vw)";
    }
  }

  function updateHomeStats() {
    const items = Array.from(document.querySelectorAll("#stats .home-stat-item"));
    const ongoing = items.find((item) =>
      normalize(item.querySelector(".home-stat-label")?.textContent) === "Ongoing Projects",
    );
    const number = ongoing?.querySelector(".stat-num");
    if (!number) return;
    number.dataset.target = "20";
    if (normalize(number.textContent) === "30") number.textContent = "20";
  }

  function reorderHomeServices() {
    const grid = document.querySelector(".home-services-grid");
    if (!grid) return;
    const order = [
      "Residential Construction",
      "Institutional & Industrial Construction",
      "Commercial Construction",
      "Turnkey Projects",
      "Interiors Projects",
      "Infrastructure Construction",
    ];
    Array.from(grid.children).forEach((card) => {
      const title = normalize(card.querySelector("h3")?.textContent);
      const position = order.indexOf(title);
      if (position !== -1) card.style.order = String(position + 1);
    });
  }

  function updateFeaturedProjectImage() {
    const images = new Set(
      document.querySelectorAll(
        '#featured-projects a[aria-label*="Kalpataru Jade Residences"] img',
      ),
    );
    document
      .querySelectorAll('.mecpl-preloader .mecpl-loader-extra[src*="KRC-scaled-e1700730314593.jpg"]')
      .forEach((image) => images.add(image));

    images.forEach((image) => {
      if (!image.getAttribute("src")?.endsWith("/assets/projects/Kalpataru.jpeg")) {
        image.src = "/assets/projects/Kalpataru.jpeg";
      }
    });
  }

  function updatePeopleMetrics() {
    const panel = document.querySelector(".ps-panel-team");
    if (!panel) return;

    Array.from(panel.querySelectorAll(".ps-stat")).forEach((stat) => {
      const label = normalize(stat.querySelector("span")?.textContent).toLowerCase();
      const value = stat.querySelector("strong");
      if (label === "skilled workforce") setText(value, "10,000+");
      if (label === "experienced professionals") setText(value, "1,500+");
    });

    const description = Array.from(panel.querySelectorAll("p")).find((paragraph) =>
      paragraph.textContent.includes("8,000 skilled workers"),
    );
    setText(
      description,
      "With 10,000+ skilled workers on site and 1,500+ experienced professionals across engineering, project management and leadership teams, we invest in capability, safety, wellbeing and continuous development across the organisation.",
    );
  }

  function updateFooterLabel() {
    document.querySelectorAll(".home-footer-affiliation--godrej figcaption").forEach((caption) => {
      if (caption.textContent.includes("A Legacy of Partnership")) {
        caption.replaceChildren(
          document.createTextNode("Legacy Partner"),
          document.createElement("br"),
          document.createTextNode("with Godrej"),
        );
      }
    });
  }

  function updateAboutHeadline() {
    const heading = document.querySelector(".about-hero-title");
    const line = heading?.querySelector(".hp-banner-line");
    if (!line || !normalize(line.textContent).toLowerCase().includes("45+ years of")) return;
    if (!normalize(line.textContent).toLowerCase().includes("building what lasts")) return;
    line.replaceChildren(
      document.createTextNode("45+ Years of Building"),
      document.createElement("br"),
      document.createTextNode("with Purpose and Precision"),
    );
  }

  function updateOngoingProjects() {
    const page = document.querySelector(".ongoing-projects-page");
    if (!page) return;

    const subtitle = Array.from(page.querySelectorAll("p")).find((paragraph) =>
      paragraph.textContent.includes("10 active engineering pipelines"),
    );
    setText(
      subtitle,
      "20+ active engineering projects currently under construction across Pune's premier development zones.",
    );

    Array.from(page.querySelectorAll("span")).forEach((label) => {
      if (normalize(label.textContent) === "10 Projects Currently Active") {
        setText(label, "20+ Projects Currently Active");
      }
    });
  }

  function addBritishSafetyAward() {
    const section = document.querySelector("#project-awards");
    const grid = section?.firstElementChild;
    if (!grid || grid.querySelector('[data-mecpl-award="british-safety-council"]')) return;
    // The app now renders this award itself; do not add a second copy.
    if (grid.querySelector('img[alt="British Safety Council International Safety Award"]')) return;

    const card = document.createElement("div");
    card.dataset.mecplAward = "british-safety-council";
    card.className = "flex min-h-[150px] flex-col items-center justify-center px-4 py-6 text-center";

    const frame = document.createElement("div");
    frame.className = "recognition-mark-frame";
    const image = document.createElement("img");
    image.src = "/assets/awards/british-safety-council-award-2026-mark.webp";
    image.alt = "British Safety Council International Safety Award";
    image.className = "recognition-mark-image";
    image.loading = "lazy";
    frame.appendChild(image);

    const copy = document.createElement("div");
    copy.className = "mt-3 w-full max-w-[256px] project-award-card-copy";
    const title = document.createElement("span");
    title.className = "block font-montserrat text-[12px] font-semibold leading-[1.3] tracking-[0.015em] text-white";
    title.textContent = "British Safety Council";
    const award = document.createElement("span");
    award.className = "mt-1 block font-montserrat text-[11px] font-medium leading-[1.3] tracking-[0.04em] text-white/70";
    award.textContent = "International Safety Award – Distinction 2026";
    copy.append(title, award);
    card.append(frame, copy);
    grid.appendChild(card);
  }

  function applyUpdates() {
    updateHomeHero();
    updateHomeStats();
    reorderHomeServices();
    updateFeaturedProjectImage();
    updatePeopleMetrics();
    updateFooterLabel();
    updateAboutHeadline();
    updateOngoingProjects();
    addBritishSafetyAward();
  }

  let scheduled = false;
  function scheduleUpdates() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      applyUpdates();
    });
  }

  const observer = new MutationObserver(scheduleUpdates);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  scheduleUpdates();
})();
