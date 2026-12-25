# Dhruv — Data Engineer & Data Analyst portfolio

Next.js (App Router, TypeScript) site styled strictly from `design.md` (Databricks-inspired):
DM Sans + DM Mono, square red/navy buttons, white / warm / navy band rhythm.

## Run it
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to ./out (host on GitHub Pages, Vercel, Netlify)
```

## Where to edit
- `data/projects.ts` — your GitHub projects. Six real projects drafted from github.com/swiftcynic. Each gets its own page at `/projects/<slug>`.
- `data/site.ts` — name, links, tools strip, stats, skills, writing, FAQ. Lines marked `PLACEHOLDER` are guesses.
- `app/globals.css` — design tokens from design.md at the top, then one block per component.
- `components/` — one file per section, in page order: TopNav, Hero, ToolStrip, Projects, Writing, WorldStories (in `world/`), Skills, Contact, Footer.

## Hero

The spiral (`components/MilestoneSpiral.tsx`) is a timeline of data engineering and AI since 1945, drawn as plain SVG with no chart
library. Add or edit milestones in `data/milestones.ts`. The isometric drawings around it are in
`components/SpiralArt.tsx`, and their notes are in `MilestoneSpiral.tsx`. The portrait in the title is in `public/profile/`.

## Equations

Maths is LaTeX, set in Computer Modern with KaTeX and CMU Serif. `components/Tex.tsx` renders it at build time, so import it only
from server components. The Flight School formulas live in `components/flight-school/Algorithms.tsx` and `math.tsx`.

## Writing thumbnails

The 16:9 cards in the Writing section use JPEGs in `public/writing/thumbs/`. Their sources are the HTML/SVG files in
`thumbnails-src/` (navy number-plane style, design.md palette). Edit one, open it in a browser at 1280×720 and screenshot
the `#t` element to regenerate the image.

## RetailIQ animation

Picking a step on the featured card plays a short animation of it. The drawings are in `components/RetailIQScenes.tsx`, the
sentences and example numbers are in `data/retailiq-stages.ts`, and `components/RetailIQFlow.tsx` runs the playback.

## World problems stories

The five stories sit between Writing and Skills. `components/world/WorldStories.tsx` holds the tabs, and each story is one component
beside it (CherryTree, Pockets, Receipts, Dandelions, SakeCups). The drawings are plain SVG and canvas with no chart library. The data and
its sources are in `data/world/`, and only the first story loads with the page.

## Favicon

The icon shows the initials DS, and the S is drawn as a chart line that ends in a data point. `app/icon.svg` is the source, `app/favicon.ico` holds the 16, 32 and 48 pixel
versions for older browsers, and `app/apple-icon.png` is used when somebody saves the site to a phone. Next.js links all three on every page.
