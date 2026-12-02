<script lang="ts">
    import { onDestroy, onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { ArrowRight, Search, Star, X } from '@lucide/svelte';
    import {
        fetchSearchSuggestions,
        searchHref,
        type RecordKind,
        type SearchSuggestion
    } from '$lib/home';
    import LoadingRows from './LoadingRows.svelte';

    let {
        apiBaseUrl,
        kind = 'packages',
        placeholder = kind === 'programs'
            ? 'Search Zig programs and applications…'
            : 'Search Zig packages, libraries and programs…'
    }: {
        apiBaseUrl: string;
        kind?: RecordKind;
        placeholder?: string;
    } = $props();

    const noun = $derived(kind === 'programs' ? 'programs' : 'packages');

    let inputElement: HTMLInputElement | undefined = $state();
    let query = $state('');
    let suggestions = $state<SearchSuggestion[]>([]);
    let isOpen = $state(false);
    let isLoading = $state(false);
    let activeIndex = $state(-1);

    let controller: AbortController | undefined;
    let debounceTimer: ReturnType<typeof setTimeout> | undefined;
    let blurTimer: ReturnType<typeof setTimeout> | undefined;

    const trimmedQuery = $derived(query.trim());
    const showPanel = $derived(isOpen && trimmedQuery.length >= 2);
    const allResultsHref = $derived(searchHref(trimmedQuery, { sort: 'intelligent', type: kind }));
    const activeOptionId = $derived(
        activeIndex >= 0 ? `home-search-option-${activeIndex}` : undefined
    );

    function optionId(index: number) {
        return `home-search-option-${index}`;
    }

    function closePanel() {
        isOpen = false;
        activeIndex = -1;
    }

    function clearSearch() {
        query = '';
        suggestions = [];
        isLoading = false;
        closePanel();
        inputElement?.focus();
    }

    function handleWindowKeydown(event: KeyboardEvent) {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key !== '/') return;

        const target = event.target as HTMLElement | null;
        const tagName = target?.tagName;

        if (
            tagName === 'INPUT' ||
            tagName === 'TEXTAREA' ||
            tagName === 'SELECT' ||
            target?.isContentEditable
        ) {
            return;
        }

        event.preventDefault();
        inputElement?.focus();
    }

    async function loadSuggestions(value: string) {
        const currentController = new AbortController();
        controller?.abort();
        controller = currentController;

        try {
            const results = await fetchSearchSuggestions(
                apiBaseUrl,
                value,
                currentController.signal,
                6,
                kind
            );

            if (currentController.signal.aborted) return;

            suggestions = results;
            activeIndex = -1;
            isOpen = true;
        } catch {
            if (!currentController.signal.aborted) {
                suggestions = [];
            }
        } finally {
            if (controller === currentController) {
                isLoading = false;
            }
        }
    }

    function handleInput(event: Event) {
        const value = (event.currentTarget as HTMLInputElement).value;
        query = value;
        activeIndex = -1;

        if (debounceTimer) clearTimeout(debounceTimer);

        controller?.abort();
        controller = undefined;

        const nextQuery = value.trim();

        if (nextQuery.length < 2) {
            suggestions = [];
            isLoading = false;
            closePanel();
            return;
        }

        isOpen = true;
        isLoading = true;
        debounceTimer = setTimeout(() => {
            void loadSuggestions(nextQuery);
        }, 180);
    }

    function handleFocus() {
        if (trimmedQuery.length >= 2) {
            isOpen = true;
        }
    }

    function handleBlur() {
        if (blurTimer) clearTimeout(blurTimer);

        blurTimer = setTimeout(() => {
            closePanel();
        }, 120);
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.key === 'ArrowDown') {
            if (trimmedQuery.length < 2) return;
            event.preventDefault();
            isOpen = true;

            if (suggestions.length === 0 && !isLoading) {
                isLoading = true;
                void loadSuggestions(trimmedQuery);
                return;
            }

            activeIndex = Math.min(activeIndex + 1, suggestions.length - 1);
            return;
        }

        if (event.key === 'ArrowUp') {
            if (!showPanel) return;
            event.preventDefault();
            activeIndex = Math.max(activeIndex - 1, -1);
            return;
        }

        if (event.key === 'Escape') {
            closePanel();
            return;
        }

        if (event.key === 'Enter' && showPanel && activeIndex >= 0) {
            const suggestion = suggestions[activeIndex];

            if (suggestion) {
                event.preventDefault();
                closePanel();
                void goto(suggestion.href);
            }
        }
    }

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();

        const destination =
            trimmedQuery.length > 0
                ? searchHref(trimmedQuery, { sort: 'intelligent', type: kind })
                : searchHref('', { sort: 'stars', type: kind });

        closePanel();
        inputElement?.blur();
        void goto(destination);
    }

    onMount(() => {
        if (typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches) {
            inputElement?.focus();
        }
    });

    onDestroy(() => {
        controller?.abort();

        if (debounceTimer) clearTimeout(debounceTimer);
        if (blurTimer) clearTimeout(blurTimer);
    });
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<form
    role="search"
    class="relative z-50 mx-auto mt-8 mb-7 w-full max-w-2xl lg:mb-12"
    onsubmit={handleSubmit}
