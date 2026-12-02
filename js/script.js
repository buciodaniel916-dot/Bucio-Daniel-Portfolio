/* ==========================================================
   Portfolio script
   Flow: fetch data/portfolio.json -> check the response ->
   parse with response.json() -> build the page from the data.
   Nothing about the person or their work is written in the HTML.
   ========================================================== */
"use strict";

const DATA_URL = "data/portfolio.json";
const REQUIRED_KEYS = ["personalInfo", "socialLinks", "skills", "education", "projects"];

const byId = (id) => document.getElementById(id);

/* ---------- Small DOM helpers ---------- */

// Creates an element, sets its text safely (textContent), and appends children.
function make(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  if (options.attrs) {
    Object.entries(options.attrs).forEach(([name, value]) => node.setAttribute(name, value));
  }
  children.forEach((child) => node.append(child));
  return node;
}

// Opens web links in a new tab; keeps relative links in the same tab.
function setLinkTarget(anchor, url) {
  anchor.href = url;
  if (/^https?:\/\//i.test(url)) {
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }
}

const asArray = (value) => (Array.isArray(value) ? value : []);

/* ---------- Loading, error, and content states ---------- */

function showLoading() {
  byId("status").hidden = false;
  byId("errorPanel").hidden = true;
  byId("main").hidden = true;
  byId("siteFooter").hidden = true;
}

function showContent() {
  byId("status").hidden = true;
  byId("errorPanel").hidden = true;
  byId("main").hidden = false;
  byId("siteFooter").hidden = false;
}

function showError(error) {
  console.error("Portfolio data could not be loaded:", error);

  let hint = "Check that data/portfolio.json exists and that its text is valid JSON.";
  if (window.location.protocol === "file:") {
    hint = "Browsers block data loading when a page is opened by double-clicking it. Run the site with VS Code Live Server or from GitHub Pages instead.";
  }

  byId("errorMessage").textContent = error.message + " " + hint;
  byId("status").hidden = true;
  byId("main").hidden = true;
  byId("siteFooter").hidden = true;
  byId("errorPanel").hidden = false;
}

/* ---------- Fetch, check, parse ---------- */

async function loadPortfolio() {
  showLoading();

  try {
    const response = await fetch(DATA_URL);

    // Check the response before parsing it
    if (!response.ok) {
      throw new Error("The server answered with status " + response.status + " for " + DATA_URL + ".");
    }

    const data = await response.json();

    const missing = REQUIRED_KEYS.filter((key) => !(key in data));
    if (missing.length > 0) {
      throw new Error("The JSON file is missing: " + missing.join(", ") + ".");
    }

    renderPortfolio(data);
    showContent();
    setupActiveNavigation();
  } catch (error) {
    showError(error);
  }
}

/* ---------- Rendering ---------- */

function renderPortfolio(data) {
  const info = data.personalInfo;
  document.title = info.fullName + " | " + info.role;

  renderHero(info);
  renderAbout(data.about || {});
  renderSkills(asArray(data.skills));
  renderProjects(asArray(data.projects));
  renderEducation(asArray(data.education));
  renderContact(info, data.contact || {}, asArray(data.socialLinks));
  renderFooter(info, data.footer || {});
}

function renderHero(info) {
  byId("brandName").textContent = info.fullName;
  byId("heroRole").textContent = info.role;
  byId("heroName").textContent = info.fullName;
  byId("heroTagline").textContent = info.tagline;

  const image = byId("heroImage");
  image.src = info.profileImage;
  image.alt = info.profileImageAlt || "Portrait of " + info.fullName;

  const cta = info.cta || { label: "See my projects", href: "#projects" };
  const ctaLink = byId("heroCta");
  ctaLink.textContent = cta.label;
  setLinkTarget(ctaLink, cta.href);
}

function renderAbout(about) {
  const text = byId("aboutText");
  text.replaceChildren(...asArray(about.paragraphs).map((paragraph) => make("p", { text: paragraph })));

  byId("interestsList").replaceChildren(...asArray(about.interests).map((item) => make("li", { text: item })));
  byId("goalsList").replaceChildren(...asArray(about.goals).map((item) => make("li", { text: item })));
}

function renderSkills(skills) {
  const cards = skills.map((group) => {
    const list = make("ul", {}, asArray(group.items).map((item) => make("li", { text: item })));
    return make("article", { className: "skill-card" }, [make("h3", { text: group.category }), list]);
  });
  byId("skillsGrid").replaceChildren(...cards);
}

