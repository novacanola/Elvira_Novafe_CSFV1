# Novafe Elvira | JSON-Driven Personal Portfolio

**Author:** Novafe Elvira
**Course:** IT 110 Final Project

## Description

A personal portfolio website that shows my profile, skills, projects, education, and contact links. All content comes from `data/portfolio.json`. JavaScript fetches the file and builds the page, so adding a project, skill, education record, or social link only means editing the JSON.

## Technologies

- HTML5 (semantic elements)
- CSS3 (Flexbox, Grid, media query, CSS variables)
- Vanilla JavaScript (`fetch()`, DOM manipulation)
- JSON
- GitHub Pages

## Features

- Content rendered from JSON: personal info, about, skills, projects, education, social links, navigation, and footer
- Loading message while the JSON is fetched, and a visible error message if it fails
- Victorian-inspired design with Great Vibes and Libre Baskerville fonts, gold frames, and a burgundy palette
- Art gallery rendered from JSON, with a lightbox preview
- Dark / light mode that remembers your choice
- Mobile menu
- Project filter generated from the technologies listed in the JSON
- Back-to-top button
- Active navigation link while scrolling
- Responsive layout and visible keyboard focus styles

## Links

- Repository: https://github.com/novacanola/Elvira_Novafe_CSFV1
- Live site: https://novacanola.github.io/Elvira_Novafe_CSFV1/

## Screenshots

### Desktop view
![Desktop view of the portfolio](screenshots/desktop.png)

### Mobile view
![Mobile view of the portfolio](screenshots/mobile.jpg)

## How to add a project

Open `data/portfolio.json`, add another object to the `projects` array with `title`, `description`, `image`, `imageAlt`, `technologies`, `link`, and `linkLabel`, save, and refresh the page.
