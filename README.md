# Zigistry

**A place where you can find all the libraries and programs that suit your Zig
lang needs.**

---

## Adding your repo to Zigistry

Either on GitHub or on Codeberg:

Go to your Repository:

Add `zig-package` topic to it, if it is a Zig library. Or Add `zig`
topic to it, if it is a Zig application/program.

## Contribution

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide (setup, project
structure, conventions, and review process).

- Feel free to create a Pull request, mention an issue or suggest any features
  that you want Zigistry should have or improve.
- Keep pull requests focused: one logical change per PR makes review easier.

### Getting started

Zigistry is a SvelteKit app. You will need [Node.js](https://nodejs.org/) and
npm installed.

```sh
git clone https://github.com/zigistry/zigistry.git
cd zigistry
npm install
npm run dev
```

Useful scripts:

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Start the development server           |
| `npm run build`   | Build the production bundle            |
| `npm run preview` | Preview the production build locally   |
| `npm run check`   | Run Svelte/TypeScript type checking    |
| `npm run lint`    | Check formatting and lint the codebase |
| `npm run format`  | Format the codebase with Prettier      |
| `npm test`        | Run the Vitest test suite              |

Before opening a pull request, please make sure `npm run check` and
`npm run lint` pass.

### Conventions

- Use the `@` alias for imports from `src/` instead of long relative paths, for
  example `import Card from '@/components/Card.svelte';`.
- Keep SvelteKit route conventions intact (`+page.svelte`, `+page.ts`,
  `./$types`, etc.).
- Match the existing code style and run `npm run format` before committing.

### Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(optional scope): <short description>
```

Common types:

- `feat` — a new feature
- `fix` — a bug fix
- `refactor` — a code change that neither fixes a bug nor adds a feature
- `docs` — documentation only changes
- `style` — formatting changes with no logic change
- `test` — adding or updating tests
- `chore` — tooling, dependencies, or maintenance

Examples:

```text
feat(search): add sorting by last updated
fix(api): handle missing avatar URLs
refactor: move components to PascalCase filenames
docs: document local development setup
```

Guidelines:

- Use the imperative mood ("add", not "added" or "adds").
- Keep the subject line short (around 50–72 characters) and do not end it with
  a period.
- Add a body when the change needs context: explain **what** and **why**, not
  just how.
- Keep commits atomic: one logical change per commit, with the code and its
  tests/docs together.

## Code of conduct

- Zigistry follows the
  [Zig Code of Conduct](https://ziglang.org/code-of-conduct/)
