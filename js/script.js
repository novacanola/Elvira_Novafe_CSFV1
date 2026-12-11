"use strict";

const DATA_URL = "data/portfolio.json";

/* ---------- helpers ---------- */

const $ = (selector, root = document) => root.querySelector(selector);

// Create an element, set text/attributes, and append children.
function h(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  [].concat(children).forEach((child) => child && node.append(child));
  return node;
}

/* ---------- fetch + parse ---------- */

async function loadPortfolio() {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Could not load ${DATA_URL} (status ${response.status}).`);
  }
  return response.json();
}

/* ---------- rendering ---------- */

function renderHeader(data) {
  document.title = data.siteTitle || data.personalInfo.fullName;
  $("#brand").textContent = data.personalInfo.fullName;

  const list = $("#nav-list");
  list.replaceChildren(
    ...data.navigation.map((item) =>
      h("li", {}, h("a", { href: `#${item.target}`, text: item.label }))
    )
  );
}

function renderHero(info) {
  $("#hero-role").textContent = info.title;
  $("#hero-name").textContent = info.fullName;
  $("#hero-quote").textContent = info.tagline;
  $("#hero-quote-source").textContent = info.taglineSource ? `\u2014 ${info.taglineSource}` : "";

  const cta = $("#hero-cta");
  cta.textContent = info.cta.label;
  cta.href = info.cta.href;

  const img = $("#hero-image");
  img.src = info.profileImage;
  img.alt = info.profileImageAlt;
}

function renderAbout(about) {
  $("#about-title").textContent = about.title;
  $("#about-text").replaceChildren(...about.paragraphs.map((text) => h("p", { text })));
  $("#interests-title").textContent = about.interestsTitle;
  $("#interests-list").replaceChildren(...about.interests.map((text) => h("li", { text })));
  $("#goals-title").textContent = about.goalsTitle;
  $("#goals-text").textContent = about.goals;
}

function renderSkills(section, skills) {
  $("#skills-title").textContent = section.title;
  $("#skills-grid").replaceChildren(
    ...skills.map((group) =>
      h("article", { class: "card" }, [
        h("h3", { text: group.category }),
        h("ul", {}, group.items.map((item) => h("li", { text: item })))
      ])
    )
  );
}

function renderProjects(section, projects) {
  $("#projects-title").textContent = section.title;

  const grid = $("#project-grid");
  grid.replaceChildren(
    ...projects.map((project) =>
      h(
        "article",
        {
          class: "card project-card",
          "data-tech": project.technologies.join("|")
        },
        [
          h("figure", { class: "project-frame" }, h("img", {
            src: project.image,
            alt: project.imageAlt,
            width: 800,
            height: 500,
            loading: "lazy"
          })),
          h("div", { class: "project-body" }, [
            h("h3", { text: project.title }),
            h("p", { text: project.description }),
            h("ul", { class: "tags" }, project.technologies.map((t) => h("li", { text: t }))),
            h("a", {
              class: "project-link",
              href: project.link,
              target: "_blank",
              rel: "noopener noreferrer",
              text: project.linkLabel || "View project"
            })
          ])
        ]
      )
    )
  );

  setupProjectFilter(section.filterAllLabel || "All", projects);
}

function renderArt(section, artworks) {
  $("#art-title").textContent = section.title;
  $("#art-intro").textContent = section.intro;
  $("#art-grid").replaceChildren(
    ...artworks.map((art) =>
      h("figure", { class: "art-item" }, [
        h(
          "button",
          {
            type: "button",
            class: "art-open",
            "data-full": art.fullImage || art.image,
            "data-title": art.title,
            "data-alt": art.alt,
            "aria-label": `View larger: ${art.title}`
          },
          h("img", { src: art.image, alt: art.alt, loading: "lazy" })
        ),
        h("figcaption", { text: art.title })
      ])
    )
  );
}

function renderEducation(section, education) {
  $("#education-title").textContent = section.title;
  $("#education-list").replaceChildren(
    ...education.map((record) =>
      h("article", { class: "card" }, [
        h("h3", { text: record.institution }),
        h("p", { text: record.program }),
        h("p", { class: "dates", text: record.dates }),
        h("p", { text: record.description })
      ])
    )
  );
}

