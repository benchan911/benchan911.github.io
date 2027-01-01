# Portfolio

Benjamin Chan's portfolio, built with React, TypeScript and Vite.

- Add a learning: edit `learning.json` and commit it. No build is needed. Each entry looks like this, and only `title` is
  required. Put a comma between entries.

  ```json
  { "title": "Power BI", "when": "January 2027", "text": "What I learned.", "link": "https://example.com" }
  ```
- Edit projects, expertise and career in `site/src/content.ts`.
- Run it locally: `cd site`, `npm install`, then `npm run dev`.
- Publish a change: run `npm run build` in `site`, then commit everything. It rewrites `index.html` and `assets/` in
  the repository root, which GitHub Pages serves. Don't edit those by hand.

Structure and interactions adapted from [react-portfolio-template](https://github.com/yujisatojr/react-portfolio-template)
by Yuji Sato, MIT licence (see `site/LICENSE-template`).

The company and product logos in `site/src/logos` belong to their owners and only mark the certifications
they issued.
