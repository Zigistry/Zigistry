<script lang="ts">
    import type { PageData } from './$types';
    import HeroSearch from '@/components/home/HeroSearch.svelte';
    import PackageCard from '@/components/home/PackageCard.svelte';
    import SectionHeader from '@/components/home/SectionHeader.svelte';
    import EmptyState from '@/components/home/EmptyState.svelte';
    import EcosystemStats from '@/components/home/EcosystemStats.svelte';
    import CategoryCard from '@/components/home/CategoryCard.svelte';
    import { searchHref } from '$lib/home';
    import { AppWindow, AppWindowMac, Clock3, Gamepad2, Globe, Layers3, Rocket, Star } from '@lucide/svelte';

    let { data }: { data: PageData } = $props();

    const sections = $derived([
        {
            id: 'recently-released',
            title: 'Recently Released',
            description: 'The newest programs added to Zigistry.',
            href: searchHref('', { sort: 'newly_added', type: 'programs' }),
            linkLabel: 'View all releases',
            icon: Rocket,
            packages: data.sections.recentlyReleased
        },
        {
            id: 'recently-updated',
            title: 'Recently Updated',
            description: 'Programs with the most recent activity.',
            href: searchHref('', { sort: 'recently_updated', type: 'programs' }),
            linkLabel: 'View recently updated',
            icon: Clock3,
            packages: data.sections.recentlyUpdated
        },
        {
            id: 'most-used',
            title: 'Most Used',
            description: 'Popular programs the Zig community relies on.',
            href: searchHref('', { sort: 'stars', type: 'programs' }),
            linkLabel: 'View most used',
            icon: Star,
            packages: data.sections.mostUsed
        }
    ]);

    const categories = $derived([
        {
            title: 'Web',
            description: 'HTTP servers, clients, frameworks, and networking.',
            href: searchHref('', { sort: 'stars', topic: 'web', type: 'programs' }),
            icon: Globe,
            tone: 'sky' as const,
            packages: data.categories.web
        },
        {
            title: 'GUI',
            description: 'Toolkits and bindings for desktop interfaces.',
            href: searchHref('', { sort: 'stars', topic: 'gui', type: 'programs' }),
            icon: AppWindow,
            tone: 'violet' as const,
            packages: data.categories.gui
        },
        {
            title: 'Games',
            description: 'Engines, graphics libraries, and game tooling.',
            href: searchHref('', { sort: 'stars', topic: 'game', type: 'programs' }),
            icon: Gamepad2,
            tone: 'emerald' as const,
            packages: data.categories.games
        }
    ]);

    const stats = $derived([
        { label: 'programs', value: data.stats.programs },
        { label: 'packages', value: data.stats.packages },
        { label: 'curated categories', value: '3' }
    ]);
</script>

<svelte:head>
    <title>Zigistry — Zig programs and applications</title>
    <meta
        name="description"
        content="Discover standalone tools, CLI applications, games, and software built with Zig. Search and browse programs from across the Zig ecosystem."
    />
    <link rel="canonical" href="https://zigistry.dev/programs" />

    <meta property="og:title" content="Zigistry — Zig programs and applications" />
    <meta
        property="og:description"
        content="Discover standalone tools, CLI applications, games, and software built with Zig. Search and browse programs from across the Zig ecosystem."
    />
    <meta property="og:url" content="https://zigistry.dev/programs" />

    <meta name="twitter:title" content="Zigistry — Zig programs and applications" />
    <meta
        name="twitter:description"
        content="Discover standalone tools, CLI applications, games, and software built with Zig. Search and browse programs from across the Zig ecosystem."
    />
</svelte:head>

<a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-zig-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline-none"
>
    Skip to content
</a>

