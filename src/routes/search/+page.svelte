<script lang="ts">
    import { onMount } from 'svelte';
    import { SvelteURLSearchParams } from 'svelte/reactivity';
    import { goto } from '$app/navigation';
    import type { PageData } from './$types';
    import ProjectCard from '@/components/project/ProjectCard.svelte';
    import EmptyState from '@/components/ui/EmptyState.svelte';
    import SectionHeader from '@/components/ui/SectionHeader.svelte';
    import LoadingSpinner from '@/components/ui/LoadingSpinner.svelte';
    import Pagination from '@/components/ui/Pagination.svelte';
    import RemoteValue from '@/components/ui/RemoteValue.svelte';
    import SearchFilterSidebar from '@/components/search/SearchFilterSidebar.svelte';
    import { fetchJsonWithRetry } from '$lib/fetch-retry';
    import { formatCount, searchHref } from '$lib/home';
    import { CircleAlert, Rocket, Search, X } from '@lucide/svelte';

    interface SearchResult {
        avatar_url?: string;
        owner_name?: string;
        repo_name?: string;
        description?: string;
        provider?: string;
        stargazer_count?: number;
        watchers_count?: number;
        fork_count?: number;
        issues_count?: number;
        license?: string;
        minimum_zig_version?: string;
        primary_language?: string;
        pushed_at?: string | number;
    }

    let { data }: { data: PageData } = $props();

    let search_query = $state('');
    let display_query = $state('');
    let search_type = $state('packages');
    let search_results = $state<SearchResult[]>([]);
    const MAXIMUM_SEARCH_ALLOWED_PER_PAGE = 12;
    let current_search_page = $state(1);
    let search_total_pages = $state(0);
    let search_total_results = $state(0);
    let active_sort_kind_of_filter = $state('intelligent');
    let sort_ascending_or_descending = $state('desc');
    let search_topic = $state('');
    let card_display_mode = $state('grid');
    let has_loaded = $state(false);
    let search_status = $state<'loading' | 'success' | 'error'>('loading');
    let search_error = $state<string | null>(null);
    let _programmatic_hash_update = false;
    let search_request_id = 0;
    let search_controller: AbortController | null = null;

    const search_heading = $derived(
        search_type === 'all'
            ? 'Search Zig packages & programs'
            : search_type === 'programs'
              ? 'Search Zig programs'
              : 'Search Zig packages'
    );

    const browse_href = $derived(
        searchHref('', {
            sort: 'stars',
            type: search_type === 'programs' ? 'programs' : 'packages'
        })
    );

    const type_label = $derived(
        search_type === 'all' ? 'All' : search_type === 'programs' ? 'Programs' : 'Packages'
    );
    const sort_labels: Record<string, string> = {
        intelligent: 'Intelligent sort',
        stars: 'Stars',
        dependents: 'Depended on',
        recently_updated: 'Recently updated',
        newly_added: 'Newly added',
        name: 'Name',
        forks: 'Forks',
        issues: 'Issues',
        zig_version: 'Zig version'
    };
    const sort_label = $derived(sort_labels[active_sort_kind_of_filter] ?? 'Intelligent sort');
    const direction_label = $derived(
        sort_ascending_or_descending === 'asc' ? 'Ascending' : 'Descending'
    );
    const results_range_start = $derived(
        search_total_results === 0
            ? 0
            : Math.min(
                  (current_search_page - 1) * MAXIMUM_SEARCH_ALLOWED_PER_PAGE + 1,
                  search_total_results
              )
    );
    const results_range_end = $derived(
        Math.min(current_search_page * MAXIMUM_SEARCH_ALLOWED_PER_PAGE, search_total_results)
    );

    let search_input: HTMLInputElement | undefined = $state();

    const filter_chip =
        'inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
    const skeleton_cards = [0, 1, 2, 3, 4, 5];

    function keep_everything_in_sync() {
        if (typeof window === 'undefined') return;

        const params = new SvelteURLSearchParams();
        params.set('search', search_query);
        params.set('sort', active_sort_kind_of_filter);
        params.set('dir', sort_ascending_or_descending);
        params.set('type', search_type);
        params.set('page', String(current_search_page));
        if (search_topic) {
            params.set('topic', search_topic);
        }
        const hash = `#${params.toString()}`;

        if (window.location.hash !== hash) {
            _programmatic_hash_update = true;
            window.location.hash = hash;
        }
    }

    async function load_search_results(page: number, query_override?: string) {
        const requestId = ++search_request_id;
        search_controller?.abort();
        const controller = new AbortController();
        search_controller = controller;

        search_status = 'loading';
        search_error = null;

        try {
            let active_query = (query_override ?? search_query).trim().toLowerCase();
            if (!active_query && !search_topic) {
                active_query = '*';
            }

            const base_url = data.apiBaseUrl || 'https://api.zigistry.dev';
            const params = new SvelteURLSearchParams({
                q: active_query,
                page: String(page),
                per_page: String(MAXIMUM_SEARCH_ALLOWED_PER_PAGE),
                sort: active_sort_kind_of_filter,
                dir: sort_ascending_or_descending
            });
            if (search_topic) {
                params.set('topic', search_topic);
            }

            const fetchSearch = async (endpoint: 'packages' | 'programs') => {
                const url = `${base_url}/search/${endpoint}/?${params.toString()}`;
                return fetchJsonWithRetry<{ items?: SearchResult[]; total?: number; total_pages?: number; page?: number }>(url, {
                    timeoutMs: 10_000,
                    attempts: 3,
                    provider: 'Zigistry API',
                    init: { signal: controller.signal }
                });
            };

            if (search_type === 'all') {
                const [packagesRes, programsRes] = await Promise.all([
                    fetchSearch('packages'),
                    fetchSearch('programs')
                ]);

                if (requestId !== search_request_id) return;

                if (!packagesRes.ok || !programsRes.ok) {
                    throw new Error(packagesRes.error || programsRes.error || 'Search request failed');
                }

                const packagesItems = Array.isArray(packagesRes.data?.items) ? packagesRes.data.items : [];
                const programsItems = Array.isArray(programsRes.data?.items) ? programsRes.data.items : [];
                search_results = [...packagesItems, ...programsItems];

                const packagesTotal = typeof packagesRes.data?.total === 'number' ? packagesRes.data.total : 0;
                const programsTotal = typeof programsRes.data?.total === 'number' ? programsRes.data.total : 0;

                search_total_results = packagesTotal + programsTotal;
                search_total_pages =
                    Math.ceil(search_total_results / MAXIMUM_SEARCH_ALLOWED_PER_PAGE) ||
                    (search_results.length > 0 ? 1 : 0);
                current_search_page = page;
            } else {
                const endpoint = search_type === 'programs' ? 'programs' : 'packages';
                const result = await fetchSearch(endpoint);

                if (requestId !== search_request_id) return;

                if (!result.ok) {
                    throw new Error(result.error || 'Search request failed');
                }

                const items = Array.isArray(result.data?.items) ? result.data.items : [];

                search_results = items;
                search_total_results = typeof result.data?.total === 'number' ? result.data.total : items.length;
                search_total_pages =
                    typeof result.data?.total_pages === 'number'
                        ? result.data.total_pages
                        : items.length > 0
                          ? 1
                          : 0;
                current_search_page = typeof result.data?.page === 'number' ? result.data.page : page;
            }

            has_loaded = true;
            search_status = 'success';
        } catch (cause) {
            if (controller.signal.aborted || requestId !== search_request_id) return;
            console.warn('[search] provider=Zigistry API endpoint=/search reason=' + (cause instanceof Error ? cause.message : String(cause)));
            search_error = 'Could not load search results. Please try again.';
            search_status = 'error';
            // Preserve previously loaded results to avoid flashing empty state on transient failures.
        } finally {
            if (search_controller === controller) {
                search_controller = null;
            }
        }
    }

    async function retry_search() {
        await load_search_results(current_search_page);
    }

    async function go_to_search_page(page: number) {
        if (page < 1 || page > search_total_pages || page === current_search_page) {
            return;
        }

        await load_search_results(page);
        keep_everything_in_sync();
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function sort_data(kind: string) {
        active_sort_kind_of_filter = kind;
        load_search_results(1);
        keep_everything_in_sync();
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function sort_direction_data(direction: string) {
        sort_ascending_or_descending = direction;
        load_search_results(1);
        keep_everything_in_sync();
    }

    async function filter_by_type(type: string) {
        if (type === 'all') {
            search_type = 'all';
        } else if (type === 'programs') {
            search_type = 'programs';
        } else {
            search_type = 'packages';
        }
        current_search_page = 1;
        await load_search_results(1);
        keep_everything_in_sync();
    }

    function submit_search() {
        const value = display_query.trim();

        if (value === '') {
            goto(search_type === 'programs' ? '/programs' : '/');
            return;
        }

        search_query = value;
        load_search_results(1, value);
        keep_everything_in_sync();
    }

    function handle_search_submit(event: SubmitEvent) {
        event.preventDefault();
        submit_search();
    }

    function clear_display_query() {
        display_query = '';
        search_input?.focus();
    }

    async function restore_from_hash() {
        const hash = window.location.hash;
        if (!hash) {
            search_type = 'packages';
            active_sort_kind_of_filter = 'stars';
            sort_ascending_or_descending = 'desc';
            search_query = '*';
            display_query = '';
            current_search_page = 1;
            search_topic = '';
            await load_search_results(1, '*');
            keep_everything_in_sync();
            return;
        }

        const params = new URLSearchParams(hash.replace(/^#/, ''));
        const search = params.get('search')?.trim().toLowerCase() || '';
        const sort = params.get('sort')?.trim() || 'intelligent';
        const dir = params.get('dir')?.trim() || 'desc';
        const type = params.get('type')?.trim() || 'packages';
        const topic = params.get('topic')?.trim().toLowerCase() || '';
        const page = Math.max(parseInt(params.get('page') || '1', 10) || 1, 1);

        active_sort_kind_of_filter = sort;
        sort_ascending_or_descending = dir === 'asc' ? 'asc' : 'desc';
        if (type === 'all' || type === 'libraries' || type === 'programs') {
            search_type = type === 'libraries' ? 'packages' : type;
        } else {
            search_type = type;
        }
        search_topic = topic;
        current_search_page = page;

        search_query = search || '*';
        display_query = search === '*' ? '' : search;
        const effective_query = search || (topic ? undefined : '*');
        await load_search_results(page, effective_query);
    }

    onMount(() => {
        restore_from_hash();

        function on_hashchange() {
            if (_programmatic_hash_update) {
                _programmatic_hash_update = false;
                return;
            }
            restore_from_hash();
        }

        window.addEventListener('hashchange', on_hashchange);

        return () => {
            window.removeEventListener('hashchange', on_hashchange);
        };
    });
</script>

<svelte:head>
    <title>Search Zig Packages, Libraries & Programs | Zigistry</title>
    <meta
        name="description"
        content="Search and filter Zig packages, libraries, and programs by popularity, recent activity, topic, and Zig version. Find your next Zig dependency on Zigistry."
    />
    <link rel="canonical" href="https://zigistry.dev/search" />
    <meta name="robots" content="noindex, follow" />

    <meta property="og:title" content="Search Zig Packages, Libraries & Programs | Zigistry" />
    <meta
        property="og:description"
        content="Search and filter Zig packages, libraries, and programs by popularity, recent activity, topic, and Zig version. Find your next Zig dependency on Zigistry."
    />
    <meta property="og:url" content="https://zigistry.dev/search" />

    <meta name="twitter:title" content="Search Zig Packages, Libraries & Programs | Zigistry" />
    <meta
        name="twitter:description"
        content="Search and filter Zig packages, libraries, and programs by popularity, recent activity, topic, and Zig version. Find your next Zig dependency on Zigistry."
    />
</svelte:head>

<a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-zig-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline-none"
>
    Skip to content
</a>

<SearchFilterSidebar
    onSort={sort_data}
    onType={filter_by_type}
    onDirection={sort_direction_data}
    activeSort={active_sort_kind_of_filter}
    currentDirection={sort_ascending_or_descending}
    activeType={search_type === 'all'
        ? 'all'
        : search_type === 'programs'
          ? 'programs'
          : 'libraries'}
/>

<main id="main-content" tabindex="-1" class="w-full md:pl-64">
    <div class="relative overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800">
        <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,var(--color-zig-400),transparent_70%)] opacity-[0.16] dark:opacity-[0.11]"
        ></div>

        <div class="site-container">
            <section
                class="flex flex-col items-center pt-12 pb-8 text-center sm:pt-16 sm:pb-10"
                aria-labelledby="search-heading"
            >
                <p
                    class="inline-flex items-center gap-2 rounded-full border border-zig-200 bg-zig-50 py-1 pr-3 pl-1 text-xs font-medium tracking-wide text-zig-800 dark:border-zig-500/30 dark:bg-zig-500/10 dark:text-zig-300"
                >
                    <span class="rounded-full bg-zig-400 p-1">
                        <Search
                            class="text-white"
                            stroke-width={1.8}
                            size={18}
                            aria-hidden="true"
                        />
                    </span>
                    Search the Zig registry
                </p>

                <h1
                    id="search-heading"
                    class="mt-5 max-w-3xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl dark:text-white"
                >
                    {search_heading}
                </h1>

                <p
                    class="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300"
                >
                    Search packages and programs from across the Zig ecosystem. Filter by type,
                    popularity, and recent activity.
                </p>

                <form role="search" class="mt-7 w-full max-w-2xl" onsubmit={handle_search_submit}>
                    <div class="flex w-full flex-col items-stretch gap-2 sm:flex-row">
                        <div
                            class="flex flex-1 items-center gap-2 rounded-2xl border border-zinc-300 bg-white p-2 shadow-lg shadow-zinc-200/60 transition-colors focus-within:border-zig-500 focus-within:ring-2 focus-within:ring-zig-500/25 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/30"
                        >
                            <Search
                                size={20}
                                aria-hidden="true"
                                class="pointer-events-none ml-2 shrink-0 text-zinc-400 dark:text-zinc-500"
                            />
                            <label for="search-input" class="sr-only">Search Zig projects</label>
                            <input
                                id="search-input"
                                bind:this={search_input}
                                class="min-w-0 flex-1 appearance-none border-0 bg-transparent px-1 py-3 text-base text-zinc-900 placeholder:text-zinc-500 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-400 [&::-webkit-search-cancel-button]:hidden"
                                type="search"
                                autocomplete="off"
                                spellcheck="false"
                                enterkeyhint="search"
                                placeholder={search_type === 'all'
                                    ? 'Search Zig packages & programs'
                                    : search_type === 'programs'
                                      ? 'Search 2000+ Zig programs'
                                      : 'Search 500+ Zig libraries'}
                                bind:value={display_query}
                            />

                            {#if display_query.length > 0}
                                <button
                                    type="button"
                                    class="flex size-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                    aria-label="Clear search"
                                    onclick={clear_display_query}
                                >
                                    <X size={17} aria-hidden="true" />
                                </button>
                            {/if}

                            <button
                                type="submit"
                                class="inline-flex w-32 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-zig-400 py-3.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:px-4 dark:focus-visible:ring-offset-[#1e1e1e]"
                            >
                                <Search size={16} aria-hidden="true" class="hidden sm:block" />
                                Search
                            </button>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    </div>

    <div class="site-container pt-8 pb-24 sm:pt-10 md:pb-16">
        <section aria-labelledby="search-results-heading">
            <SectionHeader
                id="search-results-heading"
                title="Search results"
                description={search_type === 'programs'
                    ? 'Programs built with Zig, ranked by your selected filters.'
                    : search_type === 'all'
                      ? 'Packages and programs from across the Zig ecosystem.'
                      : 'Packages and libraries from across the Zig ecosystem.'}
                icon={Rocket}
            />

            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div class="text-sm text-zinc-600 dark:text-zinc-400">
                    {#if !has_loaded && search_status !== 'error'}
                        <span class="inline-flex items-center gap-2">
                            <LoadingSpinner
                                size={15}
                                label="Loading search results…"
                                class="text-zig-400 dark:text-zig-400"
                            />
                            <span aria-hidden="true">Loading results…</span>
                        </span>
                    {:else if has_loaded}
                        <RemoteValue
                            status={search_status}
                            value={`${formatCount(search_total_results)} result${search_total_results === 1 ? '' : 's'}`}
                            error={search_error}
                            onRetry={retry_search}
                            label="search result count"
                            minWidth="7rem"
                        />
                    {/if}
                </div>

                {#if has_loaded}
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class={filter_chip}>{type_label}</span>
                        <span class={filter_chip}>
                            {sort_label}{active_sort_kind_of_filter === 'intelligent'
                                ? ''
                                : ` · ${direction_label}`}
                        </span>
                        {#if search_topic}
                            <span class={filter_chip}>Topic: {search_topic}</span>
                        {/if}
                    </div>
                {/if}
            </div>

            {#if search_status === 'error' && has_loaded}
                <div
                    role="alert"
                    class="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
                >
                    <CircleAlert
                        size={17}
                        aria-hidden="true"
                        class="shrink-0 text-zig-400 dark:text-zig-400"
                    />
                    <span class="min-w-0 flex-1"
                        >{search_error ?? 'Could not load search results.'}</span
                    >
                    <button
                        type="button"
                        class="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
                        onclick={retry_search}
                    >
                        Try again
                    </button>
                </div>
            {/if}

            {#if !has_loaded && search_status === 'error'}
                <div
                    role="alert"
                    class="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40"
                >
                    <span
                        aria-hidden="true"
                        class="flex size-11 items-center justify-center rounded-full bg-white text-zinc-400 shadow-sm dark:bg-zinc-800 dark:text-zinc-500"
                    >
                        <CircleAlert size={20} />
                    </span>
                    <p class="text-sm text-zinc-600 dark:text-zinc-400">
                        Could not load search results.
                    </p>
                    <button
                        type="button"
                        class="inline-flex cursor-pointer items-center rounded-lg bg-zig-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                        onclick={retry_search}
                    >
                        Try again
                    </button>
                </div>
            {:else if !has_loaded}
                <div
                    role="status"
                    aria-live="polite"
                    class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                >
                    <span class="sr-only">Loading search results…</span>
                    {#each skeleton_cards as index (index)}
                        <div
                            aria-hidden="true"
                            class="flex min-h-52 flex-col rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
                        >
                            <div class="flex items-start gap-3">
                                <div
                                    class="size-10 shrink-0 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700"
                                ></div>
                                <div class="min-w-0 flex-1 space-y-2">
                                    <div
                                        class="h-3.5 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700"
                                    ></div>
                                    <div
                                        class="h-2.5 w-1/3 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                    ></div>
                                </div>
                                <div
                                    class="h-5 w-10 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800"
                                ></div>
                            </div>
                            <div class="mt-4 space-y-2">
                                <div
                                    class="h-3 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                ></div>
                                <div
                                    class="h-3 w-4/5 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                ></div>
                            </div>
                            <div class="mt-4 flex gap-2">
                                <div
                                    class="h-3 w-14 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                ></div>
                                <div
                                    class="h-3 w-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                ></div>
                                <div
                                    class="h-3 w-12 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                ></div>
                            </div>
                            <div class="mt-auto border-t border-zinc-100 pt-3 dark:border-zinc-800">
                                <div class="flex items-center justify-between gap-3">
                                    <div
                                        class="h-3 w-24 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                    ></div>
                                    <div
                                        class="h-3 w-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                                    ></div>
                                </div>
                            </div>
                        </div>
                    {/each}
                </div>
            {:else if search_total_results === 0}
                <EmptyState
                    title="No results found"
                    message="No projects matched your search. Try a different term or browse the full index."
                    actionHref={browse_href}
                    actionLabel={search_type === 'programs'
                        ? 'Browse all programs'
                        : 'Browse all packages'}
                />
            {:else}
                <section
                    aria-label="Search results"
                    aria-busy={search_status === 'loading'}
                    class={card_display_mode === 'list'
                        ? 'mx-auto flex max-w-5xl flex-col gap-3 transition-opacity'
                        : 'grid w-full grid-cols-1 gap-3 transition-opacity sm:grid-cols-2 xl:grid-cols-3'}
                    class:opacity-60={search_status === 'loading'}
                >
                    {#each search_results as library, index (`${library.provider}/${library.owner_name}/${library.repo_name}/${index}`)}
                        <ProjectCard
                            avatar_url={library.avatar_url}
                            owner_name={library.owner_name}
                            repo_name={library.repo_name}
                            stars={library.stargazer_count}
                            description={library.description}
                            watchers={library.watchers_count}
                            forks={library.fork_count}
                            issues={library.issues_count}
                            provider={library.provider}
                            spdx_id={library.license}
                            minimum_zig_version={library.minimum_zig_version}
                            primary_language={library.primary_language}
                            pushed_at={library.pushed_at}
                            type_of_card={search_type === 'programs'
                                ? 'program-display'
                                : 'packages-display'}
                            variant={card_display_mode}
                        />
                    {/each}
                </section>

                <div
                    class="mt-8 flex flex-col items-center gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800"
                >
                    <p class="text-center text-sm text-zinc-600 dark:text-zinc-400">
                        Showing
                        <span class="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                            >{results_range_start}–{results_range_end}</span
                        >
                        of
                        <span class="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                            >{search_total_results.toLocaleString('en-US')}</span
                        >
                        results
                    </p>

                    {#if search_total_pages > 1}
                        <Pagination
                            currentPage={current_search_page}
                            totalPages={search_total_pages}
                            onPageChange={go_to_search_page}
                            ariaLabel="Search result pages"
                        />
                    {/if}
                </div>
            {/if}
        </section>
    </div>
</main>
