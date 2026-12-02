<script lang="ts">
    import type { PageData } from './$types';
    import CatalogHero from '@/components/catalog/CatalogHero.svelte';
    import CatalogSections from '@/components/catalog/CatalogSections.svelte';
    import { searchHref } from '$lib/home';
    import { AppWindow, Clock3, Gamepad2, Globe, Package, Rocket, Star } from '@lucide/svelte';

    let { data }: { data: PageData } = $props();

    const sections = $derived([
        {
            id: 'recently-released',
            title: 'Recently Released',
            description: 'The newest packages added to Zigistry.',
            href: searchHref('', { sort: 'newly_added' }),
            linkLabel: 'View all releases',
            icon: Rocket,
            packages: data.sections.recentlyReleased
        },
        {
            id: 'recently-updated',
            title: 'Recently Updated',
            description: 'Packages with the most recent activity.',
            href: searchHref('', { sort: 'recently_updated' }),
            linkLabel: 'View recently updated',
            icon: Clock3,
            packages: data.sections.recentlyUpdated
        },
        {
            id: 'most-used',
            title: 'Most Used',
            description: 'Popular packages the Zig community relies on.',
            href: searchHref('', { sort: 'stars' }),
            linkLabel: 'View most used',
            icon: Star,
            packages: data.sections.mostUsed
        }
    ]);

    const categories = $derived([
        {
            title: 'Web',
            description: 'HTTP servers, clients, frameworks, and networking.',
            href: searchHref('', { sort: 'stars', topic: 'web' }),
            icon: Globe,
            tone: 'sky' as const,
            packages: data.categories.web
        },
        {
            title: 'GUI',
            description: 'Toolkits and bindings for desktop interfaces.',
            href: searchHref('', { sort: 'stars', topic: 'gui' }),
            icon: AppWindow,
            tone: 'violet' as const,
            packages: data.categories.gui
        },
        {
            title: 'Games',
            description: 'Engines, graphics libraries, and game tooling.',
            href: searchHref('', { sort: 'stars', topic: 'game' }),
            icon: Gamepad2,
            tone: 'emerald' as const,
            packages: data.categories.games
        }
    ]);

    const stats = $derived([
        { label: 'packages', value: data.stats.packages },
        { label: 'programs', value: data.stats.programs },
        { label: 'curated categories', value: '3' }
    ]);
</script>

<svelte:head>
    <title>Zigistry – Zig Package Registry: Libraries & Programs</title>
    <meta
        name="description"
        content="Search and discover Zig packages, libraries, and programs on Zigistry. Compare releases, recent activity, and popularity before adding a dependency."
    />
    <link rel="canonical" href="https://zigistry.dev/" />

    <meta property="og:title" content="Zigistry – Zig Package Registry: Libraries & Programs" />
    <meta
        property="og:description"
        content="Search and discover Zig packages, libraries, and programs on Zigistry. Compare releases, recent activity, and popularity before adding a dependency."
    />
    <meta property="og:url" content="https://zigistry.dev/" />

    <meta name="twitter:title" content="Zigistry – Zig Package Registry: Libraries & Programs" />
    <meta
        name="twitter:description"
        content="Search and discover Zig packages, libraries, and programs on Zigistry. Compare releases, recent activity, and popularity before adding a dependency."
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
        eyebrow="The Zig package registry"
        eyebrowIcon={Package}
        titleLead="Find the right"
        titleAccent="Zig"
        titleTrail="package"
        description="Search packages and programs from across the Zig ecosystem. Compare releases, recent activity, and popularity before you add a dependency."
        apiBaseUrl={data.apiBaseUrl}
        {categories}
        allHref={searchHref('', { sort: 'stars' })}
        allLabel="All packages"
        {stats}
        navLabel="Browse popular categories"
    />

    <CatalogSections
        {sections}
        {categories}
        categoryDescription="Jump into the areas where Zig developers are building the most."
        emptyMessage="The registry did not return any packages for this section. Browse the full index while we catch up."
        emptyActionLabel="Browse all packages"
        ctaHeading="Can’t find what you’re looking for?"
        ctaDescription="Browse the full package index, or explore programs built with Zig."
        ctaPrimaryHref={searchHref('', { sort: 'stars' })}
        ctaPrimaryLabel="Browse packages"
        ctaSecondaryHref="/programs"
        ctaSecondaryLabel="Browse programs"
    />
</main>