<main id="main-content" tabindex="-1">
    <div class="relative z-20 border-b border-zinc-200/80 dark:border-zinc-800">
        <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,var(--color-zig-400),transparent_70%)] opacity-[0.16] dark:opacity-[0.11]"
        ></div>

        <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] text-zinc-300 opacity-[0.22] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,transparent_85%)] [mask-image:linear-gradient(to_bottom,black_0%,transparent_85%)] [background-size:2.75rem_2.75rem] dark:text-zinc-700 dark:opacity-[0.18]"
        ></div>

        <div class="site-container">
            <section
                class="flex flex-col items-center pt-14 text-center sm:pt-20"
                aria-labelledby="hero-title"
            >

                <p
                    class="inline-flex items-center gap-2 rounded-full border border-zig-200 bg-zig-50 px-3 py-1 pl-1 text-xs font-medium tracking-wide text-zig-800 dark:border-zig-500/30 dark:bg-zig-500/10 dark:text-zig-300"
                >
                    <span class="rounded-full bg-zig-400 p-1"
                        ><AppWindowMac class="text-white" size={18} /></span
                    >
                    Programs built with Zig
                </p>

                <h1
                    id="hero-title"
                    class="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-white"
                >
                    Discover <span class="text-zig-400 dark:text-zig-400">Zig</span> programs
                </h1>

                <p
                    class="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300"
                >
                    Explore standalone tools, CLI apps, games, and software built with Zig. Search
                    the registry and see what the community is shipping.
                </p>

                <HeroSearch apiBaseUrl={data.apiBaseUrl} kind="programs" />

                <div
                    class="mt-8 mb-5 flex w-full flex-col items-center gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between"
                >
                    <nav aria-label="Browse popular program categories">
                        <ul
                            class="flex flex-wrap items-center justify-center gap-2 md:justify-start"
                        >
                            <li>
                                <a
                                    href={searchHref('', { sort: 'stars', type: 'programs' })}
                                    class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                                >
                                    <Layers3 size={13} aria-hidden="true" />
                                    All programs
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

    <div class="site-container pt-10 pb-16">
        <div class="space-y-14">
            {#each sections as section (section.id)}
                <section aria-labelledby={`${section.id}-heading`}>
                    <SectionHeader
                        id={`${section.id}-heading`}
                        title={section.title}
                        description={section.description}
                        href={section.href}
                        linkLabel={section.linkLabel}
                        icon={section.icon}
                    />

                    {#if section.packages.length > 0}
                        <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {#each section.packages as pkg (pkg.id)}
                                <li class="h-full">
                                    <PackageCard {pkg} />
                                </li>
                            {/each}
                        </ul>
                    {:else}
                        <EmptyState
                            title={`No ${section.title.toLowerCase()} yet`}
                            message="The registry did not return any programs for this section. Browse the full program index while we catch up."
                            actionHref={searchHref('', { sort: 'stars', type: 'programs' })}
                            actionLabel="Browse all programs"
                        />
                    {/if}
                </section>
            {/each}

            <section aria-labelledby="categories-heading">
                <SectionHeader
                    id="categories-heading"
                    title="Browse by category"
                    description="Jump into the areas where Zig developers are shipping the most."
                    icon={Layers3}
                />

                <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {#each categories as category (category.title)}
                        <CategoryCard
                            title={category.title}
                            description={category.description}
                            href={category.href}
                            icon={category.icon}
                            tone={category.tone}
                            packages={category.packages}
                        />
                    {/each}
                </div>
            </section>

            <section
                aria-labelledby="browse-all-heading"
                class="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60"
            >
                <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2
                            id="browse-all-heading"
                            class="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
                        >
                            Can’t find the right program?
                        </h2>
                        <p class="mt-1 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
                            Browse the full program index, or explore the packages that power the
                            Zig ecosystem.
                        </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <a
                            href={searchHref('', { sort: 'stars', type: 'programs' })}
                            class="inline-flex cursor-pointer items-center rounded-lg bg-zig-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                        >
                            Browse programs
                        </a>
                        <a
                            href={searchHref('', { sort: 'stars', type: 'packages' })}
                            class="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                        >
                            Browse packages
                        </a>
                    </div>
                </div>
            </section>
        </div>
    </div>
</main>
