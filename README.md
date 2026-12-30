# HD Timer

A touchscreen app that shows how long each sausage has been on the roller and keeps a history of sales and losses.

Every commit has to follow the commit convention described in [`CONVENTION.md`](CONVENTION.md#commit-convention). Read it before contributing.

## Introduction

### Built with

- [Svelte 5](https://svelte.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS 4](https://tailwindcss.com/) and [Vite](https://vite.dev/)
- SQLite: `node:sqlite` on the server, [`cordova-sqlite-storage`](https://github.com/brody2consult/cordova-sqlite-storage) on iOS and Android
- [connect](https://github.com/senchalabs/connect) and [sirv](https://github.com/lukeed/sirv) for the production server
- [Cordova](https://cordova.apache.org/) for the iOS and Android apps

### Features

Major:

- A card with a timer for every sausage on the roller, marked as overdue after 4 hours
- Every removal saved to the history as a sale or a loss
- Report with a table and a chart for the last 7 days or one of them
- Runs in the browser with a Node.js server, and on iOS and Android without one

Minor:

- Undo for 5 seconds after a removal
- Custom sausages, with names of up to 20 characters
- Writing off 1 to 5 lost sausages that were never on the roller
- Protection against accidental double taps

### Limitations

- Data isn't synchronized or backed up by the app. Every device has its own database, and deleting the mobile app deletes its data.
- There are no accounts or access control. The production server only listens on `localhost`.
- The browser version can't be served over HTTPS, because `isAndroidApp()` in `app/src/ts/device_db.ts` recognizes Android by the `https:` protocol.
- `app/dist/` doesn't work on a static host, because the API is part of the Node.js server.
- A removal is only saved when the time for undo ends. Closing the app earlier discards it.
- Overdue sausages are only marked on the screen, there are no notifications.
- Custom sausages always get the placeholder image and can't be edited or deleted in the app.
- The report doesn't show anything older than 7 days, although it stays in the database.
- iOS was only tested in the simulator, Android only on a phone.

Known problems and planned work are in [`PLAN.md`](PLAN.md).

## Getting started

### Node.js

Requires Node.js 22.13+, or 22.18+ for `server.ts`. Run in `app/`:

```sh
npm install
npm run dev        # development server
npm run check      # type check
npm run build      # type check and build to app/dist/
npm run preview    # preview the build with Vite
node server.ts     # serve the build at http://localhost:3000
```

The API is available in `dev`, `preview` and `server.ts`. Restart `server.ts` after every build.

### Web files for Cordova

Cordova packs `cordova/www/`, which is a committed copy of `app/dist/`. Replace it after every change in `app/`, before building for iOS or Android. Run in `app/`:

```sh
npm run build && rm -rf ../cordova/www && cp -R dist ../cordova/www
```

### iOS

Requires macOS, Xcode and the Cordova CLI. Last checked with Cordova 13.0.0, `cordova-ios` 8.2.0 and Xcode 27.3. Run in `cordova/`:

```sh
npm install
cordova prepare ios
cordova build ios      # build for the simulator
cordova emulate ios    # build and open in the simulator
```

### Android

Requires the Cordova CLI, JDK 17, Gradle and the Android SDK with platform and build tools 36. `JAVA_HOME` and `ANDROID_HOME` have to be set. Last checked with Cordova 13.0.0, `cordova-android` 15.1.0, JDK 17.0.21 and Gradle 9.6.0. Run in `cordova/`:

```sh
npm install
cordova prepare android
cordova build android                                   # debug APK
cordova build android --release -- --packageType=apk    # unsigned release APK
```

The output is in `cordova/platforms/android/app/build/outputs/apk/`. Sign the release before installing it:

```sh
"$ANDROID_HOME/build-tools/36.0.0/apksigner" sign --ks <keystore> --out hd-timer.apk \
  platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk
```

Updates have to be signed with the same key. Keep the keystore out of the repository.

## Project structure

```text
.
├── app/                        Svelte app, server and database
│   ├── public/                 Fonts and images
│   ├── src/
│   │   ├── components/         Svelte components
│   │   ├── db/
│   │   │   ├── hd_timer.db     Database of the browser version
│   │   │   ├── plugin.ts       API routes and the Vite plugin that adds them
│   │   │   └── schema.sql      Database structure
│   │   ├── styles/             Tailwind CSS setup and design tokens
│   │   ├── ts/
│   │   │   ├── api.ts          Data access used by the components
│   │   │   └── device_db.ts    Database of the iOS and Android apps
│   │   ├── App.svelte          Root component
│   │   └── main.ts             Entry point
│   └── server.ts               Production server
├── cordova/                    Cordova project for iOS and Android
│   ├── www/                    Copy of app/dist/
│   └── config.xml              Name, identifier and version of the mobile apps
├── CONVENTION.md               Commit convention and versioning rules
├── LICENSE                     MIT license
└── PLAN.md                     Known problems and planned work
```

Components only use `api.ts`. In the browser it sends requests to the API, on iOS and Android it calls `device_db.ts`, which runs the SQL on the device.

The version is set separately in `app/package.json` and `cordova/config.xml`, see [Versioning](CONVENTION.md#versioning).

## Database structure

The browser version uses `app/src/db/hd_timer.db`. The mobile apps create the same tables on the first start. Both start with 7 available sausages, an empty roller and no history.

All tables are `STRICT`, and every `id` is `INTEGER PRIMARY KEY AUTOINCREMENT`. The `*_at` columns are Unix time in milliseconds. There are no foreign keys: names and images are copied between the tables.

`available_sausages`: sausages that can be put on the roller

| Column | Type      | Null | Contents                                      |
| ------ | --------- | ---- | --------------------------------------------- |
| `id`   | `INTEGER` | No   | Primary key                                   |
| `name` | `TEXT`    | No   | Name                                          |
| `img`  | `TEXT`    | No   | Path to the image, e.g. `/images/cheddar.svg` |

`roller_sausages`: sausages on the roller right now

| Column       | Type      | Null | Contents                   |
| ------------ | --------- | ---- | -------------------------- |
| `id`         | `INTEGER` | No   | Primary key                |
| `name`       | `TEXT`    | No   | Name                       |
| `img`        | `TEXT`    | No   | Path to the image          |
| `created_at` | `INTEGER` | No   | When it went on the roller |

`sausage_history`: sausages that were sold or lost

| Column       | Type      | Null | Contents                                                 |
| ------------ | --------- | ---- | -------------------------------------------------------- |
| `id`         | `INTEGER` | No   | Primary key                                              |
| `name`       | `TEXT`    | No   | Name                                                     |
| `created_at` | `INTEGER` | Yes  | When it went on the roller, `NULL` if it was never on it |
| `deleted_at` | `INTEGER` | No   | When it was sold or lost                                 |
| `state`      | `TEXT`    | No   | `sold` or `loss`, enforced by a `CHECK`                  |

When changing the structure, update both `app/src/db/schema.sql` and `SETUP` in `app/src/ts/device_db.ts`. `SETUP` only creates missing tables, so existing installations also need a migration.

`hd_timer.db` is committed and changes whenever the app is used. Commit it only to change the starting data. `git restore app/src/db/hd_timer.db` resets it, which deletes all saved sales.

## License

HD Timer is available under the [MIT License](LICENSE). Files from other projects keep their own licenses:

- Google Sans in `app/public/fonts/`: [SIL Open Font License 1.1](app/public/fonts/OFL.txt)
- Svelte and Tailwind CSS in the built files: MIT, see [`THIRD-PARTY-NOTICES.txt`](app/public/THIRD-PARTY-NOTICES.txt)
- `cordova/.gitignore` from Apache Cordova: Apache License 2.0
