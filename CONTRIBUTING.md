# Contributing to Zigistry

Thanks for taking the time to help Zigistry. Zigistry is the community index of
Zig libraries and programs, and it only stays useful because people like you add
repositories, report broken data, and improve the site.

This guide covers the practical side of contributing. For a quick start, see the
[README](README.md).

## Ways to contribute

- **Add a repository to the registry.** Add the `zig-package` topic to a Zig
  library, or the `zig` topic to a Zig application/program on GitHub or Codeberg.
  The indexer picks it up automatically. See the [help page](https://zigistry.dev/help)
  for the full walkthrough.
- **Report a bug** by opening an issue with reproduction steps.
- **Request a feature** by opening an issue describing the problem it solves.
- **Send a pull request** for fixes, accessibility improvements, design work, or
  documentation. Small, focused PRs are the easiest to review.

## Development setup

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer (or [Bun](https://bun.sh/); CI uses
  Bun to install and build)
- npm, which ships with Node.js

### Install and run

```sh
git clone https://github.com/zigistry/zigistry.git
cd zigistry
npm install
npm run dev
```

The dev server prints the local URL (usually `http://localhost:5173`).

### API endpoint

The site talks to a separate Zigistry API. By default it uses
`https://api.zigistry.dev` (see `src/lib/api.js`). To point at a local backend,
create a `.env` file:

```sh
VITE_API_BASE_URL=http://localhost:7860
```

`VITE_API_BASE_URL` is read at build time, so restart the dev server after
changing it.

### Scripts

| Command              | Description                                         |
| -------------------- | --------------------------------------------------- |
| `npm run dev`        | Start the development server                        |
| `npm run build`      | Build the static production bundle                  |
| `npm run preview`    | Preview the production build locally                |
| `npm run check`      | Run Svelte and TypeScript type checking             |
| `npm run lint`       | Check formatting with Prettier and lint with ESLint |
| `npm run format`     | Format the codebase with Prettier                   |
| `npm test`           | Run the Vitest suite once                           |
| `npm run test:watch` | Re-run tests on change                              |

Before opening a pull request, `npm run check`, `npm run lint`, and `npm test`
must pass.
Running `npm run build` is also a good sanity check when you touch data loading,
since most pages are prerendered at build time.

## Project structure

Zigistry is a [SvelteKit](https://svelte.dev/docs/kit) app built with Svelte 5
runes and Tailwind CSS v4. It is deployed as a static site to Cloudflare Pages.

```text
src/
  components/          Shared UI (cards, badges, sidebar, infinite scroll)
  components/home/     Homepage/programs design-system components
  lib/
    api.js             API base URL and shared API helpers
    home.ts            Record hrefs, normalization, search suggestions
  routes/              SvelteKit routes (pages, layouts, data loads)
    packages/          Package index, detail, and version pages
    programs/          Program index, detail, and version pages
    search/            Search results page
    profiles/          Owner profiles
    graph/ about/ help/ Static informational pages
  app.html             HTML shell
static/                Static assets served as-is
docs/                  Design and architecture notes
cloudflare/build/      Build output consumed by Cloudflare Pages
```

## How the app fetches data

- Pages that render registry data are **prerendered at build time** with
  `@sveltejs/adapter-static`. Their `load` functions run during `npm run build`,
  so a broken API call affects the build, not the end user's runtime.
- Server loads (`+page.server.ts`) request independent endpoints in parallel and
  **fail soft**: a timeout or non-OK response degrades to an empty section
  instead of failing the build. Keep that behavior when adding data.
- Detail requests are deduplicated and run through a small bounded worker pool so
  builds stay polite to the API.
- Shared normalization lives in `src/lib/home.ts`. If you add a new record kind,
  extend the helpers there instead of duplicating URL or formatting logic.
- `getApiBaseUrl()` in `src/lib/api.js` is the single source of truth for the API
  base URL.

## Conventions

### Code style

- Use the `@` alias for imports from `src/` (`import Card from '@/components/Card.svelte'`)
  and `$lib` for library modules.
- Use Svelte 5 syntax: runes (`$state`, `$derived`, `$props`, `$effect`) and
  snippets. Do not introduce Svelte 4 stores/reactive statements in new code.
- Use TypeScript in new files. Type API payloads and exported helpers.
- Style with Tailwind utility classes and the existing `zig` color palette.
  Support both light and dark mode (`dark:` variants). Avoid hard-coded colors
  and inline styles.
- Keep components accessible: label inputs, give icon-only buttons an
  accessible name, preserve keyboard navigation, and respect `prefers-reduced-motion`
  where relevant.
- Keep SvelteKit route conventions intact (`+page.svelte`, `+page.server.ts`,
  `./$types`, etc.).
- Prefer small, composable components over large monolithic pages.

### Formatting

Prettier owns formatting (`npm run format`). The config uses 4-space indentation,
single quotes, no trailing commas, and a 100-character print width, plus the
Svelte and Tailwind plugins. ESLint covers correctness and Svelte-specific rules.
Do not reformat unrelated files in the same PR.

### File and naming conventions

- Svelte components: `PascalCase.svelte`.
- TypeScript/JavaScript modules: `kebab-case.ts` or `camelCase` exports as used
  in `src/lib`.
- Route files follow SvelteKit conventions.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(optional scope): <short description>
```

Common types:

- `feat` — a new feature
- `fix` — a bug fix
- `refactor` — a change that neither fixes a bug nor adds a feature
- `docs` — documentation only
- `style` — formatting or visual changes with no logic change
- `perf` — performance improvements
- `test` — adding or updating tests
- `chore` — tooling, dependencies, maintenance

Guidelines:

- Use the imperative mood: "add", not "added" or "adds".
- Keep the subject at roughly 50–72 characters and do not end it with a period.
- Add a body when the change needs context. Explain **what** and **why**.
- Keep commits atomic: one logical change per commit, with related code, docs,
  and tests together.

Examples:

```text
feat(search): add sorting by last updated
fix(api): handle missing avatar URLs
refactor: move components to PascalCase filenames
docs: document local development setup
```

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make your change, keeping it focused on one problem.
3. Run `npm run check`, `npm run lint`, and `npm test`; run `npm run build` if
   you touched data loading or routing.
4. Include a screenshot or short recording for visual changes, in both light and
   dark mode.
5. Describe the motivation and the approach in the PR body, and link related
   issues.

Maintainers may ask for changes or suggest splitting a PR. Please keep the
discussion constructive; review is a collaboration, not a gate.

## Reporting bugs

A useful bug report includes:

- What you expected and what actually happened
- Steps to reproduce, including the URL or route
- Browser, OS, and whether you were in light or dark mode
- Console errors or network failures, if any
- A screenshot or recording for visual bugs

For data problems (wrong stars, missing repository, bad release tag), include the
repository URL and mention that the registry data comes from the indexer.

## Code of conduct

Zigistry follows the [Zig Code of Conduct](https://ziglang.org/code-of-conduct/).
Be respectful, assume good intent, and keep discussions about the code.
