<script lang="ts">
    import {
        BookOpen,
        CalendarDays,
        CircleDotDashed,
        Clock,
        ExternalLink,
        Eye,
        Folder,
        GitFork,
        Layers,
        Package,
        Star
    } from '@lucide/svelte';
    import { formatCount } from '$lib/numbers';

    let {
        stars,
        watchers,
        forks,
        issues,
        versionLabel,
        license,
        minimumZigVersion,
        formattedPublishDate,
        absolutePublishDate,
        providerLabel,
        dependencyCount,
        dependentCount,
        showDependents,
        projectEntryCount,
        showStructure,
        versionCount,
        repositoryWebUrl,
        documentationUrl,
        isPackage,
        activeTab = $bindable()
    }: {
        stars: number | null;
        watchers: number | null;
        forks: number | null;
        issues: number | null;
        versionLabel: string;
        license?: string | null;
        minimumZigVersion?: string | null;
        formattedPublishDate: string;
        absolutePublishDate: string;
        providerLabel: string;
        dependencyCount: number;
        dependentCount: number;
        showDependents: boolean;
        projectEntryCount: number;
        showStructure: boolean;
        versionCount: number;
        repositoryWebUrl: string;
        documentationUrl: string;
        isPackage: boolean;
        activeTab: string;
    } = $props();
</script>

<aside class="space-y-5">
    <section
        class="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#1e1e1e]"
    >
        <h2
            class="mb-3 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
        >
            Stats
        </h2>
        <div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900/60">
                <div class="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                    <Star
                        size={14}
                        aria-hidden="true"
                        class="text-zig-500"
                        fill="currentColor"
                        stroke="none"
                    />
                    <span class="text-xs">Stars</span>
                </div>
                <div
                    class="mt-1 text-lg font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                >
                    {formatCount(stars)}
                </div>
            </div>
            <div class="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900/60">
                <div class="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                    <Eye size={14} aria-hidden="true" />
                    <span class="text-xs">Watchers</span>
                </div>
                <div
                    class="mt-1 text-lg font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                >
                    {formatCount(watchers)}
                </div>
            </div>
            <div class="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900/60">
                <div class="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                    <GitFork size={14} aria-hidden="true" />
                    <span class="text-xs">Forks</span>
                </div>
                <div
                    class="mt-1 text-lg font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                >
                    {formatCount(forks)}
                </div>
            </div>
            <div class="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900/60">
                <div class="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                    <CircleDotDashed size={14} aria-hidden="true" />
                    <span class="text-xs">Issues</span>
                </div>
                <div
                    class="mt-1 text-lg font-semibold text-zinc-900 tabular-nums dark:text-zinc-100"
                >
                    {formatCount(issues)}
                </div>
            </div>
        </div>
    </section>

    <section
        class="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#1e1e1e]"
    >
        <h2
            class="mb-3 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
        >
            Details
        </h2>
        <dl class="space-y-2.5 text-sm">
            <div class="flex items-baseline justify-between gap-3">
                <dt class="text-zinc-500 dark:text-zinc-400">Version</dt>
                <dd class="font-mono text-zinc-800 dark:text-zinc-200">{versionLabel}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-3">
                <dt class="text-zinc-500 dark:text-zinc-400">License</dt>
                <dd class="text-zinc-800 dark:text-zinc-200">{license || '—'}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-3">
                <dt class="text-zinc-500 dark:text-zinc-400">Min. Zig</dt>
                <dd class="text-zinc-800 dark:text-zinc-200">{minimumZigVersion || '—'}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-3">
                <dt class="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                    <CalendarDays size={14} aria-hidden="true" />
                    Updated
                </dt>
                <dd class="text-right text-zinc-800 dark:text-zinc-200" title={absolutePublishDate}>
                    {formattedPublishDate}
                </dd>
            </div>
            <div class="flex items-baseline justify-between gap-3">
                <dt class="text-zinc-500 dark:text-zinc-400">Source</dt>
                <dd class="text-zinc-800 dark:text-zinc-200">{providerLabel}</dd>
            </div>
        </dl>
    </section>

    <section
        class="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#1e1e1e]"
    >
        <h2
            class="mb-3 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
        >
            Ecosystem
        </h2>
        <ul class="space-y-1 text-sm">
            <li>
                <button
                    type="button"
                    class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                    onclick={() => (activeTab = 'dependencies')}
                >
                    <span class="inline-flex items-center gap-2">
                        <Package size={14} aria-hidden="true" class="text-zinc-400" />
                        Dependencies
                    </span>
                    <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                        {dependencyCount}
                    </span>
                </button>
            </li>
            {#if showDependents}
                <li>
                    <button
                        type="button"
                        class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                        onclick={() => (activeTab = 'dependents')}
                    >
                        <span class="inline-flex items-center gap-2">
                            <Layers size={14} aria-hidden="true" class="text-zinc-400" />
                            Dependents
                        </span>
                        <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                            {dependentCount}
                        </span>
                    </button>
                </li>
            {/if}
            {#if showStructure}
                <li>
                    <button
                        type="button"
                        class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                        onclick={() => (activeTab = 'structure')}
                    >
                        <span class="inline-flex items-center gap-2">
                            <Folder size={14} aria-hidden="true" class="text-zinc-400" />
                            Project files
                        </span>
                        <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                            {projectEntryCount}
                        </span>
                    </button>
                </li>
            {/if}
            <li>
                <button
                    type="button"
                    class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                    onclick={() => (activeTab = 'versions')}
                >
                    <span class="inline-flex items-center gap-2">
                        <Clock size={14} aria-hidden="true" class="text-zinc-400" />
                        Versions
                    </span>
                    <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                        {versionCount}
                    </span>
                </button>
            </li>
        </ul>
    </section>

    <section
        class="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#1e1e1e]"
    >
        <h2
            class="mb-3 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
        >
            Links
        </h2>
        <ul class="space-y-1 text-sm">
            <li>
                <a
                    href={repositoryWebUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="flex items-center gap-2 rounded-md px-1 py-1.5 text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                >
                    <ExternalLink size={14} aria-hidden="true" class="text-zinc-400" />
                    Repository
                </a>
            </li>
            {#if isPackage && documentationUrl}
                <li>
                    <a
                        href={documentationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="flex items-center gap-2 rounded-md px-1 py-1.5 text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                    >
                        <BookOpen size={14} aria-hidden="true" class="text-zinc-400" />
                        Documentation
                    </a>
                </li>
            {/if}
        </ul>
    </section>
</aside>
