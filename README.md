# HD Timer

A touchscreen app that shows how long each sausage has been on the roller and keeps a history of sales and losses.

Built with [Svelte](https://svelte.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/) and [Vite](https://vite.dev/).

The repository has two parts:

- [`app/`](app): the app itself, with its server and database. It runs in the browser and works fully.
- [`cordova/`](cordova): a [Cordova](https://cordova.apache.org/) project that packs the app for iOS. It builds and launches, but it [can't use the database yet](#known-problem-no-database).

## Features

- **Timers:** every sausage on the roller has a card with a timer. After 4 hours it turns red and shows a warning.
- **Adding sausages:** the plus card puts a sausage on the roller.
- **Removing sausages:** `Remove` asks if it was a sale or a loss. This can be undone for 5 seconds, then it's saved to the history.
- **Sausages report:** a table and a chart of sales and losses from the last 7 days, or from one of them.
- **Custom sausages:** `Add custom sausage` adds a new sausage to the ones the plus card offers. It gets a placeholder image.
- **Losses:** `Loss` saves up to 5 lost sausages of one kind to the history at once, without putting them on the roller.

## Getting started

You need [Node.js](https://nodejs.org/) 22.13 or newer with npm. After cloning the repository, install the packages and start the app:

```sh
cd app
npm install
npm run dev
```

The repository includes a [database](#database) with 7 sausages to choose from and an empty roller.

Run these commands in `app/`:

| Command           | Description                                     |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Start the development server                    |
| `npm run check`   | Type-check Svelte and TypeScript files          |
| `npm run build`   | Type-check and build the project to `app/dist/` |
| `npm run preview` | Preview the production build locally            |
| `node server.ts`  | Serve the production build without Vite         |

The API works with `npm run dev`, `npm run preview` and `node server.ts`. All three use the same routes from `app/src/db/plugin.ts` and the same database. The files in `app/dist/` don't include the API: on another web server the page opens, but it can't load or save sausages.

### Running the production build

`app/server.ts` serves the files in `app/dist/` and the API at `http://localhost:3000`, only on this device. It needs Node.js 22.18 or newer, because older versions can't run TypeScript files directly. Build the app first, then start the server, both in `app/`:

```sh
npm run build
node server.ts
```

Restart the server after every build, because it reads the list of files in `app/dist/` only when it starts.

## Project structure

| Path                  | Contents                                               |
| --------------------- | ------------------------------------------------------ |
| `app/`                | The app, all `npm` commands for it run here            |
| `app/server.ts`       | Server for the production build                        |
| `app/src/main.ts`     | Entry point, mounts the app                            |
| `app/src/App.svelte`  | Root component                                         |
| `app/src/components/` | Svelte components                                      |
| `app/src/ts/`         | TypeScript modules, `api.ts` sends requests to the API |
| `app/src/db/`         | Database, its structure and the API                    |
| `app/src/styles/`     | Tailwind CSS setup and design tokens                   |
| `app/public/images/`  | Images, available in the app at `/images`              |
| `app/public/fonts/`   | Fonts, available in the app at `/fonts`                |
| `cordova/`            | Cordova project for iOS                                |
| `cordova/config.xml`  | Name, identifier, version and settings of the iOS app  |
| `cordova/www/`        | Copy of `app/dist/` that Cordova puts in the iOS app   |

These folders are created by the tools and aren't in the repository: `node_modules/` in both parts, `app/dist/` and `cordova/platforms/`, which has the Xcode project.

## iOS app

### Building

You need a Mac with [Xcode](https://developer.apple.com/xcode/) and the Cordova command, which `npm install -g cordova` installs. Last checked with Cordova 13.0.0, `cordova-ios` 8.2.0 and Xcode 27.3.

After cloning the repository, install the packages and create the Xcode project:

```sh
cd cordova
npm install
cordova prepare ios
```

Then use these commands in `cordova/`:

| Command               | Description                                |
| --------------------- | ------------------------------------------ |
| `cordova build ios`   | Build the app for the simulator            |
| `cordova emulate ios` | Build the app and open it in the simulator |

### Updating the web files

Cordova doesn't build the Svelte app, it only packs the files from `cordova/www/`. After every change in `app/`, build the app and replace the copy. Run this in `app/`:

```sh
npm run build
rm -rf ../cordova/www
cp -R dist ../cordova/www
```

Don't edit the files in `cordova/www/` by hand, the next copy replaces them.

### Known problem: no database

The iOS app opens, but it can't load or save anything. The API runs in Node.js, and there is no Node.js server inside the iOS app.

Requests such as `/api/roller` don't fail there. Cordova answers every path without a file extension with `index.html` and the status 200, so:

- Loading the roller, the available sausages or the report fails, because the answer is HTML instead of JSON.
- Saving looks successful, although nothing is saved. For example, `Add custom sausage` closes the dialog as if it worked. Don't use the iOS app for real sales until this is fixed.

What is still missing:

1. A place for the data on the device, e.g. a Cordova plugin for SQLite. No plugins are installed yet.
2. A second version of the functions in `app/src/ts/api.ts` that uses this storage instead of `fetch`, with the same checks as `app/src/db/plugin.ts`.
3. Creating the tables from `app/src/db/schema.sql` and adding the available sausages on the first start.
4. Loading `cordova.js` in `index.html` and waiting for the `deviceready` event before using a plugin.

## Database

The app keeps its data in a SQLite database at `app/src/db/hd_timer.db`. The file is part of the repository, so the app works right after cloning. The committed version has the available sausages, but no sausages on the roller and no history.

The app changes this file all the time, so git shows it as modified after the first sale. Keep in mind:

- Don't commit it together with other changes, unless the starting data should change.
- Commands that discard or replace local changes, such as `git restore`, `git reset --hard` and `git stash`, also remove the saved sales. Copy the file outside the repository first.

### Resetting the data

Stop the app, then bring back the committed version. This removes everything that was saved since then. Run it in `app/`:

```sh
git restore src/db/hd_timer.db
```

### Recreating the database

This is only needed to build the file from scratch, e.g. after changing its structure. You need the [`sqlite3`](https://sqlite.org/cli.html) command. Move the old file out of the repository, then run this in `app/` to create the tables from `app/src/db/schema.sql`:

```sh
sqlite3 src/db/hd_timer.db < src/db/schema.sql
```

Then open the database with `sqlite3 src/db/hd_timer.db` and add the sausages that can be put on the roller. `Add custom sausage` in the app can add more, but only here can they have their own image:

```sql
INSERT INTO available_sausages (name, img) VALUES
  ('Cheddar', '/images/cheddar.svg'),
  ('Kabanos', '/images/kabanos.svg'),
  ('Kolorowy pieprz', '/images/kolorowy-pieprz.svg'),
  ('Mega kabanos', '/images/mega-kabanos.svg'),
  ('Papryka', '/images/papryka.svg'),
  ('Parowka', '/images/parowka.svg'),
  ('Tyrolska', '/images/tyrolska.svg');
```

### Tables

All tables are `STRICT`, so SQLite rejects values of the wrong type. Every `id` is assigned automatically. The `created_at` and `deleted_at` columns are Unix time in milliseconds, the same format as `Date.now()`.

`available_sausages`: sausages that can be put on the roller.

| Column | Type      | Required    | Contents                                      |
| ------ | --------- | ----------- | --------------------------------------------- |
| `id`   | `INTEGER` | Primary key | Identifier                                    |
| `name` | `TEXT`    | Yes         | Name shown on the card                        |
| `img`  | `TEXT`    | Yes         | Path to the image, e.g. `/images/cheddar.svg` |

`roller_sausages`: sausages on the roller right now, one row per card.

| Column       | Type      | Required    | Contents                               |
| ------------ | --------- | ----------- | -------------------------------------- |
| `id`         | `INTEGER` | Primary key | Identifier                             |
| `name`       | `TEXT`    | Yes         | Name shown on the card                 |
| `img`        | `TEXT`    | Yes         | Path to the image                      |
| `created_at` | `INTEGER` | Yes         | When the sausage was put on the roller |

`sausage_history`: sausages that were sold or lost.

| Column       | Type      | Required    | Contents                                                    |
| ------------ | --------- | ----------- | ----------------------------------------------------------- |
| `id`         | `INTEGER` | Primary key | Identifier                                                  |
| `name`       | `TEXT`    | Yes         | Name of the sausage                                         |
| `created_at` | `INTEGER` | No          | When it was put on the roller, `NULL` if it was never on it |
| `deleted_at` | `INTEGER` | Yes         | When it was sold or lost                                    |
| `state`      | `TEXT`    | Yes         | `sold` or `loss`, other values are rejected                 |

When the structure changes, update `app/src/db/schema.sql` and this section too.

## Styling

The app is styled with Tailwind CSS classes directly in the components. Tailwind runs as a Vite plugin, so there is no separate config file or build step.

Colors, the font and animations are defined in the `@theme` block in `app/src/styles/style.css`. Use these tokens (e.g. `bg-accent`, `text-danger`) instead of raw color values. Spacing, font sizes and radii come from the default Tailwind scale.

Icons are SVG files in `app/public/images/`. They can't read the tokens, so when a color changes, update it in the icons too.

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

The iOS app has a separate version in `cordova/config.xml`, which has to be changed by hand.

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
