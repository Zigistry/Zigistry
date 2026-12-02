<script>
    import { BookOpen, ExternalLink, MountainSnow } from '@lucide/svelte';

    import { toCount } from '$lib/numbers';
    import {
        cleanOwnerName,
        getCardAvatarSrc,
        getLanguageInfo,
        getProjectLinks,
        getUpdatedLabel,
        isCodebergProvider
    } from '$lib/project-card';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';
    import ProjectAvatar from '@/components/project/ProjectAvatar.svelte';
    import ProjectChips from '@/components/project/ProjectChips.svelte';
    import ProjectMeta from '@/components/project/ProjectMeta.svelte';
    import ProjectStarCount from '@/components/project/ProjectStarCount.svelte';
    import ProjectStats from '@/components/project/ProjectStats.svelte';

    let props = $props();

    const clean_owner_name = $derived(cleanOwnerName(props.owner_name));

    const is_package = $derived(
        props.is_package !== undefined
            ? Boolean(props.is_package)
            : props.type_of_card === 'packages-display'
    );

    const is_codeberg = $derived(isCodebergProvider(props.provider));

    const links = $derived.by(() =>
        getProjectLinks({
            typeOfCard: props.type_of_card,
            provider: props.provider,
            ownerName: props.owner_name,
            repoName: props.repo_name
        })
    );

    const avatar_src = $derived(
        getCardAvatarSrc(props.provider, props.avatar_url || props.avatar_id)
    );

    const stars = $derived(toCount(props.stars));
    const watchers = $derived(toCount(props.watchers));
    const forks_count = $derived(toCount(props.forks_count ?? props.fork_count ?? props.forks));
    const issues = $derived(toCount(props.issues));

    const formatted_pushed_at = $derived(getUpdatedLabel(props.pushed_at));

    const is_list_view = $derived(props.variant === 'list');

    const repo_label = $derived(
        typeof props.repo_name === 'string' && props.repo_name.trim() !== ''
            ? props.repo_name
            : 'Unnamed project'
    );

    const description_text = $derived(
        typeof props.description === 'string' && props.description.trim() !== ''
            ? props.description
            : 'No description provided.'
    );

    const language = $derived(getLanguageInfo(props.primary_language));

    const card_shell =
        'group relative flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-colors focus-within:ring-2 focus-within:ring-zig-500 focus-within:ring-offset-2 focus-within:outline-none hover:border-zig-400/80 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:focus-within:ring-offset-[#1e1e1e] dark:hover:border-zig-500/60';

    const chip =
        'inline-flex max-w-full items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';
</script>

