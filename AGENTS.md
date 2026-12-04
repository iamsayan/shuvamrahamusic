# AGENTS.md

Guidance for AI coding agents (and humans) working in this repository. Read this fully before making changes.

---

## 🧠 Project Overview

**Shuvam Raha Music** is the marketing and enrolment website for Shuvam Raha's online and offline 1-on-1 guitar coaching. It covers:

* A landing page and a **Guitar Classes** hub (programs, curriculum, pricing, FAQs, reviews)
* **Enrolment and checkout** through Razorpay, plus a **payment history** lookup
* A **blog** with categories, tags, search and pagination
* Media galleries (**photos, videos, audios**), **tutorials** (downloadable practice sheets), **my gears**, **performance highlights**, **biography** and a **storefront**
* **Contact** form and policy pages (privacy, terms, refund)

All content is managed in a headless **Cockpit CMS** and fetched server-side. Pages are cached with Next.js Cache Components and revalidated by CMS webhooks.

---

## ⚙️ Tech Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16, App Router, `cacheComponents: true`, `reactCompiler: true`, `partialPrefetching: true` |
| UI runtime | React 19.2 (uses `use()`, context-as-provider `<Context value>`, `useActionState`) |
| Language | TypeScript, `strict` mode |
| Styling | Tailwind CSS v4 (CSS-first config in `globals.css`), `fluid-tailwindcss`, `tailwind-scrollbar` |
| CMS | Cockpit CMS via the in-house client `src/lib/cockpit.ts` |
| Payments | Razorpay (server SDK + client checkout script) |
| Icons | `react-icons` (mostly `react-icons/lu`, some `fa`/`fa6`) |
| Dates | `date-fns`, `@date-fns/tz` |
| Class merging | `classix` + `tailwind-merge`, wrapped by `cn()` |
| Misc | `@bprogress/next` (route progress bar), `@next/third-parties` (GTM), `react-intersection-observer`, `react-phone-number-input` |
| Node | v22 (see `.nvmrc`) |

---

## 🛠️ Commands

```bash
npm install          # install deps (postinstall disables Next telemetry)
npm run dev          # start dev server on http://localhost:3000
npm run build        # production build; also type-checks
npm run start        # serve the production build
npm run lint         # ESLint (next core-web-vitals + typescript)
npm run lint:fix     # ESLint with --fix
npx tsc --noEmit     # quick type-check without building
npx prettier --write <files>   # format (sorts imports and Tailwind classes)
```

There is no test suite. Validate changes with `npx tsc --noEmit`, `npm run lint`, and a manual check in the browser (mobile and desktop widths, dark and light themes).

---

## 📁 Project Structure

All source lives under `src/`. The `@/*` path alias resolves to `./src/*` first, then `./*` (so `@/public/logo.png` also works).

```
src/
├── app/
│   ├── layout.tsx              # Root layout: fonts, metadata, theme script, GTM, Providers, Header/Footer
│   ├── providers.tsx           # Client context: useSiteSettings(), usePricingPlans(), progress bar
│   ├── page.tsx                # Landing page
│   ├── not-found.tsx
│   ├── robots.ts / sitemap.ts  # SEO routes
│   ├── globals.css             # Tailwind v4 config, theme tokens, @utility classes, keyframes
│   ├── (pages)/                # Route group for all content pages (no URL segment)
│   │   ├── blog/               # /blog, /blog/[slug], /blog/category/[slug], /blog/tag/[slug]
│   │   ├── guitar-classes-with-shuvam/   # hub, /enroll, /payment-history
│   │   └── audios, biography, contact, my-gears, performance-highlights,
│   │       photos, privacy-policy, refund-policy, storefront,
│   │       terms-of-service, tutorials, videos
│   ├── actions/                # Server Actions ('use server'): blog-search, enrollments, form, razorpay
│   └── api/
│       ├── draft/              # Enable/disable Next.js Draft Mode for CMS previews
│       └── webhooks/
│           ├── razorpay/       # Payment webhook (HMAC-verified)
│           └── revalidate/     # Cockpit webhook → revalidateTag(model)
├── components/                 # Reusable UI. `*-client.tsx` = interactive client counterpart of a page
├── hooks/                      # use-country, use-region (INR vs USD), use-live-preview (CMS preview)
├── lib/
│   ├── cockpit.ts              # Generic Cockpit API client class + CMS types
│   ├── client.ts               # Configured Cockpit singleton (import this, not cockpit.ts)
│   ├── data.ts                 # Cached data fetchers (settings, pricing, gears, tutorials, gallery…)
│   ├── blog-data.ts            # Cached blog fetchers (server only)
│   ├── blog-shared.ts          # Blog helpers/types safe for client and server
│   ├── schema.ts               # JSON-LD builders (SCHEMA.webSite(), .breadcrumb(), .webPage()…)
│   ├── theme.ts                # Theme storage key + no-flash init script
│   ├── utils.ts                # cn(), formatDate(), formatSchemaDate(), normalizeUrl(), currency helpers
│   └── guitar-data.ts, reviews.ts, load-razorpay.ts
└── types/index.ts              # Shared CMS/domain types (extend Entity / TreeEntity / SingletonEntity)
public/                         # Static images, logo, humans.txt
```

