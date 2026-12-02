# Personal Portfolio Website

**Author:** Your Full Name (Lastname, Firstname, Section)
**Course:** IT 110 Final Project, JSON-Driven Personal Portfolio Website

## Description

A personal portfolio website that shows my profile, skills, education, projects, and contact links. The page contains no portfolio text of its own. JavaScript loads `data/portfolio.json` with `fetch()` and builds every section from that data, so adding a project, skill, education record, or social link only requires editing the JSON file.

## Links

- **Repository:** https://github.com/your-username/lastname-firstname-portfolio
- **Live site:** https://your-username.github.io/lastname-firstname-portfolio/

## Technologies

- HTML5 (semantic elements: header, nav, main, section, article, footer)
- CSS3 (custom properties, Flexbox, Grid, media queries)
- Vanilla JavaScript (Fetch API, DOM manipulation, IntersectionObserver)
- JSON as the static content source
- Git, GitHub, and GitHub Pages

## Features

**Data and rendering**
- All content comes from `data/portfolio.json`
- Skills, projects, education, social links, and about-me lists are rendered from arrays
- Loading message while the JSON is retrieved, and a visible error message with a retry button if loading fails

**Interactions**
1. Dark and light mode, remembered between visits
2. Mobile navigation menu
3. Project filter, with buttons generated from the technologies in the JSON
4. Back-to-top button
5. Active navigation link that follows the section being viewed

**Design and accessibility**
- Responsive layout for desktop, tablet, and mobile with no horizontal scrolling
- Visible keyboard focus styles and a skip-to-content link
- Descriptive alt text for every image

## Project structure

```
Lastname_Firstname_Section/
├── index.html
├── README.md
├── data/portfolio.json
├── css/style.css
├── js/script.js
├── images/            profile and project images
├── demos/             the class projects shown in the Projects section
└── screenshots/       desktop.png and mobile.png
```

## How to add a project

Open `data/portfolio.json`, add another object to the `projects` array, save, and refresh the page. No HTML or JavaScript changes are needed.

```json
{
  "title": "Project name",
  "description": "What the project does.",
  "image": "images/project1.jpg",
  "imageAlt": "Describe the image",
  "technologies": ["HTML5", "CSS3"],
  "link": "https://example.com"
}
```

## Run locally

The page loads its data with `fetch()`, so it must be served over HTTP. Opening `index.html` by double-clicking will not work.

- VS Code: install the Live Server extension, then right-click `index.html` and choose **Open with Live Server**.
- Or run `python -m http.server 5500` in the project folder and open http://localhost:5500.

## Screenshots

Desktop view:

![Desktop view of the portfolio](screenshots/desktop.png)

Mobile view:

![Mobile view of the portfolio](screenshots/mobile.png)
