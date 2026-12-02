<script lang="ts">
    import type { PageData } from './$types';
    import { invalidateAll } from '$app/navigation';
    import ProjectCard from '@/components/project/ProjectCard.svelte';
    import SectionHeader from '@/components/ui/SectionHeader.svelte';
    import EmptyState from '@/components/ui/EmptyState.svelte';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';
    import { formatCount, formatRelativeDate, searchHref } from '$lib/home';
    import { SITE_URL, truncate } from '$lib/seo';
    import {
        AppWindow,
        ArrowDown,
        ArrowUpRight,
        CircleAlert,
        Clock,
        GitFork,
        Layers3,
        MountainSnow,
        Package,
        RefreshCw,
        Star,
        Users
    } from '@lucide/svelte';

    let { data }: { data: PageData } = $props();

    type ProjectFilter = 'all' | 'packages' | 'programs';
    type CardKind = 'packages-display' | 'program-display';

    interface ProjectRecord {
        id?: string | null;
        owner_name?: string | null;
        repo_name?: string | null;
        description?: string | null;
        provider?: string | null;
        avatar_url?: string | null;
        stargazer_count?: number | string | null;
        watchers_count?: number | string | null;
        fork_count?: number | string | null;
        issues_count?: number | string | null;
        license?: string | null;
        minimum_zig_version?: string | null;
        primary_language?: string | null;
        pushed_at?: string | number | null;
    }

    let active_filter = $state<ProjectFilter>('all');
    let retrying = $state(false);

    const package_records = $derived((data.packages_from_owner ?? []) as ProjectRecord[]);
    const program_records = $derived((data.programs_from_owner ?? []) as ProjectRecord[]);
    const total_projects = $derived(package_records.length + program_records.length);

    const provider_label = $derived(data.provider_name);
    const is_codeberg = $derived(data.provider_id === 'cb');
    const bio = $derived(data.owner_details || '');

    const filters = $derived([
        { key: 'all' as const, label: 'All', count: total_projects },
        { key: 'packages' as const, label: 'Packages', count: package_records.length },
        { key: 'programs' as const, label: 'Programs', count: program_records.length }
    ]);

    const stats = $derived([
        {
            label: 'Projects',
            value: data.stats.projects,
            icon: Layers3,
            hint: 'Packages and programs indexed by Zigistry'
        },
        {
            label: 'Stars',
            value: data.stats.stars,
            icon: Star,
            hint: 'Combined stars across every indexed project'
        },
        {
            label: 'Forks',
            value: data.stats.forks,
            icon: GitFork,
            hint: 'Combined forks across every indexed project'
        },
        {
            label: 'Dependents',
            value: data.stats.dependents,
            icon: Users,
            hint: 'Projects that depend on these packages'
        }
    ]);

    const package_count_label = $derived(
        `${formatCount(data.stats.packages)} Zig package${data.stats.packages === 1 ? '' : 's'}`
    );
    const program_count_label = $derived(
        `${formatCount(data.stats.programs)} program${data.stats.programs === 1 ? '' : 's'}`
    );

    const page_title = $derived(
        `${truncate(`${data.owner_name} – Zig Packages & Programs`, 49)} | Zigistry`
    );

    const meta_description = $derived(
        truncate(
            `Explore ${package_count_label} and ${program_count_label} by ${data.owner_name} on ${provider_label}, indexed by Zigistry.${
                bio ? ` ${bio}` : ''
            } View stars, forks, dependents, and recent activity for each project.`,
            158
        )
    );

    const canonical_url = $derived(
        `${SITE_URL}/profiles/${data.provider_slug}/${encodeURIComponent(data.owner_handle)}`
    );

    const social_image = $derived(
        data.avatar_url.startsWith('http')
            ? data.avatar_url
            : 'https://zigistry.dev/profile-placeholder.png'
    );

    const project_count_label = $derived(
        `${formatCount(total_projects)} project${total_projects === 1 ? '' : 's'}`
    );

    function use_profile_placeholder(event: Event) {
        const image = event.currentTarget as HTMLImageElement;

        if (image.dataset.fallbackApplied === 'true') return;

        image.dataset.fallbackApplied = 'true';
        image.src = '/profile-placeholder.png';
    }

    async function retry_profile() {
        retrying = true;

        try {
            await invalidateAll();
        } finally {
            retrying = false;
        }
    }
</script>

