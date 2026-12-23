# hd_timer

> Early stage project. This README will grow along with it.

Built with [Svelte](https://svelte.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/) and [Vite](https://vite.dev/).

## Getting started

You need [Node.js](https://nodejs.org/) with npm. After cloning the repository, run:

```sh
npm install
npm run dev
```

| Command           | Description                                 |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Start the development server                |
| `npm run check`   | Type-check Svelte and TypeScript files      |
| `npm run build`   | Type-check and build the project to `dist/` |
| `npm run preview` | Preview the production build locally        |

## Project structure

| Path              | Contents                                  |
| ----------------- | ----------------------------------------- |
| `src/main.ts`     | Entry point, mounts the app               |
| `src/App.svelte`  | Root component                            |
| `src/components/` | Svelte components                         |
| `src/ts/`         | TypeScript modules                        |
| `src/styles/`     | Tailwind CSS setup and design tokens      |
| `public/images/`  | Images, available in the app at `/images` |
| `docs/`           | Project documentation                     |

## Styling

The app is styled with Tailwind CSS classes directly in the components. Tailwind runs as a Vite plugin, so there is no separate config file or build step.

Colors, the font and animations are defined in the `@theme` block in `src/styles/style.css`. Use these tokens (e.g. `bg-accent`, `text-danger`) instead of raw color values. Spacing, font sizes and radii come from the default Tailwind scale.

Icons are SVG files in `public/images/`. They can't read the tokens, so when a color changes, update it in the icons too.

## Commit convention

Every commit follows the same format, so the history is easy to read and search.

### Structure

```text
<type>[(scope)][!]: <brief description>

[detailed description]

[footers]
```

Parts in `<angle brackets>` are required, parts in `[square brackets]` are optional. Do not type the brackets themselves.

- **type**: the kind of change, one of the types listed below.
- **scope**: the file, component or area the change affects, in parentheses, e.g. `(Card.svelte)`.
- **!**: marks a commit that needs special attention, see [below](#drawing-attention-to-a-commit).
- **brief description**: one line saying what was changed.
- **detailed description**: what was wrong or missing, why, and how it was solved.
- **footers**: extra information, such as a reference to an issue.

Separate the first line, the detailed description and the footers with blank lines.

### Types

| Type       | When to use it                                                          |
| ---------- | ----------------------------------------------------------------------- |
| `feat`     | A feature was added                                                     |
| `fix`      | A bug was fixed                                                         |
| `ui`       | UI changes (how the app looks)                                          |
| `ux`       | UX changes (how the app behaves for the user)                           |
| `chore`    | Work that wasn't a top priority but had to be done at some point        |
| `refactor` | Code changes or cleanups that don't change the final product in any way |
| `docs`     | New or updated docs, including code comments such as `TODO` or `FIXME`  |
| `test`     | New tests were added                                                    |
| `misc`     | Everything that doesn't fit any other type                              |

### Example

```text
fix(Card.svelte): Fixed the incorrect display of cards

Due to incorrect styling in Card.svelte the cards were displaying incorrectly on all pages. Changed `text-align` from `left` to `right`

Reference: <issue_id>
```

### Drawing attention to a commit

Put `!` right before the colon when a commit deserves special attention from others, for example because it breaks existing behavior:

```text
fix(Card.svelte)!: Fixed the incorrect display of cards
```
