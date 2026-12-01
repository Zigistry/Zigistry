<script lang="ts">
    import type { LucideIcon } from '@lucide/svelte';
    import { ArrowRight } from '@lucide/svelte';

    let {
        id,
        title,
        description = '',
        href = '',
        linkLabel = 'View all',
        icon: Icon
    }: {
        id: string;
        title: string;
        description?: string;
        href?: string;
        linkLabel?: string;
        icon?: LucideIcon;
    } = $props();
</script>

<div class="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
    <div class="min-w-0">
        <h2
            {id}
            class="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-100"
        >
            {#if Icon}
                <span
                    aria-hidden="true"
                    class="flex size-8 items-center justify-center rounded-lg bg-zig-100 text-zig-700 dark:bg-zig-500/15 dark:text-zig-300"
                >
                    <Icon size={17} strokeWidth={2.25} />
                </span>
            {/if}
            <span>{title}</span>
        </h2>
        {#if description}
            <p class="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
        {/if}
    </div>

    {#if href}
        <a
            {href}
            class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-zig-700 transition-colors hover:bg-zig-50 hover:text-zig-800 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:text-zig-300 dark:hover:bg-zig-500/10 dark:hover:text-zig-200 dark:focus-visible:ring-offset-[#1e1e1e]"
        >
            {linkLabel}
            <ArrowRight size={14} aria-hidden="true" />
        </a>
    {/if}
</div>
