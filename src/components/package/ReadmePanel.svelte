<script lang="ts">
    import LoadingSpinner from '@/components/ui/LoadingSpinner.svelte';
    import PackagePanel from '@/components/package/PackagePanel.svelte';

    let {
        status,
        error,
        html,
        onRetry
    }: {
        status: 'loading' | 'success' | 'error';
        error: string | null;
        html: string;
        onRetry: () => void;
    } = $props();
</script>

<PackagePanel>
    {#if status === 'loading'}
        <div
            class="flex min-h-40 items-center justify-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"
        >
            <LoadingSpinner size={18} label="Loading readme…" />
            <span aria-hidden="true">Loading readme…</span>
        </div>
    {:else if status === 'error'}
        <div
            role="alert"
            class="flex flex-col items-start gap-3 py-8 text-sm text-zinc-600 dark:text-zinc-300"
        >
            <p>{error}</p>
            <button
                type="button"
                class="rounded-lg border border-zig-500 px-4 py-2 font-medium text-zig-700 transition-colors hover:bg-zig-50 focus-visible:ring-2 focus-visible:ring-zig-400 focus-visible:outline-none dark:text-zig-300 dark:hover:bg-zinc-800"
                onclick={onRetry}
            >
                Try again
            </button>
        </div>
    {:else}
        <div class="readmeDiv prose max-w-none prose-zinc dark:prose-invert">
            <!-- Already sanitized by prepareReadmeHtml() when the README loads. -->
            {@html html}
        </div>
    {/if}
</PackagePanel>