There is **no** `/services` folder: external API logic lives in `src/lib`. Do not create new top-level folders without a strong reason.

---

## 🏗️ Architecture & Data Flow

### Fetching content

1. **All CMS access goes through `src/lib/client.ts`** (the configured `CockpitClient` singleton). Never call `fetch` against the CMS directly from a page or component.
2. **Fetchers live in `src/lib/data.ts` or `src/lib/blog-data.ts`** and follow this exact pattern:

   ```ts
   export async function getThings(): Promise<Thing[]> {
     'use cache';
     cacheLife('weeks');
     cacheTag('things'); // MUST match the Cockpit model name
     return cockpit.listContentItems<Thing[]>('things');
   }
   ```

   * The `cacheTag` **must equal the Cockpit model name**: the revalidate webhook calls `revalidateTag(<model>)`. Add extra granular tags where useful (e.g. `post-${slug}`, `category-${slug}`).
   * Use `cacheLife('weeks')` for CMS content unless there is a reason to differ.
3. **Pages (Server Components) call fetchers**, wrap them in `try/catch` so a CMS outage degrades gracefully, then pass plain data to a `*-client.tsx` component as `initialItems` / props.
4. **Do not fetch inside deeply nested components.** Fetch at the page/layout level and pass data down.

### Site settings & pricing (global data)

`RootLayout` starts `getSettings()` and `getPricingPlans()` **without awaiting** and passes the promises into `<Providers>`. Client components read them with:

```ts
import { usePricingPlans, useSiteSettings } from '@/app/providers';

const settings = useSiteSettings();   // suspends via React use()
const plans = usePricingPlans();
```

Always use these hooks for settings/pricing in client components; do not refetch them or thread separate promises through props.

### Cache revalidation, drafts and live preview

* `POST/GET /api/webhooks/revalidate` – Cockpit calls this on save; it resolves the model name from the payload and calls `revalidateTag(model, 'max')`. Protected by `REVALIDATE_SECRET`.
* `/api/draft?secret=…&route=/path` enables Draft Mode (validated by `PREVIEW_SECRET`, redirect target restricted to local paths). `/api/draft/disable` turns it off. Blog post pages check `draftMode()`.
* `useLivePreview(initialData, model, mapFn?)` lets client components accept live `postMessage` updates when rendered inside the Cockpit editor iframe; outside an iframe it is a pass-through. Use it in new `*-client.tsx` listings that render CMS content.

### Forms & mutations

* Mutations are **Server Actions** in `src/app/actions/*.ts` with `'use server'` at the top.
* Validate every field server-side, trim/sanitize strings, and return a typed state object (see `ContactFormState` in `actions/form.ts`: `{ success, message, errors }`). Pair with `useActionState` on the client.
* The contact form uses a `_honeypot` field for spam: keep that pattern for any new public form.

### Payments (Razorpay)

