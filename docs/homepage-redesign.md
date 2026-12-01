# Zigistry homepage redesign

This document describes the redesigned homepage. The programs index (`/programs`) now reuses the same design system and data strategy; navigation, package detail pages, search, profiles, and the graph page remain unchanged.

## 1. Goals and constraints

- Make search the primary action.
- Keep the curated **Recently Released**, **Recently Updated**, and **Most Used** sections.
- Let a developer answer three questions from a card without opening it: _What is this? Is it maintained? How popular is it?_
- Preserve Zigistry branding: existing logo, Zig orange (`--color-zig-*`), existing navbar and footer.
- Stay pragmatic. No UI framework, state library, or data layer was added.

### Current deployment constraint

The project uses `@sveltejs/adapter-static` with `fallback: '404.html'`. Runtime SSR is therefore not available on the current host. The homepage keeps `export const prerender = true` and moves data loading into `+page.server.ts`, so the full HTML is generated at build time and served as static HTML. This is the static equivalent of SSR and gives the same first-paint/SEO result.

If the site later moves to a runtime adapter such as `adapter-cloudflare` or `adapter-node`, the same server load can run per request without changing any component. That is why the data fetching lives in `+page.server.ts` rather than `+page.ts`.

## 2. Page hierarchy

```
Navbar (existing, untouched)
└── Hero
    ├── Eyebrow: "The Zig package registry"
    ├── H1: "Find the right Zig package"
    ├── Supporting sentence
    ├── HeroSearch
    │   ├── Large autofocused combobox
    │   ├── Debounced suggestions (packages)
    │   ├── Keyboard navigation + live region
    │   └── Quick category links
    └── EcosystemStats (packages, programs, categories)
└── Main
    ├── Recently Released (6 cards, "View all releases")
    ├── Recently Updated (6 cards, "View recently updated")
    ├── Most Used (6 cards, "View most used")
    ├── Browse by category
    │   ├── Web (top 3 + link)
    │   ├── GUI (top 3 + link)
    │   └── Games (top 3 + link)
    └── Browse-all call to action (packages / programs)
└── Footer (existing, small touch-target fix only)
```

The previous infinite-scroll block at the bottom of the homepage is removed. Search already has full pagination, and removing the homepage infinite scroll eliminates an unbounded client-side request loop and an unbounded DOM for crawlers.

## 3. Component tree

```
src/routes/+page.svelte
├── src/components/home/HeroSearch.svelte
│   └── src/components/home/LoadingRows.svelte
├── src/components/home/SectionHeader.svelte
├── src/components/home/PackageCard.svelte
├── src/components/home/EmptyState.svelte
├── src/components/home/EcosystemStats.svelte
└── src/components/home/CategoryCard.svelte
```

Supporting modules:

- `src/lib/home.ts` — pure normalization/formatting (`normalizeHomePackage`, `packageHref`, `searchHref`, relative dates, compact counts) plus the runtime suggestion fetch. It is intentionally free of axios/server-only imports so the browser bundle stays small.
- `src/routes/+page.server.ts` — server-side data fetching, parallel requests, release enrichment, error-tolerant fallbacks.

### Data contract

The API's index endpoint returns card data but not release tags. To show a real latest version, the server load enriches the packages that are actually rendered through `/packages/?q=<id>`, deduplicated by package id, capped at six concurrent requests, with a 2.5s timeout per request. Missing detail data degrades to `untagged`; it never fails the page.

The normalized card shape is:

```ts
interface HomePackage {
    id;
    name;
    owner;
    description;
    href;
    avatarUrl;
    stars;
    starsLabel;
    dependents;
    dependentsLabel;
    version;
    versionLabel;
    updatedAt;
    updatedLabel;
    updatedTitle;
}
```

Presentational components receive only this shape, never raw API payloads.

## 4. Rendering strategy

