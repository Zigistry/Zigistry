<script lang="ts">
    let {
        rows = 3,
        label = 'Loading'
    }: {
        rows?: number;
        label?: string;
    } = $props();
</script>

<div class="space-y-2 p-3" role="status" aria-live="polite">
    <span class="sr-only">{label}</span>
    {#each Array(rows) as _, index (index)}
        <div class="flex items-center gap-3 px-1 py-1.5" aria-hidden="true">
            <div
                class="size-8 shrink-0 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700"
            ></div>
            <div class="min-w-0 flex-1 space-y-1.5">
                <div
                    class="h-3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700"
                    style={`width: ${58 - index * 8}%`}
                ></div>
                <div
                    class="h-2.5 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800"
                    style={`width: ${82 - index * 6}%`}
                ></div>
            </div>
        </div>
    {/each}
</div>
