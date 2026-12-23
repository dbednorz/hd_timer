<script lang="ts">
	import Card from './components/Card.svelte';
	import { getRollerSausages, type RollerSausage } from './ts/api';

	let sausages = $state<RollerSausage[]>([]);

	async function loadSausages() {
		sausages = await getRollerSausages();
	}

	loadSausages();
</script>

<main>
	{#each sausages as sausage (sausage.id)}
		<Card
			title={sausage.name}
			image={sausage.img}
			createdAt={sausage.created_at}
		/>
	{/each}
</main>

<style>
	main {
		display: grid;
		grid-template-columns: repeat(
			auto-fit,
			250px
		); /* Card width + its margins */
		justify-content: space-evenly;
	}
</style>
