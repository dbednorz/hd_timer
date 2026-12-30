# Conventions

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

## Versioning

Versions have the format `MAJOR.MINOR.PATCH`, e.g. `1.0.0`. Increase one of the numbers and set the ones after it to 0:

| Number  | When to increase it                                                                              |
| ------- | ------------------------------------------------------------------------------------------------ |
| `MAJOR` | An update breaks something that worked before, e.g. an existing database has to be changed first |
| `MINOR` | A feature was added and everything else still works                                              |
| `PATCH` | Only bugs were fixed or small details changed                                                    |

The version is saved in `app/package.json` and `app/package-lock.json`. This command updates both, run it in `app/` and use `major`, `minor` or `patch`:

```sh
npm version minor --no-git-tag-version
```

The iOS and Android apps have a separate version in `cordova/config.xml`, which has to be changed by hand.