function renderContact(section, socialLinks) {
  $("#contact-title").textContent = section.title;
  $("#contact-intro").textContent = section.intro;

  const email = $("#contact-email");
  email.textContent = section.email;
  email.href = `mailto:${section.email}`;

  $("#social-list").replaceChildren(
    ...socialLinks.map((link) =>
      h(
        "li",
        {},
        h("a", {
          href: link.url,
          target: "_blank",
          rel: "noopener noreferrer",
          text: link.platform
        })
      )
    )
  );
}

function renderFooter(data) {
  const year = new Date().getFullYear();
  $("#footer-text").textContent = `\u00A9 ${year} ${data.personalInfo.fullName}. ${data.footer.text}`;
}

function renderAll(data) {
  renderHeader(data);
  renderHero(data.personalInfo);
  renderAbout(data.about);
  renderSkills(data.skillsSection, data.skills);
  renderProjects(data.projectsSection, data.projects);
  renderArt(data.artSection, data.artworks);
  renderEducation(data.educationSection, data.education);
  renderContact(data.contactSection, data.socialLinks);
  renderFooter(data);
}

/* ---------- interactions ---------- */

// 1. Project filter (buttons are generated from the technologies in the JSON)
function setupProjectFilter(allLabel, projects) {
  const technologies = [...new Set(projects.flatMap((p) => p.technologies))];
  const container = $("#project-filters");

  const buttons = [allLabel, ...technologies].map((label, index) =>
    h("button", {
      type: "button",
      class: "filter-btn",
      "aria-pressed": index === 0 ? "true" : "false",
      "data-filter": index === 0 ? "" : label,
      text: label
    })
  );
  container.replaceChildren(...buttons);

  container.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;

    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    const filter = button.dataset.filter;

    document.querySelectorAll(".project-card").forEach((card) => {
      const techs = card.dataset.tech.split("|");
      card.hidden = filter !== "" && !techs.includes(filter);
    });
  });
}

// 2. Dark / light mode (remembers the choice when storage is available)
function setupTheme() {
  const root = document.documentElement;
  const toggle = $("#theme-toggle");
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {
    saved = null;
  }

  // Dark is the default look; a saved choice wins.
  applyTheme(saved === "light" ? "light" : "dark");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
    toggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }

  toggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      /* storage unavailable: the theme still changes for this visit */
    }
  });
}

// 6. Artwork lightbox (native <dialog>)
function setupLightbox() {
  const dialog = $("#lightbox");
  const img = $("#lightbox-img");
  const caption = $("#lightbox-caption");

  $("#art-grid").addEventListener("click", (event) => {
    const button = event.target.closest(".art-open");
    if (!button) return;
    img.src = button.dataset.full;
    img.alt = button.dataset.alt;
    caption.textContent = button.dataset.title;
    dialog.showModal();
  });

  // clicking the dark backdrop closes the preview
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

// 3. Mobile menu
function setupMenu() {
  const toggle = $("#menu-toggle");
  const nav = $("#site-nav");

  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

// 4. Back-to-top button
function setupBackToTop() {
  const button = $("#back-to-top");
  window.addEventListener("scroll", () => {
    button.hidden = window.scrollY < 600;
  });
  button.addEventListener("click", () => window.scrollTo({ top: 0 }));
}

// 5. Highlight the nav link of the section currently in view
function setupActiveNav() {
  const links = [...document.querySelectorAll("#nav-list a")];
  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((section) => observer.observe(section));
}

/* ---------- start ---------- */

async function init() {
  setupTheme();
  setupMenu();
  setupBackToTop();

  const status = $("#status");
  const errorBox = $("#error");

  try {
    const data = await loadPortfolio();
    renderAll(data);
    setupActiveNav();
    setupLightbox();
    $("#main").hidden = false;
  } catch (error) {
    console.error(error);
    errorBox.textContent =
      "Sorry, the portfolio content could not be loaded. Check that data/portfolio.json exists and is valid JSON, then refresh the page. Details: " +
      error.message;
    errorBox.hidden = false;
  } finally {
    status.hidden = true;
  }
}

document.addEventListener("DOMContentLoaded", init);
