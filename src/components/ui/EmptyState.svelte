<script lang="ts">
    import { PackageOpen } from '@lucide/svelte';

    let {
        title = 'No packages found',
        message = 'There is nothing to show here yet. Try browsing all packages instead.',
        actionHref = '',
        actionLabel = 'Browse all packages'
    }: {
        title?: string;
        message?: string;
        actionHref?: string;
        actionLabel?: string;
    } = $props();
</script>

<div
    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40"
>
    <span
        aria-hidden="true"
        class="flex size-11 items-center justify-center rounded-full bg-white text-zinc-400 shadow-sm dark:bg-zinc-800 dark:text-zinc-500"
    >
        <PackageOpen size={20} />
    </span>
    <h3 class="mt-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">{title}</h3>
    <p class="mt-1 max-w-md text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
    {#if actionHref}
        <a
            href={actionHref}
            class="mt-4 inline-flex cursor-pointer items-center rounded-lg bg-zig-400 px-3.5 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
        >
            {actionLabel}
        </a>
    {/if}
</div>
