<script lang="ts">
	import Card from './components/Card.svelte';
</script>

<main>
	<h1>Sausages on the roller</h1>
	<Card></Card>
</main>

<style>
	main {
		padding: var(--space-4);
	}

	/* Only for screen readers, the cards explain themselves visually */
	h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
