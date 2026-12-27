<!--
@component
The bar at the top of the page. Each button opens its own dialog.
-->
<script lang="ts">
	import CustomSausageDialog from './CustomSausageDialog.svelte';
	import LossDialog from './LossDialog.svelte';
	import ReportDialog from './ReportDialog.svelte';

	// Tailwind classes shared by the buttons, the same look as `SECONDARY` in Card.svelte
	const BUTTON =
		'flex min-h-16 min-w-16 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-control-border bg-surface px-6 font-bold hover:bg-surface-hover active:bg-surface-pressed';

	let report: ReportDialog;
	let customSausage: CustomSausageDialog;
	let loss: LossDialog;
</script>

<header
	class="flex flex-wrap items-center justify-between gap-4 border-b border-control-border bg-page p-4"
>
	<p class="text-2xl/tight font-bold">HD Timer</p>
	<!-- ml-auto keeps the buttons on the right when they wrap below the title -->
	<nav class="ml-auto flex flex-wrap justify-end gap-2" aria-label="Main">
		<button class={BUTTON} aria-haspopup="dialog" onclick={() => report.open()}>
			Sausages report
		</button>
		<button
			class={BUTTON}
			aria-haspopup="dialog"
			onclick={() => customSausage.open()}
		>
			Add custom sausage
		</button>
		<button class={BUTTON} aria-haspopup="dialog" onclick={() => loss.open()}>
			Loss
		</button>
	</nav>
</header>

<ReportDialog bind:this={report} />
<CustomSausageDialog bind:this={customSausage} />
<LossDialog bind:this={loss} />
