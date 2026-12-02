<script lang="ts">
    let {
        items
    }: {
        items: Array<{ label: string; value: string }>;
    } = $props();
</script>

<dl
    class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm sm:gap-x-8 md:ml-auto md:justify-end"
    aria-label="Registry statistics"
>
    {#each items as item (item.label)}
        <div class="flex flex-row-reverse items-baseline gap-1.5">
            <dt class="text-zinc-500 dark:text-zinc-400">{item.label}</dt>
            <dd class="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                {item.value}
            </dd>
        </div>
    {/each}
</dl>
