<script lang="ts">
    import { BookOpen, Clock, ExternalLink, Layers, Package, Scale } from '@lucide/svelte';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';

    let {
        routeThingy,
        isPackage,
        repoName,
        ownerName,
        avatarSrc,
        versionLabel,
        description,
        providerId,
        providerLabel,
        license,
        minimumZigVersion,
        formattedPublishDate,
        absolutePublishDate,
        profileHref,
        repositoryWebUrl,
        documentationUrl
    }: {
        routeThingy: string;
        isPackage: boolean;
        repoName: string;
        ownerName: string;
        avatarSrc: string;
        versionLabel: string;
        description?: string | null;
        providerId: string;
        providerLabel: string;
        license?: string | null;
        minimumZigVersion?: string | null;
        formattedPublishDate: string;
        absolutePublishDate: string;
        profileHref: string;
        repositoryWebUrl: string;
        documentationUrl: string;
    } = $props();
</script>

<section class="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-[#181818]">
    <div class="site-container py-6 sm:py-8">
        <nav class="mb-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <a
                href="/{routeThingy}"
                class="hover:text-zig-700 hover:underline dark:hover:text-zig-400"
                >{isPackage ? 'Packages' : 'Programs'}</a
            >
            <span aria-hidden="true">/</span>
            <a href={profileHref} class="hover:text-zig-700 hover:underline dark:hover:text-zig-400"
                >{ownerName}</a
            >
            <span aria-hidden="true">/</span>
            <span class="text-zinc-700 dark:text-zinc-300">{repoName}</span>
        </nav>

        <div class="flex flex-col gap-6 md:items-start md:justify-between lg:flex-row">
            <div class="flex min-w-0 items-start gap-4">
                <img
                    src={avatarSrc}
                    alt=""
                    width="64"
                    height="64"
                    class="size-14 shrink-0 rounded-xl border border-zinc-200 bg-white object-cover sm:size-16 dark:border-zinc-700 dark:bg-zinc-800"
                />
                <div class="min-w-0">
                    <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h1
                            class="min-w-0 text-2xl font-semibold break-all text-zinc-900 sm:text-3xl dark:text-zinc-50"
                        >
                            {repoName}
                        </h1>
                        <span
                            class="inline-flex shrink-0 items-center rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 font-mono text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                        >
                            {versionLabel}
                        </span>
                    </div>

                    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        by <a
                            href={profileHref}
                            class="font-medium text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-400"
                            >{ownerName}</a
                        >
                    </p>

                    <p
                        class="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300"
                    >
                        {description || 'No description provided.'}
                    </p>

                    <div
                        class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400"
                    >
                        <span class="inline-flex items-center gap-1.5">
                            {#if providerId === 'gh'}
                                <GitHubIcon size={14} />
                            {:else}
                                <Layers size={14} aria-hidden="true" />
                            {/if}
                            {providerLabel}
                        </span>
                        {#if license}
                            <span class="inline-flex items-center gap-1.5" title="License">
                                <Scale size={14} aria-hidden="true" />
                                {license}
                            </span>
                        {/if}
                        {#if minimumZigVersion}
                            <span
                                class="inline-flex items-center gap-1.5"
                                title="Minimum Zig version"
                            >
                                <Package size={14} aria-hidden="true" />
                                Zig {minimumZigVersion}
                            </span>
                        {/if}
                        <span class="inline-flex items-center gap-1.5" title={absolutePublishDate}>
                            <Clock size={14} aria-hidden="true" />
                            Updated {formattedPublishDate}
                        </span>
                    </div>
                </div>
            </div>

            <div class="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <a
                    href={repositoryWebUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/60 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
                >
                    {#if providerId === 'gh'}
                        <GitHubIcon size={16} />
                    {:else}
                        <Layers size={16} aria-hidden="true" />
                    {/if}
                    Repository
                </a>
                {#if isPackage && documentationUrl}
                    <a
                        href={documentationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-zig-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none"
                    >
                        <BookOpen size={16} aria-hidden="true" />
                        Documentation
                        <ExternalLink size={14} aria-hidden="true" />
                    </a>
                {/if}
            </div>
        </div>
    </div>
</section>
