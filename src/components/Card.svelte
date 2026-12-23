<script lang="ts">
	import { tick } from 'svelte';

	interface Props {
		title?: string;
		image?: string;
	}

	const PLACEHOLDER = '/images/placeholder.svg';

	let { title = 'Sausage', image = PLACEHOLDER }: Props = $props();

	const OVERDUE_HOURS = 4;
	const OVERDUE_AFTER = OVERDUE_HOURS * 60 * 60 * 1000; // in milliseconds

	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border font-bold';
	const PRIMARY =
		'border-accent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed';
	const SECONDARY =
		'bg-surface hover:bg-surface-hover active:bg-surface-pressed';

	const id = $props.id();
	const creationTime = Date.now();
	let now = $state(creationTime);
	let confirmingRemoval = $state(false); //Turns true when remove button is clicked. If confirmingRemoval is true buttons for loss and sale appear
	let imageFailed = $state(false);
	let removedAs = $state<'sale' | 'loss' | null>(null);

	let removeButton = $state<HTMLButtonElement>();
	let cancelButton = $state<HTMLButtonElement>();
	let undoButton = $state<HTMLButtonElement>();

	const elapsed = $derived(formatTime(now - creationTime));
	const overdue = $derived(now - creationTime >= OVERDUE_AFTER);

	$effect(() => {
		if (removedAs) return;

		const interval = setInterval(() => {
			now = Date.now();
		}, 1000);

		return () => clearInterval(interval);
	});

	// The clicked button disappears in each of these, so focus moves to the one that replaces it
	async function startRemoval() {
		confirmingRemoval = true;
		await tick();
		cancelButton?.focus();
	}

	async function cancelRemoval() {
		confirmingRemoval = false;
		await tick();
		removeButton?.focus();
	}

	async function remove(reason: 'sale' | 'loss') {
		removedAs = reason;
		confirmingRemoval = false;
		await tick();
		undoButton?.focus();
	}

	async function undoRemoval() {
		removedAs = null;
		now = Date.now();
		await tick();
		removeButton?.focus();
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

<article
	class="@container flex w-72 max-w-full flex-col gap-4 rounded-2xl border border-divider bg-surface p-6"
	aria-labelledby="{id}-title"
>
	<h2 id="{id}-title" class="text-2xl/tight font-bold wrap-anywhere">
		{title}
	</h2>
	<img
		class={['h-24 w-full object-contain', { 'opacity-40': removedAs }]}
		src={imageFailed ? PLACEHOLDER : image}
		alt=""
		onerror={() => (imageFailed = true)}
	/>
	<div
		class={removedAs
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
		<p class="flex items-center gap-1" role="status">
			{#if removedAs}
				Removed as {removedAs}
			{:else if overdue}
				<svg
					class="size-6 shrink-0 fill-none stroke-current stroke-2"
					stroke-linecap="round"
					stroke-linejoin="round"
					viewBox="0 0 24 24"
					aria-hidden="true"
				>
					<path d="M12 3 22 20H2ZM12 10v4M12 17v.01" />
				</svg>
				Over {OVERDUE_HOURS} hours
			{:else}
				On the roller
			{/if}
		</p>
	</div>
	<div class="flex flex-wrap gap-2">
		{#if removedAs}
			<button
				class={[BUTTON, SECONDARY, 'flex-1 border-control-border']}
				bind:this={undoButton}
				onclick={undoRemoval}
			>
				Undo
			</button>
		{:else if confirmingRemoval}
			<button
				class={[BUTTON, PRIMARY, 'flex-1']}
				onclick={() => remove('sale')}
			>
				Sale
			</button>
			<button
				bind:this={cancelButton}
				class={[BUTTON, SECONDARY, 'border-control-border']}
				aria-label="Cancel"
				onclick={cancelRemoval}
			>
				<svg
					class="size-6 shrink-0 fill-none stroke-current stroke-2"
					stroke-linecap="round"
					stroke-linejoin="round"
					viewBox="0 0 24 24"
					aria-hidden="true"
				>
					<path d="M6 6l12 12M18 6 6 18" />
				</svg>
			</button>
			<button
				class={[BUTTON, SECONDARY, 'flex-1 border-danger text-danger']}
				onclick={() => remove('loss')}
			>
				Loss
			</button>
		{:else}
			<button
				bind:this={removeButton}
				class={[BUTTON, PRIMARY, 'flex-1']}
				onclick={startRemoval}
			>
				Remove
			</button>
		{/if}
	</div>
</article>
