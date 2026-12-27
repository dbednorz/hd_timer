<!--
@component
One sausage on the roller with a timer that counts up from `createdAt`.

`Remove` asks for the reason (`Sale` or `Loss`). After that the removal can be undone for a few seconds, then the card disappears and `onRemove` is called.
-->
<script lang="ts">
	import type { RemovalState } from '../ts/api.ts';

	interface Props {
		/** Name of the sausage */
		title?: string;
		/** Path to the image, the placeholder is used when it's missing or fails to load */
		image?: string;
		/** When the sausage was put on the roller, Unix time in milliseconds */
		createdAt: number;
		/** Saves the removal, called when the time for undo ends. The card comes back if it fails */
		onRemove: (state: RemovalState) => Promise<void>;
	}

	/**
	 * - `onRoller`: the timer is running
	 * - `confirmingRemoval`: the timer is running, `Sale`, `Loss` and cancel are shown
	 * - `undoable`: removed, but can still be undone
	 * - `removed`: the card is no longer displayed
	 */
	type Status = 'onRoller' | 'confirmingRemoval' | 'undoable' | 'removed';

	const PLACEHOLDER = '/images/placeholder.svg';

	let {
		title = 'Sausage',
		image = PLACEHOLDER,
		createdAt,
		onRemove,
	}: Props = $props();

	const OVERDUE_HOURS = 4;
	const OVERDUE_AFTER = OVERDUE_HOURS * 60 * 60 * 1000; // in milliseconds
	const UNDO_TIME = 5000; // in milliseconds
	const DISABLE_TIME = 500; // in milliseconds

	// Tailwind classes shared by the buttons: BUTTON is the base, the others set the look
	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border font-bold';
	const PRIMARY =
		'border-accent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed';
	const SECONDARY =
		'border-control-border bg-surface hover:bg-surface-hover active:bg-surface-pressed';
	const DANGER =
		'border-danger bg-surface text-danger hover:bg-surface-hover active:bg-surface-pressed';
	const DISABLED = 'disabled:pointer-events-none disabled:opacity-50';

	const id = $props.id();
	let now = $state(Date.now());
	let status = $state<Status>('onRoller');
	let imageFailed = $state(false);
	let buttonsDisabled = $state(false); // `Sale`, `Loss` and cancel
	let removalState: RemovalState = 'sold'; // set by `Sale` and `Loss`

	const elapsed = $derived(formatTime(now - createdAt));
	const overdue = $derived(now - createdAt >= OVERDUE_AFTER);

	// Updates the timer every second while the sausage is on the roller
	$effect(() => {
		if (status === 'undoable' || status === 'removed') return;

		const interval = setInterval(() => {
			now = Date.now();
		}, 1000);

		return () => clearInterval(interval);
	});

	// Hides the card and saves the removal when the time for undo ends
	$effect(() => {
		if (status !== 'undoable') return;

		const timeout = setTimeout(async () => {
			status = 'removed';

			try {
				await onRemove(removalState);
			} catch (error) {
				console.error(error);
				undoRemoval();
			}
		}, UNDO_TIME);

		return () => clearTimeout(timeout);
	});

	/** Asks for the reason. The buttons are disabled at first, so a double tap on `Remove` doesn't press them */
	function confirmRemoval() {
		status = 'confirmingRemoval';
		tempDisableButton(DISABLE_TIME);
	}

	/** Disables `Sale`, `Loss` and cancel for the given time in milliseconds */
	function tempDisableButton(time: number) {
		buttonsDisabled = true;

		const interval = setInterval(() => {
			buttonsDisabled = false;
			clearInterval(interval); // only needs to run once
		}, time);
	}

	function startRemoval(state: RemovalState) {
		removalState = state;
		status = 'undoable';
	}

	/** Puts the sausage back. The start time didn't change, so the timer includes the time in between */
	function undoRemoval() {
		now = Date.now();
		status = 'onRoller';
	}

	/** Formats milliseconds as `HH:MM:SS` */
	function formatTime(milliseconds: number): string {
		const totalSeconds = Math.floor(milliseconds / 1000);
		const hours = Math.floor(totalSeconds / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;

		return [hours, minutes, seconds]
			.map((unit) => String(unit).padStart(2, '0'))
			.join(':');
	}
</script>

{#if status !== 'removed'}
	<article
		class="@container flex w-72 max-w-full flex-col gap-4 rounded-2xl border border-divider bg-surface p-6"
		aria-labelledby="{id}-title"
	>
		<h2 id="{id}-title" class="text-2xl/tight font-bold wrap-anywhere">
			{title}
		</h2>
		<img
			class={[
				'h-24 w-full object-contain',
				{ 'opacity-40': status === 'undoable' },
			]}
			src={imageFailed ? PLACEHOLDER : image}
			alt=""
			onerror={() => (imageFailed = true)}
		/>
		<div
			class={status === 'undoable'
				? 'text-content-muted'
				: overdue
					? 'text-danger'
					: 'text-success'}
		>
			<time
				class="block text-[min(3rem,21cqi)]/tight font-bold tabular-nums"
				datetime="PT{Math.floor((now - createdAt) / 1000)}S"
			>
				{elapsed}
			</time>
			<!-- Only hidden while undoing, so the height of the card doesn't change -->
			<p
				class={[
					'flex items-center gap-1',
					{ invisible: status === 'undoable' },
				]}
				role="status"
			>
				{#if overdue}
					<img class="size-6" src="/images/warning.svg" alt="" />
					Over {OVERDUE_HOURS} hours
				{:else}
					On the roller
				{/if}
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			{#if status === 'undoable'}
				<button
					class={[
						BUTTON,
						SECONDARY,
						'relative flex-1 overflow-hidden active:opacity-70',
					]}
					onclick={undoRemoval}
				>
					<!-- Shows how much time for undo is left -->
					<span
						class="absolute inset-0 origin-right animate-drain bg-accent-soft motion-reduce:[animation-timing-function:steps(5)]"
						style:animation-duration="{UNDO_TIME}ms"
					></span>
					<span class="relative">Undo</span>
				</button>
			{:else if status === 'confirmingRemoval'}
				<button
					class={[BUTTON, DISABLED, PRIMARY, 'flex-1']}
					disabled={buttonsDisabled}
					onclick={() => startRemoval('sold')}
				>
					Sale
				</button>
				<button
					class={[BUTTON, DISABLED, SECONDARY]}
					aria-label="Cancel"
					disabled={buttonsDisabled}
					onclick={() => (status = 'onRoller')}
				>
					<img class="size-6" src="/images/close.svg" alt="" />
				</button>
				<button
					class={[BUTTON, DISABLED, DANGER, 'flex-1']}
					disabled={buttonsDisabled}
					onclick={() => startRemoval('loss')}
				>
					Loss
				</button>
			{:else}
				<button class={[BUTTON, PRIMARY, 'flex-1']} onclick={confirmRemoval}>
					Remove
				</button>
			{/if}
		</div>
	</article>
{/if}
