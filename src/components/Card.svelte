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

<article class="card" aria-labelledby="{id}-title">
	<h2 id="{id}-title">{title}</h2>
	<img
		class={{ removed: removedAs }}
		src={imageFailed ? PLACEHOLDER : image}
		alt=""
		onerror={() => (imageFailed = true)}
	/>
	<div class={['timer', { overdue, removed: removedAs }]}>
		<time datetime="PT{Math.floor((now - creationTime) / 1000)}S">
			{elapsed}
		</time>
		<p role="status">
			{#if removedAs}
				Removed as {removedAs}
			{:else if overdue}
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M12 3 22 20H2ZM12 10v4M12 17v.01" />
				</svg>
				Over {OVERDUE_HOURS} hours
			{:else}
				On the roller
			{/if}
		</p>
	</div>
	<div class="actions">
		{#if removedAs}
			<button bind:this={undoButton} onclick={undoRemoval}>Undo</button>
		{:else if confirmingRemoval}
			<button class="primary" onclick={() => remove('sale')}>Sale</button>
			<button
				bind:this={cancelButton}
				class="cancel"
				aria-label="Cancel"
				onclick={cancelRemoval}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M6 6l12 12M18 6 6 18" />
				</svg>
			</button>
			<button class="loss" onclick={() => remove('loss')}>Loss</button>
		{:else}
			<button bind:this={removeButton} class="primary" onclick={startRemoval}>
				Remove
			</button>
		{/if}
	</div>
</article>

<style>
	.card {
		box-sizing: border-box;
		width: 18rem;
		max-width: 100%;
		container-type: inline-size;
		padding: var(--space-6);
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		border: 1px solid var(--divider);
		border-radius: var(--radius-card);
		background-color: var(--surface);
	}

	h2,
	p {
		margin: 0;
	}

	h2 {
		font-size: var(--font-size-title);
		font-weight: 700;
		line-height: 1.25;
		overflow-wrap: anywhere;
	}

	img {
		width: 100%;
		height: 6rem;
		object-fit: contain;
	}

	img.removed {
		opacity: 0.4;
	}

	.timer {
		color: var(--success);
	}

	.overdue {
		color: var(--danger);
	}

	.timer.removed {
		color: var(--text-2);
	}

	time {
		display: block;
		font-size: min(
			var(--font-size-timer),
			21cqi
		); /* fits the card even with enlarged text */
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}

	p {
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}

	svg {
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	button {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: var(--touch-target);
		min-height: var(--touch-target);
		padding: 0;
		border: 1px solid var(--control-border);
		border-radius: var(--radius-control);
		background-color: var(--surface);
		color: var(--text);
		font: inherit;
		font-weight: 700;
		cursor: pointer;
		touch-action: manipulation;
	}

	button:focus-visible {
		outline: 3px solid var(--text);
		outline-offset: 2px;
	}

	.primary {
		border-color: var(--accent);
		background-color: var(--accent);
		color: var(--on-accent);
	}

	.cancel {
		flex: none;
		width: var(--touch-target);
	}

	.loss {
		border-color: var(--danger);
		color: var(--danger);
	}

	/* Touchscreens keep the hover style after a tap, so it's only for a mouse */
	@media (hover: hover) {
		button:hover {
			background-color: var(--surface-hover);
		}

		.primary:hover {
			background-color: var(--accent-hover);
		}
	}

	button:active {
		background-color: var(--surface-pressed);
	}

	.primary:active {
		background-color: var(--accent-pressed);
	}
</style>
