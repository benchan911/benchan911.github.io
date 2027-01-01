# Portfolio

Benjamin Chan's portfolio, built with React, TypeScript and Vite.

- Edit projects, expertise and history in `site/src/content.ts`.
- Run it locally: `cd site`, `npm install`, then `npm run dev`.
- Publish a change: run `npm run build` in `site`, then commit everything. It rewrites `index.html` and `assets/` in
  the repository root, which GitHub Pages serves. Don't edit those by hand.

The 3D character is modelled in code in `site/src/twin3d.ts`. `TwinDrawing.tsx` is the flat version shown while it loads
and in browsers without WebGL. Its replies are in `content.ts`.

`site/src/data/coverage.json` and `site/src/data/sample.json` come from the World Development Indicators extract in
[Benchan911/Dataset](https://github.com/Benchan911/Dataset).

Structure and interactions adapted from [react-portfolio-template](https://github.com/yujisatojr/react-portfolio-template)
by Yuji Sato, MIT licence (see `site/LICENSE-template`).

The Microsoft, Azure and Google Cloud logos in `site/src/logos` belong to their owners and only mark the certifications
they issued.
