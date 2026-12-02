<script lang="ts">
    import { onMount } from 'svelte';
    import LeftMiniTitle from '@/components/ui/LeftMiniTitle.svelte';
    import ProjectCard from '@/components/project/ProjectCard.svelte';
    import LoadingSpinner from '@/components/ui/LoadingSpinner.svelte';
    import { getApiBaseUrl } from '$lib/api';
    import { GalleryVertical } from '@lucide/svelte';

    let all_props = $props();
    let listElement: HTMLElement | undefined = $state();
    let observer: IntersectionObserver | undefined;

    let items = $state<Array<Record<string, unknown>>>([]);
    let page = $state(1);
    let is_loading = $state(false);
    let error_message = $state<string | null>(null);

    async function loadMore() {
        if (is_loading) return;

        is_loading = true;
        error_message = null;

        try {
            const baseUrl = getApiBaseUrl(window.location.hostname);
            const response = await fetch(
                `${baseUrl}/${all_props.thingy}/scroll/?` + encodeURI('per_page=10&page=' + page)
            );

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const data_res = await response.json();

            if (!Array.isArray(data_res)) {
                throw new Error('Unexpected response shape');
            }

            items = [...items, ...data_res];
            page = page + 1;
        } catch (error) {
            console.error('Failed to load more items:', error);
            error_message = 'Could not load more items.';
        } finally {
            is_loading = false;
        }
    }

    onMount(() => {
        if (!listElement) return;

        observer = new IntersectionObserver(async (e) => {
            if (e[0].isIntersecting && !error_message) {
                await loadMore();
            }
        });
        observer.observe(listElement);

        return () => {
            observer?.disconnect();
            observer = undefined;
        };
    });
</script>

<LeftMiniTitle icon={GalleryVertical} name="View More" />

{#if items.length === 0 && is_loading}
    <div
        class="flex min-h-40 items-center justify-center gap-2 px-4 py-8 text-sm text-gray-600 dark:text-gray-300"
    >
        <LoadingSpinner size={18} label="Loading items…" />
        <span aria-hidden="true">Loading items…</span>
    </div>
{:else if items.length === 0 && error_message}
    <div
        role="alert"
        class="mx-auto my-8 flex max-w-md flex-col items-center gap-3 rounded-xl border border-zinc-200 px-6 py-8 text-center text-sm text-gray-600 dark:border-zinc-700 dark:text-gray-300"
    >
        <p>{error_message}</p>
        <button
            type="button"
            class="rounded-lg border border-zig-500 px-4 py-2 font-medium text-zig-700 transition-colors hover:bg-zig-50 focus-visible:ring-2 focus-visible:ring-zig-400 focus-visible:outline-none dark:text-zig-300 dark:hover:bg-zinc-800"
            onclick={loadMore}
        >
            Try again
        </button>
    </div>
{/if}

<section
    class={all_props.variant === 'list'
        ? 'mx-auto flex max-w-5xl flex-col gap-2 px-4'
        : 'grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'}
>
    <!-- Cards are keyed so appending a page does not recreate existing cards. -->
    {#each items as library, index (`${library.provider}/${library.owner_name}/${library.repo_name}/${index}`)}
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
            type_of_card={all_props.thingy === 'programs' ? 'program-display' : 'packages-display'}
            variant={all_props.variant}
        />
    {/each}
</section>

{#if items.length > 0 && is_loading}
    <div
        class="flex items-center justify-center gap-2 py-4 text-sm text-gray-600 dark:text-gray-300"
    >
        <LoadingSpinner size={18} label="Loading more items…" />
        <span aria-hidden="true">Loading more items…</span>
    </div>
{:else if items.length > 0 && error_message}
    <div
        role="alert"
        class="flex items-center justify-center gap-2 py-4 text-sm text-gray-600 dark:text-gray-300"
    >
        <span>{error_message}</span>
        <button
            type="button"
            class="cursor-pointer font-medium text-zig-700 underline underline-offset-2 hover:text-zig-800 focus-visible:ring-2 focus-visible:ring-zig-400 focus-visible:outline-none dark:text-zig-300 dark:hover:text-zig-200"
            onclick={loadMore}
        >
            Try again
        </button>
    </div>
{/if}

<ul bind:this={listElement}></ul>
