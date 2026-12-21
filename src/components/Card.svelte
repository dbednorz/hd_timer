<script lang="ts">
  interface Props {
    title?: string;
    image?: string;
  }

  let { title = 'Sausage', image = '/images/placeholder.svg' }: Props =
    $props();

  const creationTime = Date.now();
  let now = $state(creationTime);
  //NOTE: I don't think 'choosing' is particularly a good name here. I'd think about something more specific later. (not a priority)
  let choosing = $state(false); //Turns true when remove button is clicked. If choosing is true buttons for loss and sale appear
  let removed = $state(false);

  const elapsed = $derived(formatTime(now - creationTime));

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
    <time>{elapsed}</time>
    <div class="actions">
      {#if choosing}
        <button class="sale" onclick={() => (removed = true)}>Sale</button>
        <button class="loss" onclick={() => (removed = true)}>Loss</button>
      {:else}
        <button class="remove" onclick={() => (choosing = true)}>Remove</button>
      {/if}
    </div>
  </article>
{/if}

<style>
  .card {
    box-sizing: border-box;
    width: 240px;
    aspect-ratio: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-radius: 16px;
    background-color: #ffffff;
    box-shadow: 0 4px 16px rgba(255, 255, 255, 0.2);
    color: #19191c;
  }

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 300;
  }

  img {
    flex: 1;
    min-height: 0;
    object-fit: contain;
  }

  time {
    font-family: 'JetBrains Mono', monospace;
    font-size: 24px;
  }

  .actions {
    display: flex;
    gap: 8px;
  }

  button {
    width: 44px;
    height: 44px;
    padding: 0;
    border: none;
    border-radius: 8px;
    color: #ffffff;
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;
  }

  .remove {
    width: 96px;
    background-color: #19191c;
  }

  .sale {
    background-color: #15803d;
    background-image: none;
  }

  .loss {
    background-color: #dc2626;
    background-image: none;
  }
</style>
