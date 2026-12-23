<script lang="ts">
	interface Props {
		title?: string;
		image?: string;
		createdAt: number; // Unix time in milliseconds
	}

	let {
		title = 'Sausage',
		image = '/images/placeholder.svg',
		createdAt,
	}: Props = $props();

	const OVERDUE_AFTER = 4 * 60 * 60 * 1000; // 4 hours in milliseconds

	let now = $state(Date.now());
	let confirmingRemoval = $state(false); //Turns true when remove button is clicked. If confirmingRemoval is true buttons for loss and sale appear
	let removed = $state(false);

	const elapsed = $derived(formatTime(now - createdAt));
	const overdue = $derived(now - createdAt >= OVERDUE_AFTER);

	$effect(() => {
		if (removed) return;

		const interval = setInterval(() => {
			now = Date.now();
		}, 1000);

		return () => clearInterval(interval);
	});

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

{#if !removed}
	<article class="card">
		<h2>{title}</h2>
		<img src={image} alt={title} />
		<time class={{ overdue }}>{elapsed}</time>
		<div class="actions">
			{#if confirmingRemoval}
				<button class="sale" onclick={() => (removed = true)}>Sale</button>
				<button
					class="cancel"
					aria-label="Cancel"
					onclick={() => (confirmingRemoval = false)}
				>
					✕
				</button>
				<button class="loss" onclick={() => (removed = true)}>Loss</button>
			{:else}
				<button class="remove" onclick={() => (confirmingRemoval = true)}>
					Remove
				</button>
			{/if}
		</div>
	</article>
{/if}

<style>
	@font-face {
		font-family: 'Google Sans';
		font-weight: 400 700;
		font-display: swap;
		src: url('/fonts/GoogleSans-LatinExt.woff2') format('woff2');
		unicode-range:
			U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304,
			U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020,
			U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
	}

	@font-face {
		font-family: 'Google Sans';
		font-weight: 400 700;
		font-display: swap;
		src: url('/fonts/GoogleSans-Latin.woff2') format('woff2');
		unicode-range:
			U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC,
			U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193,
			U+2212, U+2215, U+FEFF, U+FFFD;
	}

	.card {
		box-sizing: border-box;
		width: 240px;
		margin: 5px;
		aspect-ratio: 1;
		padding: 20px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		border-radius: 16px;
		background-color: #ffffff;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
		color: #19191c;
		font-family: 'Google Sans', sans-serif;
	}

	h2 {
		margin: 0;
		font-size: 20px;
		font-weight: 300;
	}

	img {
		flex: 1;
		max-width: 100%;
		min-height: 0;
		object-fit: contain;
	}

	time {
		font-family: 'JetBrains Mono', monospace;
		font-size: 24px;
		font-weight: 700;
		color: #15803d;
	}

	.overdue {
		color: #ff0000;
	}

	.actions {
		display: flex;
		gap: 4px;
		width: 164px;
	}

	button {
		height: 44px;
		padding: 0;
		border: none;
		border-radius: 8px;
		color: #ffffff;
		font-family: inherit;
		font-size: 13px;
		cursor: pointer;
	}

	/* Experiment with width of below buttons later. I can't tell if it's going to be a good fit for a touchscreen */
	.remove {
		flex: 1;
		background-color: #19191c;
	}

	.sale,
	.loss {
		flex: 1;
	}

	.sale {
		background-color: #15803d;
	}

	.cancel {
		width: 24px;
		background-color: #6b7280;
	}

	.loss {
		background-color: #dc2626;
	}
</style>
