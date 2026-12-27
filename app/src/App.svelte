<script lang="ts">
	import AddCard from './components/AddCard.svelte';
	import Card from './components/Card.svelte';
	import NavBar from './components/NavBar.svelte';
	import {
		addSausage,
		getRollerSausages,
		removeSausage,
		type AvailableSausage,
		type RollerSausage,
	} from './ts/api.ts';

	let sausages = $state<RollerSausage[]>([]);

	async function loadSausages() {
		sausages = await getRollerSausages();
	}

	async function addToRoller(sausage: AvailableSausage) {
		const added = await addSausage(sausage);
		sausages.push(added);
	}

	loadSausages();
</script>

<NavBar />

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
	<AddCard onAdd={addToRoller} />
</main>
