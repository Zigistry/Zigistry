<script lang="ts">
    import {
        AppWindow,
        ArrowDown,
        ArrowDownAZ,
        ArrowUp,
        CalendarPlus,
        CircleAlert,
        Clock3,
        Filter,
        GitFork,
        Group,
        Package,
        Sparkles,
        Star,
        Tag,
        Users,
        X
    } from '@lucide/svelte';
    import type { LucideIcon } from '@lucide/svelte';

    let isOpen = $state(false);

    let {
        onSort,
        onType,
        onDirection,
        activeType = 'all',
        activeSort = 'intelligent',
        currentDirection = 'desc'
    }: {
        onSort: (value: string) => void;
        onType: (value: string) => void;
        onDirection: (value: string) => void;
        activeType?: string;
        activeSort?: string;
        currentDirection?: string;
    } = $props();

    const typeOptions: Array<{ value: string; label: string; icon: LucideIcon }> = [
        { value: 'all', label: 'All', icon: Group },
        { value: 'libraries', label: 'Libraries', icon: Package },
        { value: 'programs', label: 'Programs', icon: AppWindow }
    ];

    const sortOptions: Array<{ value: string; label: string; icon: LucideIcon }> = [
        { value: 'intelligent', label: 'Intelligent Sort', icon: Sparkles },
        { value: 'stars', label: 'Stars', icon: Star },
        { value: 'dependents', label: 'Depended On', icon: Users },
        { value: 'recently_updated', label: 'Recently Updated', icon: Clock3 },
        { value: 'newly_added', label: 'Newly Added', icon: CalendarPlus },
        { value: 'name', label: 'Name', icon: ArrowDownAZ },
        { value: 'forks', label: 'Forks', icon: GitFork },
        { value: 'issues', label: 'Issues', icon: CircleAlert },
        { value: 'zig_version', label: 'Zig Version', icon: Tag }
    ];

    function optionClass(active: boolean) {
        return `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none ${
            active
                ? 'bg-zig-50 text-zig-800 dark:bg-zig-500/10 dark:text-zig-300'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
        }`;
    }
</script>

{#if !isOpen}
    <button
        class="fixed right-4 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zig-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-zinc-950/20 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none md:hidden dark:focus-visible:ring-offset-[#1e1e1e]"
        onclick={() => (isOpen = true)}
        aria-label="Open filters"
    >
        <Filter size={16} aria-hidden="true" />
        Filters
    </button>
{/if}

{#if isOpen}
    <button
        type="button"
        class="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm md:hidden"
        aria-label="Close filters"
        onclick={() => (isOpen = false)}
    ></button>
{/if}

<aside
    class="fixed top-16.5 left-0 z-50 h-[calc(100vh-66px)] w-64 border-r border-zinc-200 bg-white transition-transform md:z-40 dark:border-zinc-800 dark:bg-[#1e1e1e] {isOpen
        ? 'translate-x-0'
        : '-translate-x-full'} md:translate-x-0"
>
    <button
        class="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none md:hidden dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        onclick={() => (isOpen = false)}
        aria-label="Close filters"
    >
        <X size={18} aria-hidden="true" />
    </button>

    <div class="flex h-full flex-col">
        <button
            type="button"
            class="flex cursor-pointer items-center gap-2 border-b border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-600 transition-colors hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zig-300"
            onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            <ArrowUp size={16} aria-hidden="true" />
            Go to top
        </button>

        <div class="flex-1 overflow-y-auto px-3 py-5">
            <h2
                class="px-3 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
            >
                Type
            </h2>
            <div class="mt-2 flex flex-col gap-1">
                {#each typeOptions as option (option.value)}
                    {@const OptionIcon = option.icon}
                    <button
                        type="button"
                        class={optionClass(activeType === option.value)}
                        aria-pressed={activeType === option.value}
                        onclick={() => {
                            onType(option.value);
                            isOpen = false;
                        }}
                    >
                        <OptionIcon size={16} aria-hidden="true" />
                        {option.label}
                    </button>
                {/each}
            </div>

            <div class="my-5 border-t border-zinc-200 dark:border-zinc-800"></div>

            <div class="mb-2 flex items-center justify-between gap-2 px-3">
                <h2
                    class="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
                >
                    Sort by
                </h2>
                {#if activeSort !== 'intelligent'}
                    <button
                        type="button"
                        class="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
                        onclick={() => onDirection(currentDirection === 'desc' ? 'asc' : 'desc')}
                        aria-label="Toggle sort direction"
                    >
                        {#if currentDirection === 'desc'}
                            <ArrowDown size={13} aria-hidden="true" />
                            <span>Desc</span>
                        {:else}
                            <ArrowUp size={13} aria-hidden="true" />
                            <span>Asc</span>
                        {/if}
                    </button>
                {/if}
            </div>

            <div class="flex flex-col gap-1">
                {#each sortOptions as option (option.value)}
                    {@const OptionIcon = option.icon}
                    <button
                        type="button"
                        class={optionClass(activeSort === option.value)}
                        aria-pressed={activeSort === option.value}
                        onclick={() => {
                            onSort(option.value);
                            isOpen = false;
                        }}
                    >
                        <OptionIcon size={16} aria-hidden="true" />
                        {option.label}
                    </button>
                {/each}
            </div>
        </div>
    </div>
</aside>
