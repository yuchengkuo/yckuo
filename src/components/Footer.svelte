<script lang="ts">
  import { onMount } from 'svelte'
  import { scramble } from '$lib/scramble'
  import { formatDate } from '$lib/util'
  import type { NavLink } from '$lib/navigation'

  let { navigation, contact }: { navigation: NavLink[]; contact: NavLink[] } = $props()

  const time = () => formatDate(Date.now(), { timeStyle: 'medium', hour12: false })
  let now = $state(time())

  onMount(() => {
    const timer = setInterval(() => (now = time()), 1000)
    return () => clearInterval(timer)
  })
</script>

<footer class="layout-content mt-30 grid-subgrid font-sans text-sm">
  <hr class="border-dash span-full" />

  <ul class="span-full md:span-3 flex flex-col gap-1.5 lt-md:gap-1">
    {#each navigation as nav}
      <li><a href={nav.url}>{nav.label}</a></li>
    {/each}

    <li class="my-8">
      <a href="/resume.pdf">Resume</a>
      <span class="text-tertiary font-mono text-xs">[.pdf]</span>
    </li>
  </ul>

  <ul class="span-full md:span-3 flex flex-col gap-1.5 mb-8 lt-md:gap-1">
    {#each contact as c}
      <li>
        <a href={c.url}>{c.label}</a>
        <span class="text-tertiary font-mono text-xs ml-1">{c.key}</span>
      </li>
    {/each}
  </ul>

  <div class="span-full">
    <p class="font-medium">
      <span class="i-custom-logo size-3 align--2%" role="presentation"></span>
      <span use:scramble>YuCheng Kuo</span>
    </p>
    <div class="flex justify-between font-mono text-xs mt-1">
      <p class="text-tertiary">©{formatDate(Date.now(), { year: 'numeric' })} v5</p>
      <p class="text-right">
        GMT+8 <time class="lining-nums tabular-nums text-secondary" datetime={now}>{now}</time>
      </p>
    </div>
  </div>
</footer>
