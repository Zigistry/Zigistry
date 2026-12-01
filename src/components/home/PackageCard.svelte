<script lang="ts">
    import { Clock, PackageCheck, Star, Users } from '@lucide/svelte';
    import type { HomePackage } from '$lib/home';

    let { pkg }: { pkg: HomePackage } = $props();

    function useProfilePlaceholder(event: Event) {
        const image = event.currentTarget as HTMLImageElement;

        if (image.dataset.fallbackApplied === 'true') return;

        image.dataset.fallbackApplied = 'true';
        image.src = '/profile-placeholder.png';
    }
</script>

<article
    class="group relative flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-colors focus-within:ring-2 focus-within:ring-zig-500 focus-within:ring-offset-2 focus-within:outline-none hover:border-zig-400/80 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:focus-within:ring-offset-[#1e1e1e] dark:hover:border-zig-500/60"
>
    <div class="flex items-start gap-3">
        <img
            src={pkg.avatarUrl}
            alt=""
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            fetchpriority="low"
            class="mt-0.5 size-10 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
            onerror={useProfilePlaceholder}
        />

        <div class="min-w-0 flex-1">
            <h3 class="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
                <a
                    href={pkg.href}
                    class="rounded-sm after:absolute after:inset-0 after:rounded-xl focus:outline-none"
                >
                    {pkg.name}
                </a>
            </h3>
            <p class="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                {#if pkg.owner}
                    by {pkg.owner}
                {:else}
                    Zig package
                {/if}
            </p>
        </div>

        <span
            class="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
            title={`${pkg.stars.toLocaleString('en-US')} GitHub stars`}
        >
            <Star
                size={12}
                aria-hidden="true"
                class="text-zig-500"
                fill="currentColor"
                stroke="none"
            />
            {pkg.starsLabel}
        </span>
    </div>

    <p class="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-600 dark:text-zinc-400">
        {pkg.description}
    </p>

    <dl
        class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400"
    >
        <div class="inline-flex items-center gap-1" title="Latest release">
            <PackageCheck
                size={12}
                aria-hidden="true"
                class="shrink-0 text-zig-600 dark:text-zig-400"
            />
            <dt class="sr-only">Latest release</dt>
            <dd class="font-medium text-zinc-700 dark:text-zinc-300">{pkg.versionLabel}</dd>
        </div>

        <div class="inline-flex items-center gap-1" title={pkg.updatedTitle}>
            <Clock size={12} aria-hidden="true" class="shrink-0" />
            <dt class="sr-only">Last updated</dt>
            <dd>
                {#if pkg.updatedAt}
                    <time datetime={pkg.updatedAt}>{pkg.updatedLabel}</time>
                {:else}
                    {pkg.updatedLabel}
                {/if}
            </dd>
        </div>

        {#if pkg.dependents > 0}
            <div class="inline-flex items-center gap-1" title="Dependents">
                <Users size={12} aria-hidden="true" class="shrink-0" />
                <dt class="sr-only">Dependents</dt>
                <dd>{pkg.dependentsLabel}</dd>
            </div>
        {/if}
    </dl>
</article>
