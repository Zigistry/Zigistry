<script lang="ts">
    import { Package } from '@lucide/svelte';
    import PackagePanel from '@/components/package/PackagePanel.svelte';

    let { dependents }: { dependents: string[] } = $props();
</script>

<PackagePanel>
    {#if dependents.length === 0}
        <p class="text-sm text-zinc-500 dark:text-zinc-400">This package has no dependents.</p>
    {:else}
        <ul class="divide-y divide-zinc-100 dark:divide-zinc-800">
            {#each dependents as dependent (dependent)}
                {@const dependent_iter = dependent.split('/')}
                {@const url = `/packages/${dependent_iter[0] === 'gh' ? 'github' : 'codeberg'}/${dependent_iter[1]}/${dependent_iter[2]}`}
                <li>
                    <a
                        href={url}
                        class="flex items-center gap-2 py-2.5 font-mono text-sm text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                    >
                        <Package size={14} aria-hidden="true" class="shrink-0 text-zinc-400" />
                        <span class="truncate">{dependent_iter[1]}/{dependent_iter[2]}</span>
                    </a>
                </li>
            {/each}
        </ul>
    {/if}
</PackagePanel>
