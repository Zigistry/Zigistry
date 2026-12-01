<script lang="ts">
    import { onMount } from 'svelte';
    import { SvelteURLSearchParams } from 'svelte/reactivity';
    import { goto } from '$app/navigation';
    import type { PageData } from './$types';
    import Card from '@/components/Card.svelte';
    import EmptyState from '@/components/home/EmptyState.svelte';
    import SectionHeader from '@/components/home/SectionHeader.svelte';
    import LoadingSpinner from '@/components/LoadingSpinner.svelte';
    import RemoteValue from '@/components/RemoteValue.svelte';
    import SearchSortSidebar from '@/components/SearchSortSidebar.svelte';
    import { searchHref } from '$lib/home';
    import { CircleAlert, Rocket, Search } from '@lucide/svelte';
    import { PaginationNav } from 'flowbite-svelte';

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

    const search_heading = $derived(
        search_type === 'all'
            ? 'Search Ziglang Packages & Programs'
            : search_type === 'programs'
              ? 'Search Ziglang Programs'
              : 'Search Ziglang Packages'
    );

    const browse_href = $derived(
        searchHref('', {
            sort: 'stars',
            type: search_type === 'programs' ? 'programs' : 'packages'
        })
    );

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

            if (search_type === 'all') {
                const [packagesResponse, programsResponse] = await Promise.all([
                    fetch(`${base_url}/search/packages/?${params.toString()}`),
                    fetch(`${base_url}/search/programs/?${params.toString()}`)
                ]);

                if (!packagesResponse.ok || !programsResponse.ok) {
                    throw new Error('Search request failed');
                }

                const [packagesRes, programsRes] = await Promise.all([
                    packagesResponse.json(),
                    programsResponse.json()
                ]);

                const packagesItems = Array.isArray(packagesRes?.items) ? packagesRes.items : [];
                const programsItems = Array.isArray(programsRes?.items) ? programsRes.items : [];
                search_results = [...packagesItems, ...programsItems];

                const packagesTotal =
                    typeof packagesRes?.total === 'number' ? packagesRes.total : 0;
                const programsTotal =
                    typeof programsRes?.total === 'number' ? programsRes.total : 0;

                search_total_results = packagesTotal + programsTotal;
                search_total_pages =
                    Math.ceil(search_total_results / MAXIMUM_SEARCH_ALLOWED_PER_PAGE) ||
                    (search_results.length > 0 ? 1 : 0);
                current_search_page = page;
            } else {
                const endpoint = search_type === 'programs' ? 'programs' : 'packages';
                const response = await fetch(
                    `${base_url}/search/${endpoint}/?${params.toString()}`
                );

                if (!response.ok) {
                    throw new Error('Search request failed');
                }

                const result = await response.json();
                const items = Array.isArray(result?.items) ? result.items : [];

                search_results = items;
                search_total_results =
                    typeof result?.total === 'number' ? result.total : items.length;
                search_total_pages =
                    typeof result?.total_pages === 'number'
                        ? result.total_pages
                        : items.length > 0
                          ? 1
                          : 0;
                current_search_page = typeof result?.page === 'number' ? result.page : page;
            }

            has_loaded = true;
            search_status = 'success';
        } catch (cause) {
            console.error('Failed to load search results:', cause);
            search_error = 'Could not load search results.';
            search_status = 'error';
        }
    }

    async function retry_search() {
        await restore_from_hash();
        keep_everything_in_sync();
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

    function handle_search_keydown(event: KeyboardEvent) {
        if (event.key !== 'Enter') return;

        event.preventDefault();
        submit_search();
    }

    async function restore_from_hash() {
        const hash = window.location.hash;
        if (!hash) {
            search_type = 'all';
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
    <title>Search results - Zigistry</title>
    <meta name="description" content="Search results for Zig packages and programs on Zigistry." />
    <meta name="robots" content="noindex, follow" />
</svelte:head>

<a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-zig-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline-none"
>
    Skip to content
</a>

<SearchSortSidebar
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
    {#if !has_loaded && search_status === 'error'}
        <div class="site-container py-16">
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
                    class="inline-flex items-center rounded-lg bg-zig-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-400 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                    onclick={retry_search}
                >
                    Try again
                </button>
            </div>
        </div>
    {:else if !has_loaded}
        <div class="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
            <LoadingSpinner size={22} label="Loading search results…" />
            <p class="text-sm text-zinc-500 dark:text-zinc-400" aria-hidden="true">
                Loading search results…
            </p>
        </div>
    {:else}
        <div class="relative overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800">
            <div
                aria-hidden="true"
                class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,var(--color-zig-400),transparent_70%)] opacity-[0.16] dark:opacity-[0.11]"
            ></div>

            <div class="site-container">
                <section
                    class="flex flex-col items-center pt-12 pb-8 text-center sm:pt-16"
                    aria-labelledby="search-heading"
                >
                    <h1
                        id="search-heading"
                        class="max-w-3xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-white"
                    >
                        {search_heading}
                    </h1>

                    <div
                        class="mt-7 flex w-full max-w-2xl flex-col items-stretch gap-2 sm:flex-row"
                    >
                        <div class="sm:w-32">
                            <label for="search-display-mode" class="sr-only">Display</label>
                            <select
                                id="search-display-mode"
                                class="h-full w-full cursor-pointer rounded-2xl border border-zinc-300 bg-white px-3 py-3 text-sm font-medium text-zinc-700 shadow-sm transition-colors focus:border-zig-500 focus:ring-2 focus:ring-zig-500/25 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                                onchange={(event) =>
                                    (card_display_mode = event.currentTarget.value)}
                            >
                                <option value="grid">Grid</option>
                                <option value="list">List</option>
                            </select>
                        </div>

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
                                onkeydown={handle_search_keydown}
                            />
                        </div>
                    </div>

                    <p class="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                        Press
                        <kbd
                            class="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                            >Enter</kbd
                        >
                        to search
                    </p>
                </section>
            </div>
        </div>

        <div class="site-container pt-8 pb-16 sm:pt-10">
            <section aria-labelledby="search-results-heading">
                <SectionHeader id="search-results-heading" title="Search results" icon={Rocket} />

                <p class="-mt-2 mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                    <RemoteValue
                        status={search_status}
                        value={`${search_total_results} result${search_total_results === 1 ? '' : 's'}`}
                        error={search_error}
                        onRetry={retry_search}
                        label="search result count"
                        minWidth="7rem"
                    />
                </p>

                {#if search_total_results === 0}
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
                        class={card_display_mode === 'list'
                            ? 'mx-auto flex max-w-5xl flex-col gap-3'
                            : 'grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3'}
                    >
                        {#each search_results as library, index (`${library.provider}/${library.owner_name}/${library.repo_name}/${index}`)}
                            <Card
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
                        class="mt-8 flex flex-col items-center gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800"
                    >
                        <p class="text-sm text-zinc-600 dark:text-zinc-400">
                            Showing
                            <span class="font-semibold text-zinc-900 dark:text-zinc-100"
                                >{current_search_page}</span
                            >
                            of
                            <span class="font-semibold text-zinc-900 dark:text-zinc-100"
                                >{search_total_pages}</span
                            >
                            entries
                        </p>
                        <PaginationNav
                            currentPage={current_search_page}
                            totalPages={search_total_pages}
                            onPageChange={go_to_search_page}
                            layout="navigation"
                            classes={{
                                active: 'border-zig-400 bg-zig-50 text-zig-700 dark:border-zig-500/50 dark:bg-zig-500/15 dark:text-zig-300'
                            }}
                        />
                    </div>
                {/if}
            </section>
        </div>
    {/if}
</main>
