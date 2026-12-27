<!--
@component
A dialog with a table of the sausages that were sold or lost, and a chart with the totals next to it. Both show the last 7 days or one of them. The parent opens it with `open()`.
-->
<script lang="ts">
	import {
		getSausageHistory,
		type HistorySausage,
		type RemovalState,
	} from '../ts/api.ts';

	// Always day.month.year and 24 hours, no matter the language of the device
	const DATE_FORMAT = new Intl.DateTimeFormat('pl-PL', {
		dateStyle: 'short',
		timeStyle: 'short',
	});

	const RECENT_DAYS = 7; // including today

	const DAY_FORMAT = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'short' });
	const DAY_LABEL_FORMAT = new Intl.DateTimeFormat('pl-PL', {
		day: '2-digit',
		month: '2-digit',
	});

	// Tailwind classes shared by the buttons: BUTTON is the base, the others set the look, the same as in Card.svelte
	const BUTTON =
		'flex min-h-16 min-w-16 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl border font-bold';
	const PRIMARY =
		'border-accent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed';
	const SECONDARY =
		'border-control-border bg-surface hover:bg-surface-hover active:bg-surface-pressed';

	// Tailwind classes shared by the cells of the table
	const CELL = 'border-b px-4 py-3 whitespace-nowrap first:pl-6 last:pr-6';

	const id = $props.id();
	let dialog: HTMLDialogElement;
	let content: HTMLDivElement;
	let sausages = $state<HistorySausage[]>([]);
	let status = $state<'loading' | 'loaded' | 'failed'>('loading');
	let today = $state(new Date());
	let selectedDay = $state<string>(); // in DAY_FORMAT, undefined shows all recent days

	// Every recent day with its label, the newest first
	const recentDays = $derived(
		new Map(
			Array.from({ length: RECENT_DAYS }, (_, daysAgo) => {
				const day = new Date(
					today.getFullYear(),
					today.getMonth(),
					today.getDate() - daysAgo,
				);
				return [DAY_FORMAT.format(day), DAY_LABEL_FORMAT.format(day)];
			}),
		),
	);
	const shownSausages = $derived(
		sausages.filter((sausage) => {
			// The day a sausage was sold or lost counts, not the day it was put on the roller
			const day = DAY_FORMAT.format(sausage.deleted_at);
			return selectedDay === undefined
				? recentDays.has(day)
				: day === selectedDay;
		}),
	);

	// The colors match the `Sale` and `Loss` buttons in Card.svelte
	const totals = $derived([
		{ state: 'sold', count: countSausages('sold'), color: 'bg-accent' },
		{ state: 'loss', count: countSausages('loss'), color: 'bg-danger' },
	]);

	export function open() {
		dialog.showModal();
		today = new Date(); // the app can stay open past midnight
		selectDay(undefined); // starts with all recent days on every opening
		loadHistory();
	}

	/** Runs on every opening. The previous table stays visible until the new one is ready */
	async function loadHistory() {
		if (status === 'failed') status = 'loading';

		try {
			sausages = await getSausageHistory();
			status = 'loaded';
		} catch (error) {
			console.error(error);
			status = 'failed'; // an old table would look like a current one
		}
	}

	function selectDay(day: string | undefined) {
		selectedDay = day;
		content.scrollTop = 0;
	}

	function countSausages(state: RemovalState): number {
		return shownSausages.filter((sausage) => sausage.state === state).length;
	}

	/** A sausage that was never on the roller has no start time */
	function formatDate(time: number | null): string {
		return time === null ? '–' : DATE_FORMAT.format(time);
	}
</script>

<!-- closedby="any" also closes it with a tap outside. The height is fixed, so the buttons don't move when a day has fewer sausages -->
<dialog
	bind:this={dialog}
	class="m-auto h-192 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl flex-col overflow-hidden rounded-2xl border border-divider bg-surface text-content backdrop:bg-content/50 open:flex"
	aria-labelledby="{id}-title"
	closedby="any"
>
	<header
		class="flex items-center justify-between gap-4 border-b border-divider p-4 pl-6"
	>
		<h2 id="{id}-title" class="text-2xl/tight font-bold">Sausages report</h2>
		<button
			class={[BUTTON, SECONDARY]}
			aria-label="Close"
			onclick={() => dialog.close()}
		>
			<img class="size-6" src="/images/close.svg" alt="" />
		</button>
	</header>
	{#if status === 'loaded'}
		<div
			class="flex shrink-0 gap-2 overflow-x-auto overscroll-contain border-b border-divider px-6 py-4"
			role="group"
			aria-label="Filter by day"
		>
			{#each [[undefined, `Last ${RECENT_DAYS} days`], ...recentDays] as [day, label] (day)}
				<button
					class={[BUTTON, day === selectedDay ? PRIMARY : SECONDARY, 'px-4']}
					aria-pressed={day === selectedDay}
					onclick={() => selectDay(day)}
				>
					{label}
				</button>
			{/each}
		</div>
	{/if}
	<!-- The chart is on the right, or above the table when the screen is too narrow for both -->
	<div class="flex min-h-0 flex-auto flex-col lg:flex-row">
		<div
			bind:this={content}
			class="min-h-0 min-w-0 flex-auto overflow-auto overscroll-contain"
		>
			{#if status === 'loading'}
				<p class="p-6 text-content-muted" role="status">Loading the report…</p>
			{:else if status === 'failed'}
				<p class="flex items-center gap-1 p-6 text-danger" role="alert">
					<img class="size-6" src="/images/warning.svg" alt="" />
					Could not load the report
				</p>
			{:else}
				<!-- border-separate, because collapsed borders don't stick with the header -->
				<table
					class="w-full border-separate border-spacing-0 text-left tabular-nums"
					aria-labelledby="{id}-title"
				>
					<thead class="sticky top-0 bg-surface">
						<tr>
							{#each ['id', 'name', 'created_at', 'deleted_at', 'state'] as column (column)}
								<th class={[CELL, 'border-control-border']} scope="col">
									{column}
								</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each shownSausages as sausage (sausage.id)}
							<tr>
								<td class={[CELL, 'border-divider']}>{sausage.id}</td>
								<td class={[CELL, 'border-divider']}>{sausage.name}</td>
								<td class={[CELL, 'border-divider']}>
									{formatDate(sausage.created_at)}
								</td>
								<td class={[CELL, 'border-divider']}>
									{formatDate(sausage.deleted_at)}
								</td>
								<td class={[CELL, 'border-divider']}>{sausage.state}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>
		{#if status === 'loaded'}
			<section
				class="flex shrink-0 gap-6 border-divider p-6 max-lg:order-first max-lg:border-b lg:w-64 lg:flex-col lg:border-l"
				aria-labelledby="{id}-total"
			>
				<div>
					<h3 id="{id}-total" class="font-bold">Total</h3>
					<p class="text-5xl/tight font-bold">{shownSausages.length}</p>
				</div>
				<!-- A bar as wide as the chart would be all sausages in the table -->
				<ul class="flex flex-1 flex-col gap-4 lg:flex-none">
					{#each totals as { state, count, color } (state)}
						<li>
							<p class="flex justify-between gap-2">
								{state}
								<span class="font-bold tabular-nums">{count}</span>
							</p>
							<div class="mt-1 h-5 border-l border-control-border">
								<div
									class={['h-full rounded-r-sm', color]}
									style:width="{(count / (shownSausages.length || 1)) * 100}%"
								></div>
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</div>
</dialog>
