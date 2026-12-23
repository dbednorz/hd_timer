<script lang="ts">
	interface Props {
		title?: string;
		image?: string;
	}

	const PLACEHOLDER = '/images/placeholder.svg';

	let { title = 'Sausage', image = PLACEHOLDER }: Props = $props();

	const OVERDUE_HOURS = 4;
	const OVERDUE_AFTER = OVERDUE_HOURS * 60 * 60 * 1000; // in milliseconds
	const UNDO_TIME = 5000; // in milliseconds

	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border font-bold';
	const PRIMARY =
		'border-accent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed';
	const SECONDARY =
		'bg-surface hover:bg-surface-hover active:bg-surface-pressed';

	const id = $props.id();
	const creationTime = Date.now();
	let now = $state(creationTime);
	let status = $state<
		'onRoller' | 'confirmingRemoval' | 'undoable' | 'removed'
	>('onRoller');
	let imageFailed = $state(false);

	const elapsed = $derived(formatTime(now - creationTime));
	const overdue = $derived(now - creationTime >= OVERDUE_AFTER);

	$effect(() => {
		if (status === 'undoable' || status === 'removed') return;

		const interval = setInterval(() => {
			now = Date.now();
		}, 1000);

		return () => clearInterval(interval);
	});

	$effect(() => {
		if (status !== 'undoable') return;

		const timeout = setTimeout(() => {
			status = 'removed';
		}, UNDO_TIME);

		return () => clearTimeout(timeout);
	});

	function undoRemoval() {
		now = Date.now();
		status = 'onRoller';
	}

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
				datetime="PT{Math.floor((now - creationTime) / 1000)}S"
			>
				{elapsed}
			</time>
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
						'relative flex-1 overflow-hidden border-control-border active:opacity-70',
					]}
					onclick={undoRemoval}
				>
					<span
						class="absolute inset-0 origin-left animate-fill bg-accent-soft motion-reduce:[animation-timing-function:steps(5)]"
						style:animation-duration="{UNDO_TIME}ms"
					></span>
					<span class="relative">Undo</span>
				</button>
			{:else if status === 'confirmingRemoval'}
				<button
					class={[BUTTON, PRIMARY, 'flex-1']}
					onclick={() => (status = 'undoable')}
				>
					Sale
				</button>
				<button
					class={[BUTTON, SECONDARY, 'border-control-border']}
					aria-label="Cancel"
					onclick={() => (status = 'onRoller')}
				>
					<img class="size-6" src="/images/close.svg" alt="" />
				</button>
				<button
					class={[BUTTON, SECONDARY, 'flex-1 border-danger text-danger']}
					onclick={() => (status = 'undoable')}
				>
					Loss
				</button>
			{:else}
				<button
					class={[BUTTON, PRIMARY, 'flex-1']}
					onclick={() => (status = 'confirmingRemoval')}
				>
					Remove
				</button>
			{/if}
		</div>
	</article>
{/if}
