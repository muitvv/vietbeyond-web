# VietBeyond — đọc trước

Kho này chứa trang giới thiệu thương hiệu VietBeyond — đồ thủ công Việt Nam cho nhà ở, bán ra thế giới — tại https://vietbeyond.com, dựng bằng Astro + AstroWind và xuất bản qua GitHub Pages.

Khi có mâu thuẫn, các quy tắc VietBeyond trong phần này được ưu tiên hơn hướng dẫn AstroWind bên dưới.

## Cách làm việc

- Làm trên nhánh `devin/<tên-ngắn>` và mở pull request vào `main`. Không đẩy thẳng lên `main`, không tự gộp pull request; chủ kho sẽ gộp. Khi `main` thay đổi, website thật được cập nhật sau 1–2 phút.
- Trước khi mở pull request, phải chạy thành công `npm ci`, `npm run build` và `npm run check`.
- Trong pull request, ghi ngắn gọn nội dung đã đổi và đính kèm ảnh chụp phần đã đổi ở độ rộng 1280 px và 375 px.
- Trang chỉ dùng giao diện sáng và blog đang tắt; bỏ qua bước kiểm tra blog và giao diện tối trong phần hướng dẫn AstroWind bên dưới.
- Không đổi `site` hoặc `base` trong `astro.config.ts`, workflow triển khai, `public/CNAME`, cài đặt kho, GitHub Pages, tên miền hoặc DNS.
- Hỏi trước khi thêm thư viện, script bên thứ ba, công cụ đo lường (analytics), cookie hoặc biểu mẫu thu thập thông tin khách hàng.

## Nội dung

- Chữ trên website viết bằng tiếng Anh, với giọng chân thật, ấm áp, tinh tế, không phô trương và không mang vẻ đồ lưu niệm.
- Chỉ viết điều có thật. Không dùng từ “handmade” khi chưa chắc chắn; không bịa đánh giá, số liệu, tên xưởng, chứng nhận hoặc đối tác. Khi thiếu thông tin, để `TODO` và hỏi.
- Không dùng ảnh trên mạng hoặc ảnh AI làm ảnh xưởng hay ảnh sản phẩm thật.
- Không đưa thông tin cá nhân của chủ kho vào mã nguồn hoặc commit. Email công khai là `hello@vietbeyond.com`, đặt trong `src/navigation.ts`. Để `LLC_NAME` trống cho tới khi chủ kho cung cấp tên chính xác như trên giấy tờ.

## Thương hiệu

- Màu sắc trong `src/components/CustomStyles.astro`:
  - Aqua Splash `#85CED1`: nền phần đầu trang.
  - Aqua sẫm `#14707A`: nút và liên kết.
  - Biển sâu `#1E4A55`: tiêu đề và nền tối.
  - Sương `#EEF7F7`: nền trang.
  - Mực `#262322`: chữ nội dung.
  - Aqua tươi `#1F9AA6`: chỉ dùng để trang trí, không dùng cho chữ nhỏ.
- Dùng Cormorant Garamond cho tiêu đề và Be Vietnam Pro cho nội dung.
- Logo, favicon và ảnh chia sẻ liên kết (`src/assets/images/vietbeyond-*.svg`, `src/assets/images/og-vietbeyond.png`, `src/assets/favicons/`) được xuất từ bộ nguồn lưu ngoài kho: không sửa tay, vẽ lại hoặc thêm hiệu ứng. Trên nền Aqua Splash, dùng `vietbeyond-horizontal-on-aqua.svg`; trên nền tối, dùng bản `-reversed`.

# AstroWind Agent Instructions

## Project Overview

AstroWind is a free, open-source website template built with **Astro v7** and **Tailwind CSS v4**. It generates a fully static site optimized for performance, SEO, and accessibility.

**Stack:** Astro v7 | Tailwind CSS v4 | TypeScript 5.9 | MDX | Sharp

## Skills

Before implementing a project-specific task (disabling the blog, Open Graph images, base paths, CMS, deployments, header customisation…), check `.agents/skills/` for an existing skill and follow it.

## Quick Reference

| Command           | Purpose                             |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start dev server at localhost:4321  |
| `npm run build`   | Production build to `./dist/`       |
| `npm run preview` | Preview production build locally    |
| `npm run check`   | Run astro check + ESLint + Prettier |
| `npm run fix`     | Auto-fix ESLint + Prettier issues   |

**Node.js requirement:** >= 22.22.3

## Architecture

### Directory Structure