| Area                                       | Strategy                                     | Why                                                           |
| ------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------- |
| Hero copy, headings, cards, category links | **Prerendered HTML**                         | Crawlable, fast first paint, no loading spinner               |
| Curated package sections                   | **Server load at build · prerender**         | Data changes on registry refresh; rebuild/deploy refreshes it |
| Ecosystem counts                           | **Server load at build · prerender**         | Same reason; fetched in parallel with the index               |
| Search suggestions                         | **CSR, on demand**                           | Query-specific, cannot be known at build time                 |
| Theme                                      | **CSR + inline pre-paint script (existing)** | Avoids dark-mode flash; no hydration shift                    |
| Navigation / other pages                   | **Existing behavior**                        | Out of scope                                                  |

Caching:

- `static/_headers` adds `Cache-Control: public, max-age=0, s-maxage=3600, stale-while-revalidate=86400` for `/`.
- External fetches are bounded by timeouts and fail soft, so a registry outage cannot block a deploy.
- The suggestion request is only made after two characters and is aborted when the query changes.

## 5. Accessibility

- One `<h1>`; sections use `<h2>`; package names use `<h3>`.
- `main` landmark with `id="main-content"` and a skip link.
- Search is a real `<form role="search">` with a visible label for assistive tech.
- Combobox pattern:
    - `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`
    - `aria-controls` and `aria-activedescendant`
    - `ArrowUp` / `ArrowDown` / `Enter` / `Escape`
    - Options are real links with `role="option"` and `aria-selected`
    - A polite live region announces loading, result count, and the no-results state
- Every interactive element has a visible `focus-visible` ring using the Zig accent.
- Card links stretch over the card, so the whole card is clickable without nesting interactive elements.
- Icons are `aria-hidden`; decorative avatars use `alt=""`.
- Empty and loading states are real components, not blank containers.
- The global reduced-motion rule already disables animations/transitions.
- Footer links received a minimal `min-h-6` touch-target fix to pass the mobile target-size audit on all pages.

## 6. Dark mode and responsive design

- Dark mode continues to use the existing `.dark` class contract and `dark:` variants. No new theme system.
- The inline script in `app.html` still applies the saved/system theme before paint.
- Cards, borders, focus rings, and hover states are defined for both themes.
- Mobile-first layout:
    - One-column cards on small screens.
    - Two columns from `sm`, three from `xl`.
    - Category cards stack on mobile and become three columns at `md`.
    - The hero search remains full width; the submit button stays usable at 390px.
    - All cards use fixed avatar dimensions and line clamps to prevent layout shift.
- No horizontal overflow at 390px (`scrollWidth === innerWidth`).

## 7. Performance and SEO checklist

### Performance

- [x] Prerendered HTML; no home-page API waterfall at runtime.
- [x] All independent server requests started with `Promise.all`.
- [x] Detail enrichment deduplicated and concurrency-capped.
- [x] No infinite scroll on the homepage.
- [x] Avatars: `loading="lazy"`, `decoding="async"`, `fetchpriority="low"`, explicit width/height.
- [x] No web fonts; system font stack.
- [x] Preconnect hints for the registry API, GitHub avatars, and Codeberg avatars already exist in `app.html`.
- [x] Search suggestions debounced and aborted on new input.
- [x] Static root cache policy added in `static/_headers`.
- [x] Mobile Lighthouse: Performance 100, Accessibility 100, Best Practices 100, SEO 100; LCP 1.1s, CLS 0, TBT 50ms.
- [x] Desktop Lighthouse: Performance 100, Accessibility 100, Best Practices 100, SEO 100; LCP 0.3s, CLS 0, TBT 0ms.
- [x] Verified with a local production preview (`npm run build` + `npm run preview`).

### SEO

- [x] Server-rendered `<title>` and meta description.
- [x] Canonical URL.
- [x] Open Graph title/description/URL.
- [x] Twitter title/description.
- [x] Package names are real `<a href="/packages/...">` links in the initial HTML.
- [x] Section links are crawlable.
- [x] Existing `WebSite` / `SearchAction` JSON-LD remains in `app.html`.
- [x] No `window.location` in metadata.
- [x] Lighthouse SEO: 100.

## 8. Acceptance criteria

The redesign is complete when:

