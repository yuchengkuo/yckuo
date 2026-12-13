<script lang="ts">
  import { getVideoProps } from '$lib/media/cloudinary'
  import type { TransformerOption } from '@cld-apis/types'

  interface Props {
    id: string
    alt?: string
    transformations?: TransformerOption
    aspectRatio: string
    title?: string
    description?: string
    class?: string
  }

  let {
    id,
    alt = '',
    transformations,
    aspectRatio,
    title,
    description,
    class: classname,
    ...rest
  }: Props = $props()

  const video = $derived(getVideoProps(id, transformations))
</script>

<figure class={classname} {...rest}>
  <div style="aspect-ratio: {aspectRatio}">
    <video
      muted
      loop
      playsinline
      preload="none"
      disablepictureinpicture={false}
      poster={video.poster}
      aria-label={alt || undefined}
    >
      <source src={video.src} />
    </video>
  </div>

  {#if title}
    <figcaption>
      <span role="presentation" class="text-tertiary select-none w-fit">[→]</span><span
        class="start-2">{title}</span
      >{#if description}
        <span class="block text-tertiary start-2">
          {description}
        </span>
      {/if}
    </figcaption>
  {/if}
</figure>

<style>
  figure {
    --uno: 'block';
  }
  figure > div {
    --uno: 'overflow-hidden rounded-0.5 bg-surface border border-neutral';
  }

  /* Base.astro reveals on the poster, or the box stays blank until video bytes arrive. */
  video {
    --uno: 'w-full h-full object-cover';
    opacity: 0;
  }
  /* :global is required: Svelte would prune the rule and every video would stay invisible. */
  video:global([data-loaded]) {
    opacity: 1;
    transition: opacity 200ms ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    video:global([data-loaded]) {
      transition-duration: 0s;
    }
  }

  figcaption {
    --uno: 'grid gap-x-1.5 w-fit h-fit mt-2.5 lt-sm:mt-1.5';
  }
</style>
