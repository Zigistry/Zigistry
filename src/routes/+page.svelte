<script lang="ts">
    import { goto } from '$app/navigation';
    import type { PageData } from './$types';
    import LeftMiniTitle from '@/components/LeftMiniTitle.svelte';
    import Card from '@/components/Card.svelte';
    import Infinite_Scroll from '@/components/InfiniteScroll.svelte';
    import ViewMoreBulge from '@/components/ViewMoreBulge.svelte';
    import Badges from '@/components/Badges.svelte';
    import {
        Rocket,
        CircleFadingArrowUp,
        Gamepad2,
        Star,
        Globe,
        AppWindow,
        Search
    } from '@lucide/svelte';

    let { data }: { data: PageData } = $props();
    let search_query = $state('');
    let card_display_mode = $state('grid');

    function handle_search(e: any) {
        const value = e.target.value.trim();
        if (e.key === 'Enter' && value !== '') {
            const hash = `#search=${encodeURIComponent(value)}&sort=intelligent&type=packages`;
            goto(`/search${hash}`);
        }
    }
</script>

<svelte:head>
    <title>Zigistry: A Packages and Programs registry for Zig programming language</title>
    <meta
        name="description"
        content="A packages and programs registry for the Zig programming language. Browse packages and programs."
    />
    <link rel="canonical" href="https://zigistry.dev/" />
    <meta
        property="og:title"
        content="Zigistry: A Packages and Programs registry for Zig programming language"
    />
    <meta
        property="og:description"
        content="A packages and programs registry for the Zig programming language. Browse packages and programs."
    />
    <meta property="og:url" content="https://zigistry.dev/" />
    <meta
        name="twitter:title"
        content="Zigistry: A Packages and Programs registry for Zig programming language"
    />
    <meta
        name="twitter:description"
        content="A packages and programs registry for the Zig programming language. Browse packages and programs."
    />
</svelte:head>
<div class="relative overflow-hidden px-4 pt-16 pb-14 sm:px-6 sm:pt-20 sm:pb-16">
    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(250,204,21,0.18),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(250,204,21,0.12),transparent_70%)]"
    ></div>
    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-white to-transparent dark:from-[#1a1a1a]"
    ></div>

    <div class="searchArea mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <div
            class="mb-5 inline-flex items-center gap-2 rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1 text-xs font-medium tracking-wide text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-300"
        >
            <span class="h-1.5 w-1.5 rounded-full bg-yellow-500"></span>
            The Zig package registry
        </div>

        <h1
            class="max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white"
        >
            Discover <span class="text-yellow-500 dark:text-yellow-400">Zig</span> packages
        </h1>
        <p
            class="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
        >
            Search, explore, and evaluate libraries from across the Zig ecosystem — all in one
            place.
        </p>

        <div class="mt-8 w-full max-w-2xl">
            <div
                class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/80 p-2 shadow-lg shadow-slate-200/60 backdrop-blur-sm sm:flex-row sm:items-center dark:border-slate-700 dark:bg-[#242424]/90 dark:shadow-black/20"
            >
                <div class="relative flex-1">
                    <Search
                        size={18}
                        class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                    />
                    <label for="hero-search" class="sr-only">Search Zig packages</label>
                    <input
                        id="hero-search"
                        class="block w-full rounded-xl border-0 bg-transparent py-3 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 ring-0 outline-none focus:ring-0 dark:text-white dark:placeholder-slate-500"
                        type="text"
                        placeholder="Search 500+ Zig libraries..."
                        bind:value={search_query}
                        onkeyup={handle_search}
                    />
                </div>

                <div class="flex items-center gap-2 px-1 pb-1 sm:px-0 sm:pr-1 sm:pb-0">
                    <label for="dropDownID" class="sr-only">Display mode</label>
                    <div
                        class="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-[#1d1d1d]"
                    >
                        <button
                            type="button"
                            aria-pressed={card_display_mode === 'grid'}
                            onclick={() => (card_display_mode = 'grid')}
                            class="rounded-lg px-3 py-2 text-sm font-medium transition-colors {card_display_mode ===
                            'grid'
                                ? 'bg-white text-slate-900 shadow-sm dark:bg-[#2e2e2e] dark:text-white'
                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}"
                        >
                            Grid
                        </button>
                        <button
                            type="button"
                            aria-pressed={card_display_mode === 'list'}
                            onclick={() => (card_display_mode = 'list')}
                            class="rounded-lg px-3 py-2 text-sm font-medium transition-colors {card_display_mode ===
                            'list'
                                ? 'bg-white text-slate-900 shadow-sm dark:bg-[#2e2e2e] dark:text-white'
                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}"
                        >
                            List
                        </button>
                    </div>
                    <select
                        id="dropDownID"
                        class="sr-only"
                        value={card_display_mode}
                        onchange={(e) => (card_display_mode = e.currentTarget.value)}
                    >
                        <option value="grid">Grid</option>
                        <option value="list">List</option>
                    </select>
                </div>
            </div>
            <p class="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Press <kbd
                    class="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-sans text-[11px] dark:border-slate-600 dark:bg-slate-800"
                    >Enter</kbd
                > to search
            </p>
        </div>

        <div class="mt-6">
            <Badges type="packages" />
        </div>
    </div>
