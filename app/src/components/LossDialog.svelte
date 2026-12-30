<!--
@component
A dialog for writing off sausages that were lost without being on the roller. The parent opens it with `open()`.

Closes when the losses are saved to the history. If the amount is out of bounds or saving fails, the dialog stays open and shows an error.
-->
<script lang="ts">
	import {
		getAvailableRollerSausages,
		MAX_SAUSAGE_LOSS_AMOUNT,
		writeOffLosses,
		type AvailableSausage,
	} from '../ts/api.ts';

	// Tailwind classes shared by the buttons: BUTTON is the base, the others set the look, the same as in Card.svelte
	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border font-bold';
	const PRIMARY =
		'border-accent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed';
	const SECONDARY =
		'border-control-border bg-surface hover:bg-surface-hover active:bg-surface-pressed';

	// Tailwind classes shared by the select and the input, the same look as the input in CustomSausageDialog.svelte
	const FIELD =
		'min-h-16 w-full rounded-xl border border-control-border bg-surface px-4 font-normal';

	// base-select lets CSS style the list of options. Browsers without it show their own list
	const SELECT =
		'cursor-pointer touch-manipulation items-center [appearance:base-select] hover:bg-surface-hover [&::picker-icon]:content-[url(/images/chevron-down.svg)]';
	const PICKER =
		'[&::picker(select)]:my-2 [&::picker(select)]:max-h-80 [&::picker(select)]:overscroll-contain [&::picker(select)]:rounded-xl [&::picker(select)]:border [&::picker(select)]:border-control-border [&::picker(select)]:bg-surface [&::picker(select)]:[appearance:base-select]';
	const OPTION =
		'min-h-16 cursor-pointer touch-manipulation items-center px-4 checked:bg-accent checked:text-on-accent not-checked:hover:bg-surface-hover not-checked:active:bg-surface-pressed [&::checkmark]:hidden';

	const id = $props.id();
	let dialog: HTMLDialogElement;
	let sausages = $state<AvailableSausage[]>([]);
	let status = $state<'loading' | 'loaded' | 'failed'>('loading');
	let name = $state(''); // of the selected sausage, empty when none is selected
	let amount = $state<number | null>(null); // null when the input is empty
	let errorMessage = $state(''); // shown when it isn't empty
	let saving = false;

	/** The fields are only cleared after saving, so an accidental tap outside doesn't lose them */
	export function open() {
		errorMessage = '';
		dialog.showModal();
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

	async function submit(event: SubmitEvent) {
		event.preventDefault(); // the browser would reload the page
		if (saving) return; // a double tap would save the losses twice

		// The browser checks the fields too, this is for when it doesn't
		if (!name || amount === null) {
			errorMessage = 'Choose a sausage and enter the amount';
			return;
		}

		saving = true;
		errorMessage = '';

		try {
			await writeOffLosses(name, amount);
			name = '';
			amount = null;
			dialog.close();
		} catch (error) {
			console.error(error);
			errorMessage = 'Could not save the losses, try again';
		} finally {
			saving = false;
		}
	}
</script>

<!-- closedby="any" also closes it with a tap outside -->
<dialog
	bind:this={dialog}
	class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg flex-col overflow-hidden rounded-2xl border border-divider bg-surface text-content backdrop:bg-content/50 open:flex"
	aria-labelledby="{id}-title"
	closedby="any"
>
	<header
		class="flex items-center justify-between gap-4 border-b border-divider p-4 pl-6"
	>
		<h2 id="{id}-title" class="text-2xl/tight font-bold">Loss</h2>
		<button
			class={[BUTTON, SECONDARY]}
			aria-label="Close"
			onclick={() => dialog.close()}
		>
			<img class="size-6" src="/images/close.svg" alt="" />
		</button>
	</header>
	{#if errorMessage}
		<p
			class="flex items-center gap-1 border-b border-divider px-6 py-4 text-danger"
			role="alert"
		>
			<img class="size-6" src="/images/warning.svg" alt="" />
			{errorMessage}
		</p>
	{/if}
	{#if status === 'loading'}
		<p class="p-6 text-content-muted" role="status">Loading sausages…</p>
	{:else if status === 'failed'}
		<div class="flex flex-col items-start gap-4 p-6">
			<p class="flex items-center gap-1 text-danger" role="alert">
				<img class="size-6" src="/images/warning.svg" alt="" />
				Could not load the sausages
			</p>
			<button class={[BUTTON, SECONDARY, 'px-6']} onclick={loadSausages}>
				Try again
			</button>
		</div>
	{:else}
		<form
			class="flex flex-col gap-6 overflow-y-auto overscroll-contain p-6"
			onsubmit={submit}
		>
			<label class="flex flex-col gap-2 font-bold">
				Sausage
				<select bind:value={name} class={[FIELD, SELECT, PICKER]} required>
					<option value="" disabled hidden>Choose a sausage</option>
					{#each sausages as sausage (sausage.id)}
						<option class={OPTION} value={sausage.name}>{sausage.name}</option>
					{/each}
				</select>
			</label>
			<label class="flex flex-col gap-2 font-bold">
				Amount
				<!-- The arrows of the browser are hidden, because they are too small to tap -->
				<input
					bind:value={amount}
					class={[
						FIELD,
						'[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
					]}
					type="number"
					inputmode="numeric"
					autocomplete="off"
					required
					min="1"
					max={MAX_SAUSAGE_LOSS_AMOUNT}
					step="1"
				/>
			</label>
			<button class={[BUTTON, PRIMARY]} type="submit">Submit</button>
		</form>
	{/if}
</dialog>
