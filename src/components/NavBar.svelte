<!--
@component
The bar at the top of the page. The buttons don't do anything yet.
-->
<script lang="ts">
	// Tailwind classes shared by the buttons, the same look as `SECONDARY` in Card.svelte
	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-control-border bg-surface px-6 font-bold hover:bg-surface-hover active:bg-surface-pressed';
</script>

<header
	class="flex flex-wrap items-center justify-between gap-4 border-b border-control-border bg-page p-4"
>
	<p class="text-2xl/tight font-bold">HD Timer</p>
	<!-- ml-auto keeps the buttons on the right when they wrap below the title -->
	<nav class="ml-auto flex flex-wrap justify-end gap-2" aria-label="Main">
		<button class={BUTTON}>Sausages report</button>
		<button class={BUTTON}>Add custom sausage</button>
	</nav>
</header>
