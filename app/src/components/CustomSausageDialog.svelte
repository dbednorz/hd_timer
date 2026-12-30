<!--
@component
A dialog for adding a custom sausage to the ones that can be put on the roller. The parent opens it with `open()`.

Closes when the sausage is saved. If the name is empty or too long, or saving fails, the dialog stays open and shows an error.
-->
<script lang="ts">
	import { addAvailableSausage, MAX_SAUSAGE_NAME_LENGTH } from '../ts/api.ts';

	// Every custom sausage gets this image for now
	const PLACEHOLDER = '/images/placeholder.svg';

	// Tailwind classes shared by the buttons: BUTTON is the base, the others set the look, the same as in Card.svelte
	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border font-bold';
	const PRIMARY =
		'border-accent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed';
	const SECONDARY =
		'border-control-border bg-surface hover:bg-surface-hover active:bg-surface-pressed';

	const id = $props.id();
	let dialog: HTMLDialogElement;
	let name = $state('');
	let errorMessage = $state(''); // shown when it isn't empty
	let adding = false;

	/** The name is only cleared after saving, so an accidental tap outside doesn't lose it */
	export function open() {
		errorMessage = '';
		dialog.showModal();
	}

	/** Returns `false` if the name is empty or longer than `MAX_SAUSAGE_NAME_LENGTH` */
	function nameInBounds(name: string): boolean {
		return name.length > 0 && name.length <= MAX_SAUSAGE_NAME_LENGTH;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault(); // the browser would reload the page
		if (adding) return; // a double tap would add the sausage twice

		const trimmedName = name.trim();

		if (!nameInBounds(trimmedName)) {
			errorMessage = `The name must have 1 to ${MAX_SAUSAGE_NAME_LENGTH} characters`;
			return;
		}

		adding = true;
		errorMessage = '';

		try {
			await addAvailableSausage(trimmedName, PLACEHOLDER);
			name = '';
			dialog.close();
		} catch (error) {
			console.error(error);
			errorMessage = 'Could not add the sausage, try again';
		} finally {
			adding = false;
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
		<h2 id="{id}-title" class="text-2xl/tight font-bold">Add custom sausage</h2>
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
	<form
		class="flex flex-col gap-6 overflow-y-auto overscroll-contain p-6"
		onsubmit={submit}
	>
		<img class="h-24 w-full object-contain" src={PLACEHOLDER} alt="" />
		<label class="flex flex-col gap-2 font-bold">
			Name
			<!-- The pattern needs at least one character that isn't a space -->
			<input
				bind:value={name}
				class="min-h-16 w-full rounded-xl border border-control-border bg-surface px-4 font-normal"
				type="text"
				autocomplete="off"
				required
				maxlength={MAX_SAUSAGE_NAME_LENGTH}
				pattern=".*\S.*"
				title="Enter the name of the sausage"
			/>
		</label>
		<button class={[BUTTON, PRIMARY]} type="submit">Add sausage</button>
	</form>
</dialog>
