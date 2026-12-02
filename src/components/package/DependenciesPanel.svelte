<script lang="ts">
    import DependencyCard from '@/components/package/DependencyCard.svelte';
    import PackagePanel from '@/components/package/PackagePanel.svelte';

    let {
        dependencies
    }: {
        dependencies: Array<{ name: string; url: string; hash?: string | null }>;
    } = $props();
</script>

<PackagePanel>
    {#if dependencies.length === 0}
        <p class="text-sm text-zinc-500 dark:text-zinc-400">This package has no dependencies.</p>
    {:else}
        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            {#each dependencies as dependency (dependency.url)}
                <DependencyCard
                    name={dependency.name}
                    url={dependency.url}
                    hash={dependency.hash}
                />
            {/each}
        </div>
    {/if}
</PackagePanel>
