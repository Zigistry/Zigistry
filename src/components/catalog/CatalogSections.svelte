<script>
    import PackageCard from '@/components/catalog/PackageCard.svelte';
    import CategoryCard from '@/components/catalog/CategoryCard.svelte';
    import SectionHeader from '@/components/ui/SectionHeader.svelte';
    import EmptyState from '@/components/ui/EmptyState.svelte';
    import { Layers3 } from '@lucide/svelte';

    let {
        sections,
        categories,
        categoryDescription,
        emptyMessage,
        emptyActionHref = undefined,
        emptyActionLabel,
        ctaHeading,
        ctaDescription,
        ctaPrimaryHref,
        ctaPrimaryLabel,
        ctaSecondaryHref,
        ctaSecondaryLabel
    } = $props();
</script>

<div class="site-container pt-10 pb-16">
    <div class="space-y-14">
        {#each sections as section (section.id)}
            <section aria-labelledby={`${section.id}-heading`}>
                <SectionHeader
                    id={`${section.id}-heading`}
                    title={section.title}
                    description={section.description}
                    href={section.href}
                    linkLabel={section.linkLabel}
                    icon={section.icon}
                />

                {#if section.packages.length > 0}
                    <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {#each section.packages as pkg (pkg.id)}
                            <li class="h-full">
                                <PackageCard {pkg} />
                            </li>
                        {/each}
                    </ul>
                {:else}
                    <EmptyState
                        title={`No ${section.title.toLowerCase()} yet`}
                        message={emptyMessage}
                        actionHref={emptyActionHref ?? section.href}
                        actionLabel={emptyActionLabel}
                    />
                {/if}
            </section>
        {/each}

        <section aria-labelledby="categories-heading">
            <SectionHeader
                id="categories-heading"
                title="Browse by category"
                description={categoryDescription}
                icon={Layers3}
            />

            <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
                {#each categories as category (category.title)}
                    <CategoryCard
                        title={category.title}
                        description={category.description}
                        href={category.href}
                        icon={category.icon}
                        tone={category.tone}
                        packages={category.packages}
                    />
                {/each}
            </div>
        </section>

        <section
            aria-labelledby="browse-all-heading"
            class="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/60"
        >
            <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2
                        id="browse-all-heading"
                        class="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
                    >
                        {ctaHeading}
                    </h2>
                    <p class="mt-1 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
                        {ctaDescription}
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <a
                        href={ctaPrimaryHref}
                        class="inline-flex cursor-pointer items-center rounded-lg bg-zig-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                    >
                        {ctaPrimaryLabel}
                    </a>
                    <a
                        href={ctaSecondaryHref}
                        class="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                    >
                        {ctaSecondaryLabel}
                    </a>
                </div>
            </div>
        </section>
    </div>
</div>
