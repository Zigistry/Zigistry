<script lang="ts">
    import { Check, Copy } from '@lucide/svelte';

    let {
        isPackage,
        versions,
        repositoryGitUrl,
        selectedRelease = $bindable(),
        versionLabel,
        license,
        minimumZigVersion,
        formattedPublishDate,
        absolutePublishDate,
        latestUnstableOption
    }: {
        isPackage: boolean;
        versions: string[];
        repositoryGitUrl: string;
        selectedRelease: string;
        versionLabel: string;
        license?: string | null;
        minimumZigVersion?: string | null;
        formattedPublishDate: string;
        absolutePublishDate: string;
        latestUnstableOption: string;
    } = $props();

    const installCommand = $derived(
        versions.length > 0 && selectedRelease !== latestUnstableOption
            ? `zig fetch --save git+${repositoryGitUrl}#${selectedRelease}`
            : `zig fetch --save git+${repositoryGitUrl}`
    );
    const cloneCommand = $derived(`git clone ${repositoryGitUrl}`);
    const commandToCopy = $derived(isPackage ? installCommand : cloneCommand);

    let copied = $state(false);
    let copiedTimeout: ReturnType<typeof setTimeout> | undefined;

    async function copyCommand() {
        try {
            await navigator.clipboard.writeText(commandToCopy);
            copied = true;
            clearTimeout(copiedTimeout);
            copiedTimeout = setTimeout(() => (copied = false), 2000);
        } catch (error) {
            console.error('Could not copy command:', error);
        }
    }
</script>

<section
    class="border-b border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-[#1e1e1e] dark:text-zinc-100"
>
    <div
        class="site-container grid gap-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-10"
    >
        <div class="min-w-0">
            <div class="mb-2.5 flex flex-wrap items-center gap-2">
                <span
                    class="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
                >
                    {isPackage ? 'Install' : 'Clone'}
                </span>
                {#if isPackage && versions.length > 0}
                    <label class="sr-only" for="version-selection-dropdown"
                        >Repository version</label
                    >
                    <select
                        id="version-selection-dropdown"
                        bind:value={selectedRelease}
                        class="rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-xs text-zinc-700 transition-colors hover:border-zig-100 focus:border-zig-400 focus:ring-2 focus:ring-zig-400/30 focus:outline-none dark:border-zinc-700 dark:bg-[#2a2a2a] dark:text-zinc-200 dark:hover:border-zig-500/50"
                    >
                        {#each versions as releaseName (releaseName)}
                            <option value={releaseName}>{releaseName}</option>
                        {/each}
                        <option value={latestUnstableOption}>latest (unstable)</option>
                    </select>
                {/if}
            </div>
            <div
                class="flex min-w-0 items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-[#2a2a2a]"
            >
                <code
                    class="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-nowrap text-zig-700 sm:text-sm dark:text-zig-200"
                    >{commandToCopy}</code
                >
                <button
                    type="button"
                    class="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-600 dark:bg-[#333] dark:text-zinc-100 dark:hover:border-zig-500/50 dark:hover:bg-zinc-700 dark:hover:text-zig-300"
                    onclick={copyCommand}
                >
                    {#if copied}
                        <Check size={14} aria-hidden="true" />
                        <span aria-live="polite">Copied</span>
                    {:else}
                        <Copy size={14} aria-hidden="true" />
                        <span>Copy</span>
                    {/if}
                </button>
            </div>
        </div>

        <dl
            class="mb-3 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-zinc-200 pt-4 text-xs sm:grid-cols-4 md:border-t-0 md:border-l md:pt-0 md:pl-8 dark:border-zinc-800"
        >
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">Version</dt>
                <dd class="mt-0.5 font-mono text-zinc-900 dark:text-zinc-100">{versionLabel}</dd>
            </div>
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">License</dt>
                <dd class="mt-0.5 text-zinc-900 dark:text-zinc-100">{license || '—'}</dd>
            </div>
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">Zig</dt>
                <dd class="mt-0.5 text-zinc-900 dark:text-zinc-100">
                    {minimumZigVersion ? minimumZigVersion : '—'}
                </dd>
            </div>
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">Updated</dt>
                <dd class="mt-0.5 text-zinc-900 dark:text-zinc-100" title={absolutePublishDate}>
                    {formattedPublishDate}
                </dd>
            </div>
        </dl>
    </div>
</section>