</div>
<div>
    <LeftMiniTitle icon={Rocket} name="Recently Released" />
    <section
        class={card_display_mode === 'list'
            ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
            : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
    >
        {@html '<!--What!!!! package is a reserved keyword!!!!!!-->'}
        {#each data.top_10_latest_repos as library}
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
                type_of_card="packages-display"
                variant={card_display_mode}
            />
        {/each}
    </section>
    <ViewMoreBulge
        href="/search#search=&sort=newly_added&type=packages"
        label="View More Recently Released"
    />

    <LeftMiniTitle icon={CircleFadingArrowUp} name="Recently Updated" />
    <section
        class={card_display_mode === 'list'
            ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
            : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
    >
        {#each data.recently_updated as library}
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
                type_of_card="packages-display"
                variant={card_display_mode}
            />
        {/each}
    </section>
    <ViewMoreBulge
        href="/search#search=&sort=recently_updated&type=packages"
        label="View More Recently Updated"
    />

    <LeftMiniTitle icon={Star} name="Most Used" />
    <section
        class={card_display_mode === 'list'
            ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
            : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
    >
        {#each data.most_used as library}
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
                type_of_card="packages-display"
                variant={card_display_mode}
            />
        {/each}
    </section>
    <ViewMoreBulge href="/search#search=&sort=stars&type=packages" label="View More Most Used" />

    <LeftMiniTitle icon={Gamepad2} name="Famous Game libs" />
    <section
        class={card_display_mode === 'list'
            ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
            : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
    >
        {#each data.games.slice(0, 10) as library}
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
                type_of_card="packages-display"
                variant={card_display_mode}
            />
        {/each}
    </section>
    <ViewMoreBulge
        href="/search#search=&sort=stars&type=packages&topic=game"
        label="View More Game Libs"
    />

    <LeftMiniTitle icon={Globe} name="Famous Web libs" />
    <section
        class={card_display_mode === 'list'
            ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
            : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
    >
        {#each data.web.slice(0, 10) as library}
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
                type_of_card="packages-display"
                variant={card_display_mode}
            />
        {/each}
    </section>
    <ViewMoreBulge
        href="/search#search=&sort=stars&type=packages&topic=web"
        label="View More Web Libs"
    />

    <LeftMiniTitle icon={AppWindow} name="Famous GUI libs" />
    <section
        class={card_display_mode === 'list'
            ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
            : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
    >
        {#each data.gui.slice(0, 10) as library}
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
                type_of_card="packages-display"
                variant={card_display_mode}
            />
        {/each}
    </section>
    <ViewMoreBulge
        href="/search#search=&sort=stars&type=packages&topic=gui"
        label="View More GUI Libs"
    />
    <Infinite_Scroll thingy="packages" variant={card_display_mode} />
</div>
