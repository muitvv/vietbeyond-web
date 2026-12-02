# VietBeyond website

Brand introduction site for **VietBeyond** — Vietnamese craft, beyond borders.
Live domain: https://vietbeyond.com (published with GitHub Pages, see `DEPLOY.md`).

Built on the [AstroWind](https://github.com/arthelokyo/astrowind) template (Astro + Tailwind CSS, MIT license — see `LICENSE.md`).

## Commands

| Command         | What it does                              |
| --------------- | ----------------------------------------- |
| `npm install`   | Install dependencies (Node.js >= 22.22.3) |
| `npm run dev`   | Local preview at http://localhost:4321    |
| `npm run build` | Build the static site into `dist/`        |
| `npm run check` | Type check, lint and formatting check     |

## Where to edit

| What                                  | File                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| Homepage text and sections            | `src/pages/index.astro`                                                            |
| Menu, footer, contact email, LLC name | `src/navigation.ts`                                                                |
| Site name, URL, SEO, share image      | `src/config.yaml`                                                                  |
| Brand colors and fonts                | `src/components/CustomStyles.astro`, `astro.config.ts`                             |
| Logo in the header                    | `src/components/Logo.astro`, `src/assets/images/vietbeyond-horizontal-on-aqua.svg` |
| Favicons                              | `src/assets/favicons/`                                                             |
| Privacy page                          | `src/pages/privacy.md`                                                             |

## Brand rules

- Name: always **VietBeyond** (one word, capital V and B). Use ™, never ®, until the trademark is registered.
- Colors (aqua palette, logo approved 2026-12-02): Aqua Splash `#85CED1` (hero and large backgrounds), Aqua `#1F9AA6` (logo and decoration only, never small text), Deep Aqua `#14707A` (buttons, links, taglines), Deep Sea `#1E4A55` (headings, logo wordmark), Mist `#EEF7F7` (page background), Ink `#262322` (body text).
- Fonts: Cormorant Garamond (headings), Be Vietnam Pro (text). The logo wordmark is Be Vietnam Pro 700 with softly rounded corners, already converted to outlines.
- Only true statements: no claims such as handmade, fair trade, eco-friendly, certifications, reviews or partner counts unless they are true and documented.