* Orders are created server-side in `actions/razorpay.ts`; the checkout script is loaded lazily on the client with `lib/load-razorpay.ts`.
* Payment confirmation is trusted **only** from `api/webhooks/razorpay`, which verifies the `x-razorpay-signature` HMAC against the raw body. Never mark a payment as successful based on client-side data alone.
* Pricing is region-aware: `useRegion()` returns `'IN'` (INR) or `'GLOBAL'` (USD) and syncs across hook instances. Use `formatCurrency()` / `getCurrencySymbol()` from `lib/utils.ts` for display.

---

## 🧾 Coding Guidelines

### General

* Always use **TypeScript** with proper types. Avoid `any`; prefer types from `@/types` or `@/lib/client`.
* New CMS types go in `src/types/index.ts` and extend `Entity`, `TreeEntity` or `SingletonEntity`.
* Prefer **functional components** and keep them **small and reusable**.
* Follow existing naming: files are `kebab-case.tsx`, components are `PascalCase`, hooks are `use-*.ts` exporting `useXxx`.
* Default-export components; named-export hooks, helpers and types.
* Avoid unnecessary abstraction; reuse an existing helper before writing a new one.

### Server vs Client Components

* **Server Components by default.** Pages in `app/` stay server components and own data fetching, `metadata` and JSON-LD.
* Add `'use client'` only when you need state, effects, browser APIs or event handlers. Put that logic in a `*-client.tsx` component and keep the page itself on the server.
* Keep client bundles small: don't import server-only modules (`lib/data.ts`, `lib/blog-data.ts`, `lib/client.ts` with secrets) into client components. Use `lib/blog-shared.ts` for code needed on both sides.
* Use `next/dynamic` for heavy, below-the-fold client widgets.

### React Compiler

* The React Compiler is enabled. **Do not** add `useMemo`, `useCallback` or `React.memo`.
* For scroll/resize/pointer handlers, only call `setState` when the value actually changes, to avoid render storms.

### Formatting

* Prettier config: single quotes, `trailingComma: "es5"`, import sorting and Tailwind class sorting.
* Import order (enforced by the Prettier plugin): `react` → `next/*` → `@/…` → third-party, each group separated by a blank line.

---

## 🎨 Styling & Design System

### Rules

* **Tailwind CSS only.** All design tokens, custom utilities and keyframes live in `src/app/globals.css`. Do not add new CSS/SCSS files or CSS modules.
* Avoid inline `style={{}}`; it is acceptable only for truly dynamic values (e.g. per-item `animationDelay`).
* Use `cn()` from `@/lib/utils` to compose conditional classes.
* **Mobile-first**: base classes target mobile, then layer `sm:` / `md:` / `lg:` / `xl:`.
* Follow the **liquid glass** look: translucent surfaces (`bg-white/5`, `bg-surface-card/85`), `backdrop-blur-*`, hairline borders (`border-white/10`), large radii (`rounded-2xl` → `rounded-[2.5rem]`), and cyan/blue/indigo/violet glows.

### Width & spacing consistency

* Use the **`site-container`** utility (`mx-auto w-full max-w-400 px-5 md:px-12 lg:px-20`) for page-width content so every section lines up with the header and footer.
* Wrap content pages in **`<PageLayout>`** (`src/components/page-layout.tsx`). It provides breadcrumbs, the `h1`, subtitle, the glass card (`variant="card"`) or a plain wrapper (`variant="plain"`), and brand endorsements. Prefer its default width; only pass `maxWidth` for narrow reading pages.
* Don't add extra left/right padding inside `site-container` / `PageLayout`; the container already handles horizontal gutters.

### Theme (dark default + light)

* Theme is set on `<html data-theme="dark|light">` by `themeInitScript` before first paint (stored under `srm-theme`, falls back to OS preference). `ThemeToggle` switches it.
* **The palette is remapped in light mode**, so existing utilities work in both themes:
  * `white` is the "ink" colour: `text-white`, `bg-white/5`, `border-white/10` become dark-on-light automatically.
  * The `gray-*` scale and accent scales are mirrored for contrast.
  * Use **`text-fixed-white`** for text on coloured buttons, gradients, images or video overlays that must stay white in both themes (or wrap the overlay in `data-theme="dark"`).
