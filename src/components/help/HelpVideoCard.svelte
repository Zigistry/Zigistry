<script lang="ts">
    let {
        title,
        src,
        providerIcon: ProviderIcon,
        providerLabel,
        description
    }: {
        title: string;
        src: string;
        providerIcon: import('svelte').Component;
        providerLabel: string;
        description: string;
    } = $props();
</script>

<figure
    class="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#242424]"
>
    <div class="aspect-video w-full bg-black">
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
    <figcaption class="p-5">
        <div class="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <ProviderIcon size={17} />
            {providerLabel}
        </div>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </figcaption>
</figure>
