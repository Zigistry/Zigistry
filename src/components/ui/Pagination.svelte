<script lang="ts">
    import { ChevronLeft, ChevronRight } from '@lucide/svelte';

    let {
        currentPage,
        totalPages,
        onPageChange,
        ariaLabel = 'Pagination'
    }: {
        currentPage: number;
        totalPages: number;
        onPageChange: (page: number) => void;
        ariaLabel?: string;
    } = $props();

    const pageItems = $derived.by(() => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, index) => index + 1);
        }

        if (currentPage <= 4) {
            return [1, 2, 3, 4, 5, 'ellipsis', totalPages] as const;
        }

        if (currentPage >= totalPages - 3) {
            return [
                1,
                'ellipsis',
                totalPages - 4,
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages
            ] as const;
        }

        return [
            1,
            'ellipsis',
            currentPage - 1,
            currentPage,
            currentPage + 1,
            'ellipsis',
            totalPages
        ] as const;
    });

    const buttonBase =
        'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:focus-visible:ring-offset-[#1e1e1e]';
</script>

<nav aria-label={ariaLabel} class="flex flex-wrap items-center justify-center gap-1.5">
    <button
        type="button"
        class="{buttonBase} border-zinc-200 bg-white text-zinc-700 hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
        aria-label="Previous page"
        disabled={currentPage <= 1}
        onclick={() => onPageChange(Math.max(1, currentPage - 1))}
    >
        <ChevronLeft size={15} aria-hidden="true" />
        <span class="hidden sm:inline">Previous</span>
    </button>

    {#each pageItems as item, index (typeof item === 'number' ? item : `ellipsis-${index}`)}
        {#if item === 'ellipsis'}
            <span
                aria-hidden="true"
                class="inline-flex h-9 min-w-9 items-center justify-center text-sm text-zinc-400 dark:text-zinc-500"
            >
                …
            </span>
        {:else if item === currentPage}
            <button
                type="button"
                class="{buttonBase} border-zig-400 bg-zig-400 text-zinc-950 hover:bg-zig-500 dark:border-zig-500 dark:bg-zig-400 dark:text-zinc-950"
                aria-current="page"
                aria-label={`Page ${item}`}
                onclick={() => onPageChange(item)}
            >
                {item}
            </button>
        {:else}
            <button
                type="button"
                class="{buttonBase} border-zinc-200 bg-white text-zinc-700 hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
                aria-label={`Page ${item}`}
                onclick={() => onPageChange(item)}
            >
                {item}
            </button>
        {/if}
    {/each}

    <button
        type="button"
        class="{buttonBase} border-zinc-200 bg-white text-zinc-700 hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
        aria-label="Next page"
        disabled={currentPage >= totalPages}
        onclick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
    >
        <span class="hidden sm:inline">Next</span>
        <ChevronRight size={15} aria-hidden="true" />
    </button>
</nav>
