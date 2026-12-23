<script lang="ts">
	import Card from './components/Card.svelte';
	import {
		getRollerSausages,
		removeSausage,
		type RollerSausage,
	} from './ts/api';

	let sausages = $state<RollerSausage[]>([]);

	async function loadSausages() {
		sausages = await getRollerSausages();
	}

	loadSausages();
</script>

<!-- 18rem is the width of a card -->
<main
	class="grid grid-cols-[repeat(auto-fit,min(18rem,100%))] justify-evenly gap-4 p-4"
>
	<!-- Only for screen readers -->
	<h1 class="sr-only">Sausages on the roller</h1>
	{#each sausages as sausage (sausage.id)}
		<Card
			title={sausage.name}
			image={sausage.img}
			createdAt={sausage.created_at}
			onRemove={(state) => removeSausage(sausage, state)}
		/>
	{/each}
</main>