>
    <div
        class="flex items-center gap-2 rounded-2xl border border-zinc-300 bg-white p-2 shadow-lg shadow-zinc-200/60 transition-colors focus-within:border-zig-500 focus-within:ring-2 focus-within:ring-zig-500/25 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/30"
    >
        <Search
            size={20}
            aria-hidden="true"
            class="pointer-events-none ml-2 shrink-0 text-zinc-400 dark:text-zinc-500"
        />

        <label for="home-search" class="sr-only">Search Zig {noun}</label>
        <!-- svelte-ignore a11y_autofocus -->
        <input
            id="home-search"
            bind:this={inputElement}
            bind:value={query}
            type="search"
            name="q"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showPanel}
            aria-controls="home-search-listbox"
            aria-activedescendant={activeOptionId}
            aria-describedby="home-search-hint"
            autocomplete="off"
            spellcheck="false"
            enterkeyhint="search"
            autofocus
            {placeholder}
            class="min-w-0 flex-1 appearance-none border-0 bg-transparent px-1 py-3 text-base text-zinc-900 placeholder:text-zinc-500 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-400 [&::-webkit-search-cancel-button]:hidden"
            oninput={handleInput}
            onfocus={handleFocus}
            onblur={handleBlur}
            onkeydown={handleKeydown}
        />

        {#if query.length > 0}
            <button
                type="button"
                onclick={clearSearch}
                aria-label="Clear search"
                class="flex size-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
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

    <p id="home-search-hint" class="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
        Press
        <kbd
            class="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
            >/</kbd
        >
        to focus ·
        <kbd
            class="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
            >Enter</kbd
        >
        to search
    </p>

    {#if showPanel}
        <div
            class="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto overscroll-contain rounded-xl border border-zinc-200 bg-white text-left shadow-xl shadow-zinc-300/40 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/40"
        >
            {#if isLoading}
                <LoadingRows rows={3} label={`Searching ${noun}`} />
            {:else if suggestions.length > 0}
                <ul id="home-search-listbox" role="listbox" aria-label={`${noun} suggestions`}>
                    {#each suggestions as suggestion, index (suggestion.id)}
                        <li role="presentation">
                            <a
                                id={optionId(index)}
                                role="option"
                                aria-selected={activeIndex === index}
                                tabindex="-1"
                                href={suggestion.href}
                                class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-50 focus:outline-none dark:hover:bg-zinc-800/80 {activeIndex ===
                                index
                                    ? 'bg-zinc-50 dark:bg-zinc-800/80'
                                    : ''}"
                                onmousedown={(event) => event.preventDefault()}
                                onmouseenter={() => (activeIndex = index)}
                                onclick={() => closePanel()}
                            >
                                <div class="min-w-0 flex-1">
                                    <div class="flex items-baseline gap-2">
                                        <span
                                            class="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                                            >{suggestion.name}</span
                                        >
                                        {#if suggestion.owner}
                                            <span
                                                class="truncate text-xs text-zinc-500 dark:text-zinc-400"
                                                >{suggestion.owner}</span
                                            >
                                        {/if}
                                    </div>
                                    {#if suggestion.description}
                                        <p
                                            class="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400"
                                        >
                                            {suggestion.description}
                                        </p>
                                    {/if}
                                </div>
                                <span
                                    class="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400"
                                >
                                    <Star
                                        size={11}
                                        aria-hidden="true"
                                        class="text-zig-500"
                                        fill="currentColor"
                                        stroke="none"
                                    />
                                    {suggestion.starsLabel}
                                </span>
                            </a>
                        </li>
                    {/each}
                </ul>
            {:else}
                <p class="px-4 py-5 text-sm text-zinc-600 dark:text-zinc-400">
                    No {noun} match
                    <span class="font-medium text-zinc-900 dark:text-zinc-100"
                        >“{trimmedQuery}”</span
                    >.
                </p>
            {/if}

            <a
                href={allResultsHref}
                class="flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-medium text-zig-700 transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zig-300 dark:hover:bg-zinc-800"
                onclick={() => closePanel()}
            >
                <span class="truncate">Search all {noun} for “{trimmedQuery}”</span>
                <ArrowRight size={15} aria-hidden="true" class="shrink-0" />
            </a>
        </div>
    {/if}

    <span class="sr-only" aria-live="polite">
        {#if isLoading}
            Searching {noun}…
        {:else if suggestions.length > 0}
            {suggestions.length} suggestions available. Use arrow keys to navigate and Enter to open.
        {:else if trimmedQuery.length >= 2}
            No suggestions. Press Enter to search all {noun}.
        {/if}
    </span>
</form>
