# Plan

Known problems and tasks that are still to be done.

## Unhandled errors

Places where something can go wrong without the user being told. Only `app/src/components/` was fully reviewed, so other files may have more of them. The links lead to the exact lines. Line numbers change with the code, so the function is named too. Remove an entry when it's fixed.

### Errors that are never shown

- **Loading the roller fails.** The page shows an empty roller without a message, so it looks like there are no sausages on it.
  - [`App.svelte:15-17`](app/src/App.svelte#L15-L17), `loadSausages()` has no `catch`, called in [line 24](app/src/App.svelte#L24)
- **A removal fails halfway in the browser version.** The sausage is saved to the history first and then deleted from the roller, in two requests. If the second one fails, the card comes back and removing it again saves the sausage to the history twice. The iOS and Android apps do both in one transaction.
  - [`api.ts:154-162`](app/src/ts/api.ts#L154-L162), second request in `removeSausage()`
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

Use `snake_case` for the names of all functions, e.g. `get_roller_sausages` instead of `getRollerSausages`. Most of them use `camelCase` now. Names that come from the browser, Node.js, Svelte, Vite or the plugin, such as `addEventListener` or `executeSql`, have to stay as they are. Rename the functions in a separate commit and update their names in this file and in `README.md` too.
