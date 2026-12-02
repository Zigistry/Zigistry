<script>
    import HeroSearch from '@/components/catalog/HeroSearch.svelte';
    import EcosystemStats from '@/components/catalog/EcosystemStats.svelte';
    import { Layers3 } from '@lucide/svelte';

    let {
        eyebrow,
        eyebrowIcon: EyebrowIcon,
        titleLead,
        titleAccent,
        titleTrail,
        description,
        apiBaseUrl,
        searchKind = 'packages',
        categories,
        allHref,
        allLabel,
        stats,
        navLabel
    } = $props();
</script>

<div class="relative z-20 border-b border-zinc-200/80 dark:border-zinc-800">
    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,var(--color-zig-400),transparent_70%)] opacity-[0.16] dark:opacity-[0.11]"
    ></div>

    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] mask-[linear-gradient(to_bottom,black_0%,transparent_85%)] bg-size-[2.75rem_2.75rem] text-zinc-300 opacity-[0.22] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,transparent_85%)] dark:text-zinc-700 dark:opacity-[0.18]"
    ></div>

    <div class="site-container">
        <section
            class="flex flex-col items-center pt-14 text-center sm:pt-20"
            aria-labelledby="hero-title"
        >
            <p
                class="inline-flex items-center gap-2 rounded-full border border-zig-200 bg-zig-50 py-1 pr-3 pl-1 text-xs font-medium tracking-wide text-zig-800 dark:border-zig-500/30 dark:bg-zig-500/10 dark:text-zig-300"
            >
                <span class="rounded-full bg-zig-400 p-1">
                    <EyebrowIcon class="text-white" stroke-width={1.8} size={18} />
                </span>
                {eyebrow}
            </p>

            <h1
                id="hero-title"
                class="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-white"
            >
                {titleLead}
                <span class="text-zig-400 dark:text-zig-400">{titleAccent}</span>
                {titleTrail}
            </h1>

            <p
                class="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300"
            >
                {description}
            </p>

            <HeroSearch {apiBaseUrl} kind={searchKind} />

            <div
                class="mt-8 mb-5 flex w-full flex-col items-center gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between"
            >
                <nav aria-label={navLabel}>
                    <ul class="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                        <li>
                            <a
                                href={allHref}
                                class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                            >
                                <Layers3 size={13} aria-hidden="true" />
                                {allLabel}
                            </a>
                        </li>
                        {#each categories as category (category.title)}
                            {@const CategoryIcon = category.icon}
                            <li>
                                <a
                                    href={category.href}
                                    class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                                >
                                    <CategoryIcon size={13} aria-hidden="true" />
                                    {category.title}
                                </a>
                            </li>
                        {/each}
                    </ul>
                </nav>

                <EcosystemStats items={stats} />
            </div>
        </section>
    </div>
</div>
