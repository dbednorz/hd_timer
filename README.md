# HD Timer

A touchscreen app that shows how long each sausage has been on the roller and keeps a history of sales and losses.

Built with [Svelte](https://svelte.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/) and [Vite](https://vite.dev/).

The repository has two parts:

- [`app/`](app): the app itself, with its server and database. It runs in the browser and works fully.
- [`cordova/`](cordova): a [Cordova](https://cordova.apache.org/) project that packs the app for iOS and Android. It has its [own database](#database-on-the-device) on the device and doesn't need the server.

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
| `app/src/ts/`         | TypeScript modules, `api.ts` loads and stores the data |
| `app/src/db/`         | Database, its structure and the API                    |
| `app/src/styles/`     | Tailwind CSS setup and design tokens                   |
| `app/public/images/`  | Images, available in the app at `/images`              |
| `app/public/fonts/`   | Fonts, available in the app at `/fonts`                |
| `cordova/`            | Cordova project for iOS and Android                    |
| `cordova/config.xml`  | Name, identifier, version and settings of both apps    |
| `cordova/www/`        | Copy of `app/dist/` that Cordova puts in both apps     |

These folders are created by the tools and aren't in the repository: `node_modules/` in both parts, `app/dist/`, `cordova/platforms/`, which has the Xcode and Android projects, and `cordova/plugins/`.

## iOS and Android apps

Both apps are built from the same Cordova project and the same web files.

### Building for iOS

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

So far the iOS app was only tested in the simulator.

### Building for Android

You need the Cordova command, the same as for iOS, and:

- JDK 17, e.g. `brew install openjdk@17`. The JDK 25 included in Android Studio is too new for the version of Gradle that Cordova uses.
- The Android SDK with the platform and build tools 36, which [Android Studio](https://developer.android.com/studio) can install.
- [Gradle](https://gradle.org/install/). Cordova only uses it to download the version that the project needs.

Last checked on a Mac with Cordova 13.0.0, `cordova-android` 15.1.0, JDK 17.0.21 and Gradle 9.6.0.

Cordova finds the JDK and the SDK through these variables. The paths are for a Mac with Homebrew. Add them to `~/.zshrc` to keep them for every terminal:

```sh
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export ANDROID_HOME=~/Library/Android/sdk
```

After cloning the repository, install the packages and create the Android project:

```sh
cd cordova
npm install
cordova prepare android
```

Then use these commands in `cordova/`:

| Command                                                | Description                               |
| ------------------------------------------------------ | ----------------------------------------- |
| `cordova build android`                                | Build an APK for testing                  |
| `cordova build android --release -- --packageType=apk` | Build the release APK, which isn't signed |

The files are saved in `cordova/platforms/android/app/build/outputs/apk/`. Without `--packageType=apk` the release is an AAB file, which is only for Google Play and can't be installed directly.

### Signing the Android release

Android only installs signed apps. The APK for testing is signed automatically, the release has to be signed by hand. Create a key once, outside the repository:

```sh
"$JAVA_HOME/bin/keytool" -genkeypair -keystore ~/hd-timer.keystore -alias hd-timer -keyalg RSA -keysize 2048 -validity 10000
```

Then sign every release with it. Run this in `cordova/`, the signed app is saved as `~/hd-timer.apk`:

```sh
"$ANDROID_HOME/build-tools/36.0.0/apksigner" sign --ks ~/hd-timer.keystore --out ~/hd-timer.apk platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk
```

Keep a copy of the key and its password, and never commit them. Android only installs an update signed with the same key. Without it the old app has to be deleted first, together with its data.

### Updating the web files

Cordova doesn't build the Svelte app, it only packs the files from `cordova/www/`. After every change in `app/`, build the app and replace the copy. Run this in `app/`:

```sh
npm run build
rm -rf ../cordova/www
cp -R dist ../cordova/www
```

Don't edit the files in `cordova/www/` by hand, the next copy replaces them.

### Database on the device

There is no Node.js server inside the iOS and Android apps, so they can't use the API. The functions in `app/src/ts/api.ts` check where the app runs: in a browser they send requests to the API, in the iOS and Android apps they call `app/src/ts/device-db.ts`. That file runs the SQL on the device with the [`cordova-sqlite-storage`](https://github.com/brody2consult/cordova-sqlite-storage) plugin, which `cordova prepare` installs.

The apps are recognized by the protocol of the page: `app:` on iOS and `https:` on Android, where Cordova uses `https://localhost`. A website served over HTTPS would be taken for the Android app and couldn't load or save anything. Change `is_android_app()` in `app/src/ts/device-db.ts` before serving the browser version over HTTPS.

The first start creates the tables and adds the same 7 sausages as in the repository. Keep in mind:

- Every device has its own data. It isn't shared with other devices or with the app in the browser.
- Deleting the app deletes its data too.
- On iOS the database is in the `Library` folder of the app, which is included in the backups of the device. On Android it's in the private folder of the app. The project doesn't change the default backup settings of Android, and restoring a backup wasn't tested on either system.

## Database

In the browser, the app keeps its data in a SQLite database at `app/src/db/hd_timer.db`. The file is part of the repository, so the app works right after cloning. The committed version has the available sausages, but no sausages on the roller and no history.

The rest of this section is about this file. The iOS and Android apps have [their own database](#database-on-the-device) with the same tables.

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

When the structure changes, update `app/src/db/schema.sql`, `SETUP` in `app/src/ts/device-db.ts` and this section too. `SETUP` only creates missing tables, so devices that already have the app also need a statement that changes the old ones.

## Styling

The app is styled with Tailwind CSS classes directly in the components. Tailwind runs as a Vite plugin, so there is no separate config file or build step.

Colors, the font and animations are defined in the `@theme` block in `app/src/styles/style.css`. Use these tokens (e.g. `bg-accent`, `text-danger`) instead of raw color values. Spacing, font sizes and radii come from the default Tailwind scale.

Icons are SVG files in `app/public/images/`. They can't read the tokens, so when a color changes, update it in the icons too.

## Unhandled errors

Places in `app/src/components/` where something can go wrong without the user being told. Only this folder was reviewed, so `app/src/App.svelte` and `app/src/ts/api.ts` may already cover some of them. The links lead to the exact lines. Line numbers change with the code, so the function is named too. Remove an entry when it's fixed.

### Errors that are never shown

- **Removing a sausage fails.** If `onRemove` fails, the card comes back without a message and the error only goes to the console. This happens 5 seconds after the tap, so the user may think the sale or loss was saved.
  - [`Card.svelte:84-87`](app/src/components/Card.svelte#L84-L87), `catch` in the `$effect` that saves the removal
- **The removal is lost during the time for undo.** It's only saved when the 5 seconds end. If the app closes or the card is destroyed earlier, nothing is saved or reported.
  - [`Card.svelte:79-90`](app/src/components/Card.svelte#L79-L90), `setTimeout` and its cleanup in the same `$effect`
- **Saving fails after the dialog was closed.** The dialog can be closed while it's saving. The error is then set in a closed dialog, and `open()` clears it on the next opening.
  - [`AddCard.svelte:65-67`](app/src/components/AddCard.svelte#L65-L67), `catch` in `pick()`, cleared in [line 35](app/src/components/AddCard.svelte#L35)
  - [`LossDialog.svelte:82-84`](app/src/components/LossDialog.svelte#L82-L84), `catch` in `submit()`, cleared in [line 46](app/src/components/LossDialog.svelte#L46)
  - [`CustomSausageDialog.svelte:56-58`](app/src/components/CustomSausageDialog.svelte#L56-L58), `catch` in `submit()`, cleared in [line 29](app/src/components/CustomSausageDialog.svelte#L29)
- **Refreshing the list of sausages fails.** If a list was loaded before, it stays visible and nothing says that it may be outdated.
  - [`AddCard.svelte:51`](app/src/components/AddCard.svelte#L51), `catch` in `loadSausages()`
  - [`LossDialog.svelte:60`](app/src/components/LossDialog.svelte#L60), `catch` in `loadSausages()`

### Requests that are slow or never finish

- **Nothing shows that saving is in progress.** The buttons look the same and further taps are ignored. If the request never finishes, the user gets no feedback at all.
  - [`AddCard.svelte:57`](app/src/components/AddCard.svelte#L57), `adding` in `pick()`
  - [`LossDialog.svelte:66`](app/src/components/LossDialog.svelte#L66), `saving` in `submit()`
  - [`CustomSausageDialog.svelte:40`](app/src/components/CustomSausageDialog.svelte#L40), `adding` in `submit()`
- **Reloading the report never finishes.** The old table stays visible and looks like a current one. A reload that fails does show an error.
  - [`ReportDialog.svelte:82-87`](app/src/components/ReportDialog.svelte#L82-L87), `loadHistory()`

### Unexpected data

These are less likely, because they need invalid or missing data.

- **Invalid date in the report.** `format()` throws an error while the table is rendered, outside the `try` in `loadHistory()`, so `Could not load the report` isn't shown.
  - [`ReportDialog.svelte:61`](app/src/components/ReportDialog.svelte#L61), `shownSausages`
  - [`ReportDialog.svelte:105`](app/src/components/ReportDialog.svelte#L105), `formatDate()`
- **Invalid `createdAt` of a card.** The timer shows `NaN:NaN:NaN`, but the card stays green with `On the roller` and never becomes overdue.
  - [`Card.svelte:61-62`](app/src/components/Card.svelte#L61-L62), `elapsed` and `overdue`
- **Empty list of sausages.** The list to choose from is empty without an explanation. `AddCard.svelte` shows `There are no sausages to add` in the same case.
  - [`LossDialog.svelte:138-143`](app/src/components/LossDialog.svelte#L138-L143), `<select>`

## Planned work

Bigger tasks that aren't finished yet. Remove an entry when it's done.

### Testing the data

The app needs much more testing before it's used for real sales, also on real devices. Tested so far:

| System  | Tested on                            | Result                                                        |
| ------- | ------------------------------------ | ------------------------------------------------------------- |
| Android | A phone, but not a tablet            | The data is kept after restarting the app and the whole phone |
| iOS     | The simulator, but not a real device | The app builds and works                                      |

More tests should answer these questions:

- **How does the data behave?** For example after many sales, after weeks of use, when the time on the device changes and after an update of the app.
- **When can data be lost?** For example when the app is closed or crashes while saving, the battery runs out, the storage is full, or the app is deleted. One case is already known: a removal is lost if the app closes during the 5 seconds for undo, see [Unhandled errors](#unhandled-errors).
- **How likely is each loss?** Repeat every case many times and write down how often data was lost and how much. There are no measurements yet.

### Remote backup

The iOS and Android apps keep their data only on the device. If the device fails, everything since its last backup is lost, or all of it if there was no backup. Consider a copy of the data outside the device. To decide:

- Where the copy is kept and who can access it.
- How often it's made, which is also how much data can be lost at most.
- What happens without an internet connection.
- How the data is restored on a new device. Test this too, not only making the copy.

### Documentation

Improve the documentation: describe the results of further tests and how to restore a backup when they are ready, and check that the existing sections still match the code.

### Column titles in the sausages report

Apply some styling to the column titles of the table in the sausages report. The table is in `app/src/components/ReportDialog.svelte`.

### Function names in `snake_case`

Use `snake_case` for the names of all functions, e.g. `get_roller_sausages` instead of `getRollerSausages`. Most of them use `camelCase` now. Names that come from the browser, Node.js, Svelte, Vite or the plugin, such as `addEventListener` or `executeSql`, have to stay as they are. Rename the functions in a separate commit and update their names in this file too.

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