1. Search is the visually dominant hero element and is focused on desktop load.
2. Typing two or more characters shows package suggestions; arrow keys, Enter, and Escape work.
3. Submitting search lands on the existing search page with the expected hash parameters.
4. The three curated sections render server-side with at least six cards each when the API returns data.
5. Each card shows name, owner, description, latest version (or `untagged`), last update time, and stars; dependents appear when non-zero.
6. Category cards and all "View all" links navigate to the existing search routes.
7. No other page layout or behavior is changed.
8. Dark and light themes both pass contrast and focus-state review.
9. Mobile layout has no horizontal scroll at 390px.
10. Lighthouse mobile: Performance, Accessibility, Best Practices, and SEO all ≥ 90.
11. `npm run build` completes and the homepage is present in the generated static output.
12. Empty API results render the `EmptyState` component instead of a broken section.
13. Header, main content, and footer left/right edges share the same `.site-container` coordinates at every viewport width.

## 9. Verification commands

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
npx lighthouse http://127.0.0.1:4173/ --only-categories=performance,accessibility,best-practices,seo
```

Note: `npm run check` currently reports pre-existing strict-JS errors in `src/lib/api.js`, `search-share.js`, `InfiniteScroll.svelte`, and `PackageProgramDisplay.svelte`. None of the home redesign files appear in that report. These are unrelated to the homepage work.

## 10. Horizontal alignment contract

The header, main content, and footer share one horizontal grid. It is defined once in `src/routes/layout.css`:

```css
:root {
    --site-container-max-width: 80rem;
    --site-gutter: clamp(1rem, 4vw, 2rem);
}

@layer components {
    .site-container {
        box-sizing: border-box;
        width: 100%;
        max-width: var(--site-container-max-width);
        margin-inline: auto;
        padding-inline: var(--site-gutter);
    }
}

html {
    /* Reserve the scrollbar track so short/long pages do not shift. */
    scrollbar-gutter: stable;
}
```

The class is named `.site-container` rather than `.container` on purpose: Tailwind ships a built-in `.container` utility with its own max-widths, and the two would silently fight.

Required structure:

```svelte
<header class="site-header">
    <div class="site-container header-inner">
        <!-- header content -->
    </div>
</header>

<main>
    <div class="site-container">
        <!-- main content -->
    </div>
</main>

<footer class="site-footer">
    <div class="site-container footer-inner">
        <!-- footer content -->
    </div>
</footer>
```

Rules:

- The header, main, and footer may be full-bleed and own their background, border, and vertical padding.
- Their direct children must not add horizontal padding, margin, or offsets. All horizontal spacing comes from `--site-gutter` inside `.site-container`.
- Narrower regions (the hero, for example) stay inside `.site-container` and cap themselves with `max-w-*`; they do not introduce a second gutter.
- Full-bleed sections inside `main` (such as the hero background band) must wrap their content in their own `.site-container`. The homepage uses this for the hero:

    ```svelte
    <div class="full-bleed-hero">
        <div class="site-container">
            <section class="mx-auto max-w-4xl ...">...</section>
        </div>
    </div>
    ```

- `box-sizing: border-box` is applied globally by Tailwind Preflight and repeated on `.site-container` so the max-width includes the gutters.

Verified edges in the production build:

| Viewport | Content left | Content right |
| -------- | ------------ | ------------- |
| 390px    | 16px         | 374px         |
| 768px    | 30.72px      | 727.28px      |
| 1024px   | 32px         | 982px         |
| 1440px   | 107px        | 1323px        |
| 1920px   | 347px        | 1563px        |

At every width the header controls, section headings, package grid, and footer links report the same left and right coordinates (0px spread).

### Quick test

1. Open the page in DevTools at a desktop width.
2. Inspect the header's inner container and draw a vertical ruler on the left edge of the logo (or right edge of the theme toggle).
3. Scroll to the package cards and the footer — their edges must remain exactly on the ruler.
4. Repeat at 390px: the logo, cards, and footer all start at 16px and end at 374px.

Or check every container in the console:

```js
[...document.querySelectorAll('.site-container')].map((el) => {
    const { left, right, width } = el.getBoundingClientRect();
    return { left, right, width };
});
```

Every entry must have identical `left` and `right`.
