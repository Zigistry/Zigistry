<script lang="ts">
    import type { PageData } from './$types';
    import CatalogHero from '@/components/catalog/CatalogHero.svelte';
    import CatalogSections from '@/components/catalog/CatalogSections.svelte';
    import { searchHref } from '$lib/home';
    import { AppWindow, AppWindowMac, Clock3, Gamepad2, Globe, Rocket, Star } from '@lucide/svelte';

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
    <title>Zig Programs & Apps – Discover Zig Software | Zigistry</title>
    <meta
        name="description"
        content="Discover standalone tools, CLI applications, games, and GUI or web software built with Zig. Browse programs and releases across the Zigistry ecosystem."
    />
    <link rel="canonical" href="https://zigistry.dev/programs" />

    <meta property="og:title" content="Zig Programs & Apps – Discover Zig Software | Zigistry" />
    <meta
        property="og:description"
        content="Discover standalone tools, CLI applications, games, and GUI or web software built with Zig. Browse programs and releases across the Zigistry ecosystem."
    />
    <meta property="og:url" content="https://zigistry.dev/programs" />

    <meta name="twitter:title" content="Zig Programs & Apps – Discover Zig Software | Zigistry" />
    <meta
        name="twitter:description"
        content="Discover standalone tools, CLI applications, games, and GUI or web software built with Zig. Browse programs and releases across the Zigistry ecosystem."
    />
</svelte:head>

<a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-zig-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline-none"
>
    Skip to content
</a>

<main id="main-content" tabindex="-1">
    <CatalogHero
        eyebrow="Programs built with Zig"
        eyebrowIcon={AppWindowMac}
        titleLead="Discover"
        titleAccent="Zig"
        titleTrail="programs"
        description="Explore standalone tools, CLI apps, games, and software built with Zig. Search the registry and see what the community is shipping."
        apiBaseUrl={data.apiBaseUrl}
        searchKind="programs"
        {categories}
        allHref={searchHref('', { sort: 'stars', type: 'programs' })}
        allLabel="All programs"
        {stats}
        navLabel="Browse popular program categories"
    />

    <CatalogSections
        {sections}
        {categories}
        categoryDescription="Jump into the areas where Zig developers are shipping the most."
        emptyMessage="The registry did not return any programs for this section. Browse the full program index while we catch up."
        emptyActionHref={searchHref('', { sort: 'stars', type: 'programs' })}
        emptyActionLabel="Browse all programs"
        ctaHeading="Can’t find the right program?"
        ctaDescription="Browse the full program index, or explore the packages that power the Zig ecosystem."
        ctaPrimaryHref={searchHref('', { sort: 'stars', type: 'programs' })}
        ctaPrimaryLabel="Browse programs"
        ctaSecondaryHref={searchHref('', { sort: 'stars', type: 'packages' })}
        ctaSecondaryLabel="Browse packages"
    />
</main>