* Semantic tokens: `bg-background`, `bg-background-deep`, `text-foreground`, `bg-surface`, `bg-surface-raised`, `bg-surface-hover`, `bg-surface-card`, `border-border`, `text-muted`, `text-secondary`, `text-accent`.
* `dark:` and `light:` custom variants exist for the rare case where remapping is not enough.
* Always check new UI in **both** themes.

### Reusable utilities (from `globals.css`)

| Utility | Use for |
| --- | --- |
| `site-container` | Page-width wrapper |
| `btn-primary` / `btn-secondary` | Primary gradient CTA / glass secondary button |
| `badge-trust` / `badge-amber` / `badge-success` | Pill badges (style a child `span` and `svg`) |
| `section-title` / `section-subtitle` | Section headings on landing-style pages |
| `font-heading` / `font-body` | Outfit font families |
| `animate-in-*`, float/marquee keyframes | Staggered entrances and marquees |

### Images & icons

* CMS images: use **`<CockpitImage asset={…} preset="…" />`** (`src/components/cockpit-image.tsx`). It handles Cockpit presets (see `ImagePreset` in `@/types`), lazy loading and placeholders.
* Static images: `next/image` with imports from `@/public/...`. Remote images are only allowed from `**.shuvamrahamusic.com` (`next.config.ts`).
* YouTube: use `<YouTubeFacade>` instead of raw iframes.
* Icons: `react-icons`, preferring the Lucide set (`react-icons/lu`).

---

## 🎯 SEO Rules

Every page must ship:

1. **Metadata**: static `export const metadata` or `generateMetadata()` for dynamic routes, with `title` (the root template appends ` - Shuvam Raha Music`), `description`, `alternates.canonical`, `openGraph` and `twitter`.
2. **JSON-LD** via `<JsonLd schema={…} />` using builders from `SCHEMA` in `@/lib/schema` (at minimum `SCHEMA.webSite()`, `SCHEMA.breadcrumb(path)` and `SCHEMA.webPage({...})` inside an `@graph`).
3. **Semantic HTML**: one `h1` per page (`PageLayout` renders it), `nav`, `main`, `section`, `article` where appropriate; descriptive `alt` text.
4. **Sitemap**: add new static routes to `src/app/sitemap.ts`.
5. **Redirects**: when a URL changes, add a permanent redirect in `next.config.ts` (`redirects()`); legacy WordPress URLs are already mapped there.
6. Dynamic routes should provide `generateStaticParams()` (see the blog routes).

Breadcrumb labels for new segments go in `segmentNames` in `page-layout.tsx` and the matching map in `lib/schema.ts`.

---

## 🔐 Security Rules

* **Secrets stay server-side.** Only `NEXT_PUBLIC_*` variables may be read in client code. Never hard-code keys, tokens or API URLs: read them from `process.env`.
* Never commit `.env*` files or paste real secret values into code, docs, commits or logs.
* **Validate and sanitize** all input in Server Actions and route handlers (trim strings, check types/required fields, reject unexpected values).
* **Verify webhooks**: Razorpay via HMAC signature on the raw body; revalidate and draft routes via their shared secrets.
* Restrict redirects to local paths (see `api/draft/route.ts`).
* Escape output: rely on React's escaping; use `dangerouslySetInnerHTML` only for trusted, sanitized CMS HTML or JSON-LD.
* Don't log personal data (names, emails, phone numbers, payment details) beyond what is needed to debug.

### Environment variables (names only)

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical site URL (`metadataBase`, sitemap, schema) |
| `NEXT_PUBLIC_API_URL` | public | Cockpit CMS host |
| `API_KEY` | server | Cockpit API key |
| `CONTACT_FORM_TOKEN` | server | Cockpit inbox token for the contact form |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | public | Razorpay key id |
| `RAZORPAY_KEY_SECRET` | server | Razorpay order creation |
| `RAZORPAY_WEBHOOK_SECRET` | server | Razorpay webhook signature check |
| `REVALIDATE_SECRET` | server | Protects the revalidate webhook |
| `PREVIEW_SECRET` | server | Protects Draft Mode activation |
| `NEXT_PUBLIC_GA4_ID` | public | Google Tag Manager / GA4 id (production only) |
| `SERP_API_KEYS`, `SERP_API_DATA_ID` | server | Google reviews fetch |
| `NEXT_PUBLIC_TEST_*` | public | Dev-only prefill values for checkout forms |

