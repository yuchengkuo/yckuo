<script lang="ts">
  import { getImgProps } from '$lib/media/cloudinary'

  interface Props {
    id: string // Cloudinary id
    alt?: string
    widths?: number[]
    sizes?: string[] | string
    aspectRatio: string
    title?: string
    description?: string
    class?: string
    // Above the fold only: skips the fade so it can be the LCP, and loads eagerly.
    priority?: boolean
  }

  let {
    id,
    alt = '',
    widths,
    sizes = ['(max-width:896px) 100vw', '(max-width:1620px) 80vw', '1920px'],
    aspectRatio,
    title,
    description,
    class: classname,
    priority = false,
    ...rest
  }: Props = $props()

  const image = $derived(getImgProps(id, widths))
</script>

<figure class={classname} {...rest}>
  <div style="aspect-ratio: {aspectRatio}">
    <img
      src={image.src}
      {alt}
      srcset={image.srcset}
      sizes={Array.isArray(sizes) ? sizes.join(', ') : sizes}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      data-loaded={priority ? '' : undefined}
    />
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
    --uno: 'overflow-hidden block isolate all:isolate';
  }
  figure > div {
    --uno: 'rounded-0.5 bg-surface overflow-hidden border border-neutral';
  }
  /* color hides the alt string in an empty box; opacity hides the top-down paint. Base.astro reveals. */
  img {
    --uno: 'w-full h-full object-cover object-center';
    opacity: 0;
    color: transparent;
  }
  img[data-loaded] {
    opacity: 1;
    color: inherit;
    transition: opacity 200ms ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    img[data-loaded] {
      transition-duration: 0s;
    }
  }
  figcaption {
    --uno: 'grid gap-x-1.5 w-fit h-fit mt-2.5 lt-sm:mt-1.5';
  }
</style>