function renderProjects(projects) {
  const cards = projects.map((project) => {
    const technologies = asArray(project.technologies);

    const image = make("img", {
      attrs: {
        src: project.image,
        alt: project.imageAlt || project.title,
        width: "800",
        height: "500",
        loading: "lazy"
      }
    });

    const techList = make("ul", { className: "tech-list", attrs: { "aria-label": "Technologies used" } },
      technologies.map((tech) => make("li", { text: tech })));

    const link = make("a", { className: "project-link", text: "View project" });
    link.setAttribute("aria-label", "View project: " + project.title);
    setLinkTarget(link, project.link);

    const body = make("div", { className: "project-body" }, [
      make("h3", { text: project.title }),
      make("p", { text: project.description }),
      techList,
      link
    ]);

    const card = make("article", { className: "project-card" }, [image, body]);
    card.dataset.tech = technologies.join("|");
    return card;
  });

  byId("projectGrid").replaceChildren(...cards);
  buildProjectFilters(projects);
  applyProjectFilter("All");
}

// Filter buttons are generated from the technologies found in the JSON,
// so a new project with a new technology gets its own button automatically.
function buildProjectFilters(projects) {
  const technologies = [...new Set(projects.flatMap((project) => asArray(project.technologies)))].sort();
  const labels = ["All", ...technologies];

  const buttons = labels.map((label) => {
    const button = make("button", { className: "filter-button", text: label, attrs: { type: "button", "aria-pressed": "false" } });
    button.addEventListener("click", () => applyProjectFilter(label));
    return button;
  });

  byId("projectFilters").replaceChildren(...buttons);
}

function applyProjectFilter(selected) {
  const cards = [...document.querySelectorAll("#projectGrid .project-card")];
  let visible = 0;

  cards.forEach((card) => {
    const matches = selected === "All" || card.dataset.tech.split("|").includes(selected);
    card.hidden = !matches;
    if (matches) visible++;
  });

  document.querySelectorAll("#projectFilters .filter-button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.textContent === selected));
  });

  byId("projectCount").textContent =
    "Showing " + visible + " of " + cards.length + (cards.length === 1 ? " project" : " projects") +
    (selected === "All" ? "." : " that use " + selected + ".");
}

function renderEducation(education) {
  const items = education.map((record) => {
    const article = make("article", {}, [
      make("h3", { text: record.program }),
      make("p", { className: "timeline-meta", text: record.institution + " \u2022 " + record.period }),
      make("p", { text: record.description })
    ]);
    return make("li", {}, [article]);
  });
  byId("educationList").replaceChildren(...items);
}

function renderContact(info, contact, socialLinks) {
  byId("contactIntro").textContent = contact.intro || "";

  const email = byId("emailLink");
  email.textContent = info.email;
  email.href = "mailto:" + info.email;

  const links = socialLinks.map((social) => {
    const anchor = make("a", { text: social.name });
    anchor.setAttribute("aria-label", social.name + (social.label ? ": " + social.label : ""));
    setLinkTarget(anchor, social.url);
    return make("li", {}, [anchor]);
  });
  byId("socialList").replaceChildren(...links);
}

function renderFooter(info, footer) {
  byId("footerCopyright").textContent =
    "\u00A9 " + new Date().getFullYear() + " " + info.fullName + ". All rights reserved.";
  byId("footerNote").textContent = footer.note || "";
}

/* ==========================================================
   Interactive features (these do not depend on the JSON)
   1. Dark / light mode   2. Mobile menu   3. Project filter (above)
   4. Back-to-top button  5. Active navigation highlight
   ========================================================== */

/* 1. Dark / light mode, remembered between visits */
const themeToggle = byId("themeToggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch (error) {
    /* storage can be blocked; fall back to the system setting */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("portfolio-theme", next);
  } catch (error) {
    /* ignore: the choice just will not be remembered */
  }
});

applyTheme(getInitialTheme());

/* 2. Mobile menu */
const menuToggle = byId("menuToggle");
const siteNav = byId("siteNav");

function setMenu(open) {
  siteNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "Close" : "Menu";
}

menuToggle.addEventListener("click", () => setMenu(!siteNav.classList.contains("open")));
siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

/* 4. Back-to-top button */
const backToTop = byId("backToTop");

function updateBackToTop() {
  backToTop.hidden = window.scrollY < 500;
}

window.addEventListener("scroll", updateBackToTop, { passive: true });
updateBackToTop();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0 });
  byId("brandName").focus();
});

/* 5. Highlight the navigation link of the section being viewed */
let navObserver = null;

function setupActiveNavigation() {
  if (navObserver) navObserver.disconnect();

  const links = [...document.querySelectorAll("#siteNav a[href^='#']")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const isActive = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("active", isActive);
        if (isActive) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  sections.forEach((section) => navObserver.observe(section));
}

/* ---------- Start ---------- */
byId("retryButton").addEventListener("click", loadPortfolio);
loadPortfolio();
