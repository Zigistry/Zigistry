<script lang="ts">
    import type { LucideIcon } from '@lucide/svelte';
    import { ArrowRight, Star } from '@lucide/svelte';
    import type { HomePackage } from '$lib/home';

    let {
        title,
        description,
        href,
        icon: Icon,
        packages,
        tone = 'zig'
    }: {
        title: string;
        description: string;
        href: string;
        icon: LucideIcon;
        packages: HomePackage[];
        tone?: 'sky' | 'violet' | 'emerald' | 'zig';
    } = $props();

    const toneClasses = {
        sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
        violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
        emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
        zig: 'bg-zig-50 text-zig-700 dark:bg-zig-500/10 dark:text-zig-300'
    };
</script>

<article
    class="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
>
    <div class="flex items-center gap-2.5">
        <span
            aria-hidden="true"
            class="flex size-9 items-center justify-center rounded-lg {toneClasses[tone]}"
        >
            <Icon size={17} strokeWidth={2.25} />
        </span>
        <h3 class="text-base font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
    </div>

    <p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>

    {#if packages.length > 0}
        <ul class="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
            {#each packages as pkg (pkg.id)}
                <li>
                    <a
                        href={pkg.href}
                        class="flex items-center justify-between gap-3 rounded-md py-2 text-sm transition-colors hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:hover:text-zig-300"
                    >
                        <span class="min-w-0 truncate font-medium text-zinc-800 dark:text-zinc-200"
                            >{pkg.name}</span
                        >
                        <span
                            class="inline-flex shrink-0 items-center gap-1 text-xs text-zinc-500 tabular-nums dark:text-zinc-400"
                        >
                            <Star
                                size={11}
                                aria-hidden="true"
                                class="text-zig-500"
                                fill="currentColor"
                                stroke="none"
                            />
                            {pkg.starsLabel}
                        </span>
                    </a>
                </li>
            {/each}
        </ul>
    {/if}

    <a
        {href}
        class="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-zig-700 transition-colors hover:text-zig-800 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:text-zig-300 dark:hover:text-zig-200 dark:focus-visible:ring-offset-[#1e1e1e]"
    >
        View all {title.toLowerCase()}
        <ArrowRight size={14} aria-hidden="true" />
    </a>
</article>
