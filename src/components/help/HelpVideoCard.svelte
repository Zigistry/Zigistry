<script lang="ts">
    let {
        src,
        title,
        label,
        icon: Icon
    }: {
        src: string;
        title: string;
        label: string;
        icon: import('svelte').Component;
    } = $props();
</script>

<figure>
    <div
        class="aspect-video overflow-hidden rounded-lg border border-zinc-200 bg-black dark:border-zinc-800"
    >
        <iframe
            class="h-full w-full"
            {src}
            {title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
        ></iframe>
    </div>
    <figcaption class="mt-2 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
        <Icon size={14} />
        {label}
    </figcaption>
</figure>
