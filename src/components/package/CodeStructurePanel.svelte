<script lang="ts">
    import { File, Folder } from '@lucide/svelte';
    import PackagePanel from '@/components/package/PackagePanel.svelte';

    let {
        directories,
        files,
        dirUrlPrefix,
        fileUrlPrefix
    }: {
        directories: string[];
        files: string[];
        dirUrlPrefix: string;
        fileUrlPrefix: string;
    } = $props();
</script>

<PackagePanel>
    <ul class="space-y-0.5 font-mono text-sm">
        {#if directories.length > 0}
            {#each directories as dir (dir)}
                <li class="flex items-center gap-2">
                    <Folder size={15} aria-hidden="true" class="shrink-0 text-blue-500" />
                    <a
                        href="{dirUrlPrefix}/{dir}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-400"
                        >{dir}/</a
                    >
                </li>
            {/each}
        {/if}
        {#if files.length > 0}
            {#each files as file (file)}
                <li class="flex items-center gap-2">
                    <File size={15} aria-hidden="true" class="shrink-0 text-zig-500" />
                    <a
                        href="{fileUrlPrefix}/{file}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-400"
                        >{file}</a
                    >
                </li>
            {/each}
        {/if}
    </ul>
</PackagePanel>
