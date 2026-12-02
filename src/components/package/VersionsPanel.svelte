<script lang="ts">
    import PackagePanel from '@/components/package/PackagePanel.svelte';

    let {
        allVersions,
        versions,
        routeThingy,
        providerId,
        ownerName,
        repoName,
        defaultBranchName
    }: {
        allVersions: string[];
        versions: string[];
        routeThingy: string;
        providerId: string;
        ownerName: string;
        repoName: string;
        defaultBranchName?: string | null;
    } = $props();

    const providerSegment = $derived(providerId === 'gh' ? 'github' : 'codeberg');
    const detailBase = $derived(`/${routeThingy}/${providerSegment}/${ownerName}/${repoName}`);
</script>

<PackagePanel>
    {#if allVersions.length === 0}
        <p class="text-sm text-zinc-500 dark:text-zinc-400">This package has no versions.</p>
    {:else}
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead
                    class="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
                >
                    <tr>
                        <th class="py-2 pr-4 font-medium">Version</th>
                        <th class="py-2 font-medium">Source</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800">
                    <tr>
                        <td class="py-2.5 pr-4">
                            <a
                                href={detailBase}
                                class="font-mono font-medium text-zig-700 hover:underline dark:text-zig-400"
                                >{defaultBranchName || 'main'}</a
                            >
                        </td>
                        <td class="py-2.5 text-zinc-500 dark:text-zinc-400">default branch</td>
                    </tr>
                    {#each versions as releaseName (releaseName)}
                        <tr>
                            <td class="py-2.5 pr-4">
                                <a
                                    href="{detailBase}/versions/{releaseName}"
                                    class="font-mono font-medium text-zig-700 hover:underline dark:text-zig-400"
                                    >{releaseName}</a
                                >
                            </td>
                            <td class="py-2.5 text-zinc-500 dark:text-zinc-400">tag</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    {/if}
</PackagePanel>