---

## ⚡ Performance Rules

* Prefer Server Components and keep client components leaf-level.
* Cache data with `'use cache'` + `cacheLife` + `cacheTag` in fetchers. **Do not** use legacy segment configs (`export const dynamic`, `export const revalidate`) or custom in-memory caches.
* Wrap dynamic/request-time pieces (e.g. reading `searchParams`, `draftMode()`, cookies) in `<Suspense>` so the static shell can still prerender (PPR is the default under `cacheComponents`).
* Lazy-load heavy media (`CockpitImage lazy`, `YouTubeFacade`, `react-intersection-observer`).
* Throttle high-frequency event handlers and avoid unnecessary state updates.
* Don't add dependencies for things the existing stack already covers.

---

## 🧩 Recipes

### Add a new content page

1. Create `src/app/(pages)/<route>/page.tsx` as a Server Component.
2. Add a cached fetcher in `src/lib/data.ts` (tag = Cockpit model name) and its type in `src/types/index.ts`.
3. Export `metadata` (or `generateMetadata`) with canonical, Open Graph and Twitter fields.
4. Render `<JsonLd>` with `SCHEMA` builders, then `<PageLayout title subtitle variant>`.
5. Put interactivity in `src/components/<route>-client.tsx` (`'use client'`), receiving data via props and using `useLivePreview` for CMS content.
6. Add the route to `sitemap.ts`, the breadcrumb label maps, and the header/footer menu if needed (menus come from CMS `Settings`).
7. Check mobile + desktop, dark + light, then run `npx tsc --noEmit` and `npm run lint`.

### Add a new CMS-backed collection

1. Create the model in Cockpit and make sure its save webhook points to `/api/webhooks/revalidate`.
2. Add the TypeScript type, then a fetcher with `cacheTag('<model>')`.

### Add a form

1. Server Action in `src/app/actions/` with validation, sanitization, a honeypot field and a typed result state.
2. Client form component using `useActionState`; show field-level errors from `errors`.

---

## 🚫 Do & Don't

### ✅ Do

* Reuse existing components (`PageLayout`, `CockpitImage`, `JsonLd`, `FaqAccordion`, `ReviewCard`, `SectionLoader`, `ShareButtons`, …) and utilities
* Follow the current folder structure and the `page.tsx` + `*-client.tsx` split
* Keep `cacheTag` names in sync with Cockpit model names
* Handle CMS failures gracefully (try/catch with sensible empty fallbacks)
* Test in both themes and at mobile and desktop widths

### ❌ Don't

* Introduce new dependencies without a strong reason
* Rewrite working logic or restyle existing UI unprompted
* Hardcode API URLs, secrets or CMS hosts
* Use `useMemo` / `useCallback` / `React.memo`
* Use `export const dynamic` / `revalidate` route segment configs
* Add new CSS files, CSS modules or inline styles for static values
* Use plain `text-white` on coloured/media backgrounds that must stay white (use `text-fixed-white`)
* Fetch CMS data in deeply nested or client components

---

## 📌 Notes for AI Agents

* Read the relevant guide in `node_modules/next/dist/docs/` before using a Next.js API you are unsure about: this is Next.js 16 and APIs differ from older versions (e.g. `revalidateTag(tag, profile)`, `cacheLife`, `cacheTag`, async `params`/`searchParams`/`draftMode()`).
* Global data is accessed with **`useSiteSettings()`** and **`usePricingPlans()`** from `@/app/providers`.
* Follow existing patterns before introducing new ones; if unsure, find a similar page or component and mirror it.
* Keep changes minimal and focused. Don't reformat unrelated code.
* `README.md` describes the product; this file describes how to work in the code. Update this file when you introduce a new convention.

---

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.
