<!--
@component
The last card on the page, with a plus sign. Opens a dialog with every sausage that can be put on the roller.

Picking a sausage calls `onAdd` and closes the dialog. If adding fails, the dialog stays open and shows an error.
-->
<script lang="ts">
	import { getAvailableRollerSausages, type AvailableSausage } from '../ts/api.ts';

	interface Props {
		/** Puts the picked sausage on the roller. An error is shown if it fails */
		onAdd: (sausage: AvailableSausage) => Promise<void>;
	}

	let { onAdd }: Props = $props();

	const PLACEHOLDER = '/images/placeholder.svg';

	const DOUBLE_TAP_TIME = 400; // in milliseconds

	// Tailwind classes shared by the buttons in the dialog, the same look as `SECONDARY` in Card.svelte
	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-control-border bg-surface font-bold hover:bg-surface-hover active:bg-surface-pressed';

	const id = $props.id();
	let dialog: HTMLDialogElement;
	let content: HTMLDivElement;
	let sausages = $state<AvailableSausage[]>([]);
	let status = $state<'loading' | 'loaded' | 'failed'>('loading');
	let failedToAdd = $state<string>(); // name of the sausage
	let adding = false;
	let openedAt = 0;

	function open() {
		failedToAdd = undefined;
		openedAt = Date.now();
		dialog.showModal();
		content.scrollTop = 0; // the browser remembers the position from the last time
		loadSausages();
	}

	/** Runs on every opening. The previous list stays visible until the new one is ready */
	async function loadSausages() {
		if (status === 'failed') status = 'loading';

		try {
			sausages = await getAvailableRollerSausages();
			status = 'loaded';
		} catch (error) {
			console.error(error);
			if (status !== 'loaded') status = 'failed';
		}
	}

	async function pick(sausage: AvailableSausage) {
		// A double tap on the card would also hit the sausage that appears under the finger
		if (adding || Date.now() - openedAt < DOUBLE_TAP_TIME) return;

		adding = true;
		failedToAdd = undefined;

		try {
			await onAdd(sausage);
			dialog.close();
		} catch (error) {
			console.error(error);
			failedToAdd = sausage.name;
		} finally {
			adding = false;
		}
	}

	function showPlaceholder(event: Event) {
		const image = event.currentTarget as HTMLImageElement;
		image.onerror = null; // stops a loop when the placeholder is missing too
		image.src = PLACEHOLDER;
	}
</script>

<!-- min-h-93 is the height of a card with a one-line name, for when the roller is empty -->
<button
	class="flex min-h-93 w-72 max-w-full cursor-pointer touch-manipulation items-center justify-center rounded-2xl border border-divider bg-surface p-6 hover:bg-surface-hover active:bg-surface-pressed"
	aria-label="Add a sausage"
	aria-haspopup="dialog"
	onclick={open}
>
	<img class="size-24" src="/images/plus.svg" alt="" />
</button>

<!-- closedby="any" also closes it with a tap outside -->
<dialog
	bind:this={dialog}
	class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-divider bg-surface text-content backdrop:bg-content/50 open:flex"
	aria-labelledby="{id}-title"
	closedby="any"
>
	<header
		class="flex items-center justify-between gap-4 border-b border-divider p-4 pl-6"
	>
		<h2 id="{id}-title" class="text-2xl/tight font-bold">Add a sausage</h2>
		<button class={BUTTON} aria-label="Close" onclick={() => dialog.close()}>
			<img class="size-6" src="/images/close.svg" alt="" />
		</button>
	</header>
	{#if failedToAdd}
		<p
			class="flex items-center gap-1 border-b border-divider px-6 py-4 text-danger"
			role="alert"
		>
			<img class="size-6" src="/images/warning.svg" alt="" />
			Could not add {failedToAdd}, try again
		</p>
	{/if}
	<div
		bind:this={content}
		class="min-h-48 overflow-y-auto overscroll-contain p-4"
	>
		{#if status === 'loading'}
			<p class="p-2 text-content-muted" role="status">Loading sausages…</p>
		{:else if status === 'failed'}
			<div class="flex flex-col items-start gap-4 p-2">
				<p class="flex items-center gap-1 text-danger" role="alert">
					<img class="size-6" src="/images/warning.svg" alt="" />
					Could not load the sausages
				</p>
				<button class={[BUTTON, 'px-6']} onclick={loadSausages}>
					Try again
				</button>
			</div>
		{:else if sausages.length === 0}
			<p class="p-2 text-content-muted">There are no sausages to add</p>
		{:else}
			<ul
				class="grid grid-cols-[repeat(auto-fill,minmax(min(8.5rem,100%),1fr))] gap-4"
			>
				{#each sausages as sausage (sausage.id)}
					<li>
						<button
							class={[BUTTON, 'size-full flex-col gap-4 p-4']}
							onclick={() => pick(sausage)}
						>
							<img
								class="h-24 w-full object-contain"
								src={sausage.img}
								alt=""
								onerror={showPlaceholder}
							/>
							<span class="flex flex-1 items-center wrap-anywhere">
								{sausage.name}
							</span>
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</dialog>
