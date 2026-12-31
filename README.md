# Tejas Panchal — Portfolio

Static personal portfolio site deployed to [tejaspanchal.me](https://tejaspanchal.me) via GitHub Pages (`.github/workflows/static.yml`).

No build step or external runtime dependencies are required.

## Structure

- `index.html` — Semantic markup for hero, featured projects, GitHub repositories, live GitHub stats, experience, education, achievements, skills, about, and contact sections.
- `styles.css` — Responsive dark-only stylesheet themed around `#c56bff` using CSS custom properties.
- `script.js` — Mobile navigation, project category filtering, scroll-reveal animations, active nav tracking, and copy-to-clipboard email button.
- `CNAME` — Custom domain configuration (`tejaspanchal.me`).

## Preview Locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
