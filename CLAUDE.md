# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `pnpm dev`: Astro dev server. Also records missing aspect ratios on start and on save
- `pnpm build`: `pnpm test`, `astro build`, `pnpm check`
- `pnpm test`: unit tests in `test/`, no network or content needed
- `pnpm check`: the build check against an existing `dist/`
- `pnpm ratios`: add missing aspect ratios and drop unused ones (`--dry` to preview)
- `pnpm resume`: copy the resume PDF into `content/`
- `pnpm preview`, `pnpm format`

There is no type check: `astro check` needs the TypeScript programmatic API, which TypeScript 7
dropped.

Deploys on Vercel. `scripts/vercel-install.sh` clones the private submodule with `GITHUB_TOKEN`.

## Tests and build check

A test or check name states the outcome in plain words ("videos are capped at 1200px without
upscaling"). Each check in `scripts/check-build.mjs` also says why it matters, and its failure says
what to fix. The check exists for mistakes Astro ships without a warning. Assert what must be true of
any content revision, never counts from a particular one.

## Comments

Write a comment only when the code looks wrong or removable and isn't: a browser, library or framework
constraint that a reader could not guess. One or two lines. Don't record what was not done, what was
tried, history, or what the code already says.

## Architecture

Astro 7 + Markdoc, prerendered. Svelte 5 only where a component needs interactivity.

### Content

`content/` is a private git submodule of `.mdoc` files, read by `src/content.config.ts`. All
collections share that one base, so `/${entry.id}` is the URL: `pages` (`*.mdoc`), `works`
(`work/*.mdoc`), `teams` (`work/team/*.yml`, not routed), `projects` (`project/**/*.mdoc`), `notes`
(`note/**/*.mdoc`) and `navigation` (`navigation.yml`). Unknown frontmatter keys are stripped, never
rejected: a schema must not demand a content edit.

- Read `content/docs/CONTEXT.md` first: audience, field vocabulary, markup, voice.
- When editing a `content/**/*.mdoc`, set its frontmatter `updated` to today (`YYYY-MM-DD`).
- Images are `![alt](/cloudinary-id 'caption') {% .span-8 %}`. The leading `/` is required.
- Custom tags: `{% grid %}`, `{% expand %}`, `{% deflist %}`, `{% span %}`.

### Constraints that fail quietly

- Markdoc transforms must be synchronous, or `getHeadings()` returns `[]`.
- `mdoc` must be listed in both `astro.config.mjs` and `uno.config.ts`, or grid classes vanish.
- No `client:` directive inside `<main>`: the island wrapper breaks the `>` selectors that lay out the
  grid.
- UnoCSS reads raw file text: write class names out whole. Words in comments become classes too.
- Every media box takes its `aspect-ratio` from `content/aspect-ratios.json`. There is no default.
- `@markdoc/markdoc` is patched (`patches/`): upstream's `.trim()` in the block-tag rule misreads
  inline tags after long frontmatter.

## Agent skills

### Issue tracker

Issues live as markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical roles, each label string equal to its name. See `docs/agents/triage-labels.md`.

### Domain docs

`content/docs/CONTEXT.md` (private, so it stays out of this public repo) plus `docs/adr/`. See
`docs/agents/domain.md`.