{#if is_list_view}
    <article class={card_shell}>
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
            <ProjectAvatar
                src={avatar_src}
                size={40}
                class="size-10 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
            />

            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 class="min-w-0 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        <a
                            href={links.detailHref}
                            class="rounded-sm hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:hover:text-zig-300"
                        >
                            {repo_label}
                        </a>
                    </h3>
                    <span class="text-xs text-zinc-500 dark:text-zinc-400">
                        by <a
                            class="font-medium text-zinc-600 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-300"
                            href={links.profileHref}>{clean_owner_name}</a
                        >
                    </span>
                </div>

                <p
                    class="mt-1.5 line-clamp-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
                >
                    {description_text}
                </p>

                <ProjectChips
                    minimumZigVersion={props.minimum_zig_version}
                    spdxId={props.spdx_id}
                    updatedLabel={formatted_pushed_at}
                    languageLabel={language.label}
                    languageLogo={language.logo}
                    providerName={links.providerName}
                    isCodeberg={is_codeberg}
                    chipClass={chip}
                />
            </div>

            <div
                class="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-zinc-100 pt-3 sm:flex-col sm:items-end sm:justify-center sm:gap-3 sm:border-0 sm:pt-0 dark:border-zinc-800"
            >
                <div class="flex flex-col items-end gap-1.5">
                    <ProjectStarCount
                        count={stars}
                        as="div"
                        class="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
                    />

                    <ProjectStats
                        {watchers}
                        forks={forks_count}
                        {issues}
                        class="flex items-center gap-3 text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400"
                    />
                </div>

                <a
                    href={links.detailHref}
                    class="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                >
                    {links.detailLabel}
                </a>
            </div>
        </div>
    </article>
{:else if props.type_of_card === 'special-display'}
    <article class={card_shell}>
        <div class="flex items-start gap-3">
            <ProjectAvatar
                src={avatar_src}
                size={48}
                class="size-12 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
            />

            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 class="min-w-0 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        <a
                            href={links.detailHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="rounded-sm hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:hover:text-zig-300"
                        >
                            {repo_label}
                        </a>
                    </h3>
                    <span class="text-xs text-zinc-500 dark:text-zinc-400">
                        by <a
                            class="font-medium text-zinc-600 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-300"
                            href={links.profileHref}>{clean_owner_name}</a
                        >
                    </span>
                </div>

                <p class="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {description_text}
                </p>
            </div>

            <ProjectStarCount
                count={stars}
                class="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
            />
        </div>

        <ProjectMeta
            minimumZigVersion={props.minimum_zig_version}
            spdxId={props.spdx_id}
            updatedLabel={formatted_pushed_at}
            languageLabel={language.label}
            languageLogo={language.logo}
            providerName={links.providerName}
            provider={props.provider}
            showLanguage
            showProvider
            class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400"
        />

        <div
            class="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800"
        >
            <a
                href={links.detailHref}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
            >
                {#if is_codeberg}
                    <MountainSnow size={16} aria-hidden="true" />
                {:else}
                    <GitHubIcon size={16} />
                {/if}
                {links.detailLabel}
            </a>

            {#if is_package && links.documentationUrl}
                <a
                    href={links.documentationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zig-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
                >
                    <BookOpen size={16} aria-hidden="true" />
                    View Documentation
                    <ExternalLink size={14} aria-hidden="true" />
                </a>
            {/if}
        </div>
    </article>
{:else}
    <article class={card_shell}>
        <div class="flex items-start gap-3">
            <ProjectAvatar
                src={avatar_src}
                size={40}
                class="mt-0.5 size-10 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
            />

            <div class="min-w-0 flex-1">
                <h3 class="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    <a
                        href={links.detailHref}
                        class="rounded-sm after:absolute after:inset-0 after:rounded-xl focus:outline-none"
                    >
                        {repo_label}
                    </a>
                </h3>
                <p class="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    by <a
                        href={links.profileHref}
                        class="relative z-10 font-medium text-zinc-600 hover:text-zig-700 hover:underline focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:text-zinc-300 dark:hover:text-zig-300"
                        >{clean_owner_name}</a
                    >
                </p>
            </div>

            <ProjectStarCount
                count={stars}
                class="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
            />
        </div>

        <p class="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-600 dark:text-zinc-400">
            {description_text}
        </p>

        <ProjectMeta
            minimumZigVersion={props.minimum_zig_version}
            spdxId={props.spdx_id}
            updatedLabel={formatted_pushed_at}
            class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400"
        />

        <div
            class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800"
        >
            <span
                class="inline-flex min-w-0 items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
                title={`${language.label} on ${links.providerName}`}
            >
                {#if language.logo}
                    <img
                        src={language.logo}
                        alt=""
                        width="14"
                        height="14"
                        class="size-3.5 shrink-0 rounded-full border border-stone-100"
                    />
                {/if}
                {#if props.primary_language !== 'Zig' && language.logo}
                    <img
                        src="/languages-logo/zig-logo.png"
                        alt=""
                        width="14"
                        height="14"
                        class="size-3.5 shrink-0 rounded-full border border-stone-100"
                    />
                {/if}
                <span class="truncate">{language.label}</span>
                <span aria-hidden="true" class="text-zinc-300 dark:text-zinc-600">·</span>
                <span class="inline-flex shrink-0 items-center gap-1">
                    {#if is_codeberg}
                        <MountainSnow size={12} aria-hidden="true" />
                    {:else}
                        <GitHubIcon size={12} />
                    {/if}
                    {links.providerName}
                </span>
            </span>

            <ProjectStats
                {watchers}
                forks={forks_count}
                {issues}
                class="flex items-center gap-2.5 text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400"
            />
        </div>
    </article>
{/if}