```
src/
  assets/styles/tailwind.css   # Tailwind v4 config (themes, utilities, plugins)
  components/
    common/        # Shared: Image, Metadata, Analytics, ToggleTheme
    ui/            # Primitives: Button, Form, Headline, Timeline, WidgetWrapper
    widgets/       # Page sections: Hero, Features, Bento, Pricing, Comparison, FAQs, Team, Gallery…
    blog/          # Blog: SinglePost, List, Pagination, Tags
    CustomStyles.astro  # CSS variables for colors and fonts
  content.config.ts    # Content Collections schema (Astro 5+ location)
  data/post/           # Blog posts (.md, .mdx)
  layouts/             # Layout.astro, PageLayout.astro, MarkdownLayout.astro
  pages/               # File-based routing
  utils/               # blog.ts, images.ts, permalinks.ts, frontmatter.ts
  config.yaml          # Site configuration (loaded as virtual module)
  navigation.ts        # Navigation structure
  types.d.ts           # TypeScript type definitions
vendor/integration/    # Custom Astro integration for config loading
```

### Path Aliases

Use `~/` to import from `src/`:

```typescript
import Image from '~/components/common/Image.astro';
import { SITE } from 'astrowind:config';
```

### Configuration System

Site config lives in `src/config.yaml` and is loaded as a Vite virtual module `astrowind:config` by the custom integration in `vendor/integration/`. Exports: `SITE`, `I18N`, `METADATA`, `APP_BLOG`, `UI`, `ANALYTICS`.

## Tailwind CSS v4

Configuration is CSS-first in `src/assets/styles/tailwind.css`:

- **Theme tokens:** `@theme { --color-primary: var(--aw-color-primary); ... }`
- **Custom utilities:** `@utility bg-page { ... }`
- **Dark mode:** Class-based via `@variant dark (&:where(.dark, .dark *))`
- **Plugins:** `@plugin "@tailwindcss/typography"`
- **Custom variant:** `@custom-variant intersect (&:not([no-intersect]))`

CSS variables for colors/fonts are defined in `src/components/CustomStyles.astro` with light/dark theme variants.

The Vite plugin `@tailwindcss/vite` is configured in `astro.config.ts` (not as an Astro integration).

### Class Merging

Components use `twMerge` from `tailwind-merge` v3 for conditional class composition.

## Content Collections

Defined in `src/content.config.ts` using Astro's Content Layer API with `glob()` loader. Posts are in `src/data/post/` as `.md` or `.mdx` files.

Post frontmatter: `title` (required), `publishDate`, `updateDate`, `draft`, `excerpt`, `image`, `category`, `tags`, `author`, `metadata`.

## Component Patterns

- Props extend interfaces from `~/types`
- Use `class:list` for conditional classes
- Use `twMerge()` when accepting className overrides
- Use named slots for layout composition
- Widget components accept standardized props (see `~/types`)

## Image Handling

`src/components/common/Image.astro` supports:

- Local images via `astro:assets` (optimized by Sharp)
- Remote images via Unpic CDN
- Allowed domains (for providers Unpic can't detect, processed by Sharp): `cdn.pixabay.com`

Hero images use `loading="eager"` and `fetchpriority="high"`.

## Fonts

Fonts are handled by Astro's native **Fonts API**, configured in `astro.config.ts` under the `fonts` key (provider, family, `cssVariable`) and injected via the `<Font />` component in `src/layouts/Layout.astro`. Astro self-hosts, subsets, preloads, and generates metric-adjusted fallbacks. To change the typeface, edit the `fonts` entry and point `--aw-font-*` in `CustomStyles.astro` at the new `cssVariable`.

## Third-party Scripts (Partytown)

`@astrojs/partytown` is wired as an **opt-in** in `astro.config.ts`, gated behind `const hasExternalScripts = false`. Set it to `true` to offload third-party scripts (e.g. Google Analytics via `analytics.vendors.googleAnalytics.partytown`) to a web worker. It is disabled by default so the base template ships no external scripts.

## Content Security Policy

Astro's native CSP is intentionally **not** enabled in this version: it is incompatible with `<ClientRouter />` view transitions (shipped on by default) and would break the arbitrary third-party scripts a template user typically adds. CSP is deferred to AstroWind v2, where the component model (and optional SSR) make it clean and opt-in.

## Verification Checklist

After changes, always verify:

1. `npm run build` succeeds
2. `npm run check` passes (astro check + ESLint + Prettier)
3. Visual check in browser: homepage, blog, dark mode, mobile menu
4. Structured data describes the site it is on: the `WebSite` / `Organization` block in `src/pages/index.astro` is built only from `config.yaml`; anything you add there must be true for your site