{#snippet project_list(records: ProjectRecord[], type_of_card: CardKind)}
    <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {#each records as record, index (record.id ?? `${record.owner_name}/${record.repo_name}/${index}`)}
            <li class="h-full">
                <ProjectCard
                    avatar_url={record.avatar_url}
                    owner_name={record.owner_name}
                    repo_name={record.repo_name}
                    stars={record.stargazer_count}
                    description={record.description}
                    watchers={record.watchers_count}
                    forks={record.fork_count}
                    issues={record.issues_count}
                    provider={record.provider}
                    spdx_id={record.license}
                    minimum_zig_version={record.minimum_zig_version}
                    primary_language={record.primary_language}
                    pushed_at={record.pushed_at}
                    {type_of_card}
                />
            </li>
        {/each}
    </ul>
{/snippet}

<svelte:head>
    <title>{page_title}</title>
    <meta name="description" content={meta_description} />
    <link rel="canonical" href={canonical_url} />

    <meta property="og:type" content="profile" />
    <meta property="og:title" content={page_title} />
    <meta property="og:description" content={meta_description} />
    <meta property="og:url" content={canonical_url} />
    <meta property="og:image" content={social_image} />

    <meta name="twitter:title" content={page_title} />
    <meta name="twitter:description" content={meta_description} />
    <meta name="twitter:image" content={social_image} />
</svelte:head>

<a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-zig-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline-none"
>
    Skip to content
</a>

<main id="main-content" tabindex="-1">
    <section
        aria-labelledby="profile-title"
        class="relative overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800"
    >
        <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,var(--color-zig-400),transparent_70%)] opacity-[0.16] dark:opacity-[0.11]"
        ></div>

        <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] mask-[linear-gradient(to_bottom,black_0%,transparent_85%)] bg-size-[2.75rem_2.75rem] text-zinc-300 opacity-[0.22] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,transparent_85%)] dark:text-zinc-700 dark:opacity-[0.18]"
        ></div>

        <div class="site-container pt-6 pb-10 sm:pt-10">
            <nav aria-label="Breadcrumb" class="text-sm">
                <ol class="flex flex-wrap items-center gap-2 text-zinc-500 dark:text-zinc-400">
                    <li>
                        <a
                            href="/"
                            class="rounded-sm transition-colors hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:hover:text-zig-300"
                        >
                            Home
                        </a>
                    </li>
                    <li aria-hidden="true" class="text-zinc-300 dark:text-zinc-600">/</li>
                    <li>{provider_label}</li>
                    <li aria-hidden="true" class="text-zinc-300 dark:text-zinc-600">/</li>
                    <li
                        aria-current="page"
                        class="max-w-[16rem] truncate font-medium text-zinc-700 dark:text-zinc-200"
                    >
                        {data.owner_handle}
                    </li>
                </ol>
            </nav>

            <div class="mt-7 flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-7">
                <div class="relative w-fit shrink-0">
                    <img
                        src={data.avatar_url}
                        alt={`${data.owner_name} avatar`}
                        width="128"
                        height="128"
                        class="size-24 rounded-2xl border border-zinc-200 bg-zinc-100 object-cover shadow-lg shadow-zinc-200/60 sm:size-32 dark:border-zinc-700 dark:bg-zinc-800 dark:shadow-black/30"
                        onerror={use_profile_placeholder}
                    />
                    <span
                        aria-hidden="true"
                        class="absolute -right-2 -bottom-2 flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                        {#if is_codeberg}
                            <MountainSnow size={18} />
                        {:else}
                            <GitHubIcon size={18} />
                        {/if}
                    </span>
                </div>

                <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h1
                            id="profile-title"
                            class="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-white"
                        >
                            {data.owner_name}
                        </h1>
                        <span
                            class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300"
                        >
                            {#if is_codeberg}
                                <MountainSnow size={12} aria-hidden="true" />
                            {:else}
                                <GitHubIcon size={12} aria-hidden="true" />
                            {/if}
                            {provider_label}
                        </span>
                    </div>

                    <p class="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                        @{data.owner_handle}
                    </p>

                    <p
                        class="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300"
                    >
                        {bio ||
                            `No bio yet. Explore the Zig packages and programs published by ${data.owner_name}.`}
                    </p>

                    <div class="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2.5">
                        <a
                            href={data.owner_provider_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-2 rounded-lg bg-zig-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                        >
                            {#if is_codeberg}
                                <MountainSnow size={16} aria-hidden="true" />
                            {:else}
                                <GitHubIcon size={16} aria-hidden="true" />
                            {/if}
                            View on {provider_label}
                            <ArrowUpRight size={15} aria-hidden="true" />
                        </a>

                        {#if total_projects > 0}
                            <a
                                href="#projects"
                                class="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                            >
                                <ArrowDown size={15} aria-hidden="true" />
                                Browse {project_count_label}
                            </a>
                        {/if}

                        {#if data.last_activity}
                            <span
                                class="inline-flex items-center gap-1.5 px-1 text-xs text-zinc-500 dark:text-zinc-400"
                                title="Most recent push to an indexed project"
                            >
                                <Clock size={13} aria-hidden="true" />
                                Active {formatRelativeDate(data.last_activity)}
                            </span>
                        {/if}
                    </div>
                </div>
            </div>

            <dl
                aria-label="Profile statistics"
                class="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-800"
            >
                {#each stats as stat (stat.label)}
                    {@const StatIcon = stat.icon}
                    <div
                        class="flex flex-col gap-1 bg-white px-5 py-4 dark:bg-zinc-900"
                        title={stat.hint}
                    >
                        <dt
                            class="flex items-center gap-1.5 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
                        >
                            <StatIcon size={13} aria-hidden="true" class="text-zig-500" />
                            {stat.label}
                        </dt>
                        <dd
                            class="text-2xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                        >
                            {formatCount(stat.value)}
                        </dd>
                    </div>
                {/each}
            </dl>
        </div>
    </section>

    <div class="site-container pt-10 pb-20">
        {#if data.load_error}
            <div
                role="alert"
                class="mb-8 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
            >
                <CircleAlert size={17} aria-hidden="true" class="shrink-0 text-zig-400" />
                <span class="min-w-0 flex-1">{data.load_error}</span>
                <button
                    type="button"
                    onclick={retry_profile}
                    disabled={retrying}
                    class="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
                >
                    <RefreshCw
                        size={13}
                        aria-hidden="true"
                        class={retrying ? 'animate-spin' : ''}
                    />
                    {retrying ? 'Retrying…' : 'Try again'}
                </button>
            </div>
        {/if}

        <section id="projects" class="scroll-mt-24" aria-labelledby="projects-heading">
            <div
                class="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between"
            >
                <div class="min-w-0">
                    <h2
                        id="projects-heading"
                        class="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-100"
                    >
                        <span
                            aria-hidden="true"
                            class="flex size-9 items-center justify-center rounded-lg bg-zig-100 text-zig-700 dark:bg-zig-500/15 dark:text-zig-300"
                        >
                            <Layers3 size={18} strokeWidth={2.25} />
                        </span>
                        Projects
                    </h2>
                    <p class="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                        {#if total_projects > 0}
                            Packages and programs indexed from {provider_label}, ranked by stars.
                        {:else}
                            No Zig projects from this profile are indexed yet.
                        {/if}
                    </p>
                </div>

                {#if total_projects > 0}
                    <div
                        role="group"
                        aria-label="Filter projects"
                        class="flex flex-wrap items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        {#each filters as filter (filter.key)}
                            {@const active = active_filter === filter.key}
                            <button
                                type="button"
                                aria-pressed={active}
                                onclick={() => (active_filter = filter.key)}
                                class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none {active
                                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'}"
                            >
                                {filter.label}
                                <span
                                    class="rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums {active
                                        ? 'bg-zig-100 text-zig-800 dark:bg-zig-500/20 dark:text-zig-200'
                                        : 'bg-zinc-200/70 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'}"
                                >
                                    {formatCount(filter.count)}
                                </span>
                            </button>
                        {/each}
                    </div>
                {/if}
            </div>

            <div class="mt-6">
                {#if total_projects === 0}
                    <EmptyState
                        title="No projects indexed yet"
                        message={`${data.owner_name} has not published any Zig packages or programs that Zigistry has indexed.`}
                        actionHref={searchHref('', { sort: 'stars' })}
                        actionLabel="Browse all packages"
                    />
                {:else if active_filter === 'all'}
                    <div class="space-y-12">
                        {#if package_records.length > 0}
                            <section aria-labelledby="packages-heading">
                                <SectionHeader
                                    id="packages-heading"
                                    title="Packages"
                                    description={`Libraries and tools published by ${data.owner_name}.`}
                                    icon={Package}
                                />
                                {@render project_list(package_records, 'packages-display')}
                            </section>
                        {/if}

                        {#if program_records.length > 0}
                            <section aria-labelledby="programs-heading">
                                <SectionHeader
                                    id="programs-heading"
                                    title="Programs"
                                    description={`Applications and tools built by ${data.owner_name}.`}
                                    icon={AppWindow}
                                />
                                {@render project_list(program_records, 'program-display')}
                            </section>
                        {/if}
                    </div>
                {:else if active_filter === 'packages'}
                    {#if package_records.length > 0}
                        {@render project_list(package_records, 'packages-display')}
                    {:else}
                        <EmptyState
                            title="No packages yet"
                            message={`${data.owner_name} does not have any indexed Zig packages.`}
                            actionHref={searchHref('', { sort: 'stars' })}
                            actionLabel="Browse all packages"
                        />
                    {/if}
                {:else}
                    {#if program_records.length > 0}
                        {@render project_list(program_records, 'program-display')}
                    {:else}
                        <EmptyState
                            title="No programs yet"
                            message={`${data.owner_name} does not have any indexed Zig programs.`}
                            actionHref={searchHref('', { sort: 'stars', type: 'programs' })}
                            actionLabel="Browse all programs"
                        />
                    {/if}
                {/if}
            </div>
        </section>

        <section
            aria-labelledby="explore-more-heading"
            class="mt-14 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60"
        >
            <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2
                        id="explore-more-heading"
                        class="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
                    >
                        Explore more of the Zig ecosystem
                    </h2>
                    <p class="mt-1 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
                        Discover libraries and programs from other developers across the registry.
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <a
                        href={searchHref('', { sort: 'stars' })}
                        class="inline-flex cursor-pointer items-center rounded-lg bg-zig-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                    >
                        Browse packages
                    </a>
                    <a
                        href="/programs"
                        class="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                    >
                        Browse programs
                    </a>
                </div>
            </div>
        </section>
    </div>
</main>
