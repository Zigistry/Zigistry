<script>
    import {
        BookOpen,
        CircleDotDashed,
        Clock,
        ExternalLink,
        Eye,
        GitFork,
        MountainSnow,
        Package,
        Scale,
        Star
    } from '@lucide/svelte';
    import TimeAgo from 'javascript-time-ago';
    import en from 'javascript-time-ago/locale/en';

    import { get_the_actual_avatar_url, parseDate } from '$lib/api';
    import Github from './Github.svelte';

    let props = $props();

    TimeAgo.addLocale(en);
    const timeAgo = new TimeAgo('en-US');

    const clean_owner_name = $derived(
        props.owner_name && props.owner_name.includes('/')
            ? props.owner_name.split('/')[1]
            : props.owner_name || ''
    );

    const is_package = $derived(
        props.is_package !== undefined
            ? Boolean(props.is_package)
            : props.type_of_card === 'packages-display'
    );

    const is_codeberg = $derived(
        props.provider === 'cb' || props.provider === 'codeberg' || props.provider === 'Codeberg'
    );

    const zigref_provider = $derived(is_codeberg ? 'cb' : 'gh');

    const documentation_url = $derived(
        clean_owner_name && props.repo_name
            ? `https://zigref.dev/${zigref_provider}/${clean_owner_name}/${props.repo_name}`
            : ''
    );

    const avatar_url = $derived(
        get_the_actual_avatar_url(props.provider, props.avatar_url || props.avatar_id)
    );

    /**
     * Counts come from the registry response. Treat missing or non-numeric
     * values as unknown (`—`) rather than inventing a `0`, while still
     * rendering a legitimate `0` exactly as returned.
     */
    /** @param {unknown} value */
    function to_count(value) {
        return typeof value === 'number' && Number.isFinite(value) ? value : null;
    }

    /** @param {number | null} value */
    function format_count(value) {
        return value === null ? '—' : value.toLocaleString('en-US');
    }

    const stars = $derived(to_count(props.stars));
    const watchers = $derived(to_count(props.watchers));
    const forks_count = $derived(to_count(props.forks_count ?? props.fork_count ?? props.forks));
    const issues = $derived(to_count(props.issues));

    const formatted_pushed_at = $derived.by(() => {
        const d = parseDate(props.pushed_at);
        return d ? timeAgo.format(d) : null;
    });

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

    const provider = $derived(is_codeberg ? 'codeberg' : 'github');
    const provider_name = $derived(is_codeberg ? 'Codeberg' : 'GitHub');
    const profile_href = $derived(
        (is_codeberg ? '/profiles/codeberg/' : '/profiles/github/') + clean_owner_name
    );

    const PROFILE_PLACEHOLDER = '/profile-placeholder.png';

    const avatar_src = $derived(
        avatar_url ? avatar_url + (provider === 'github' ? '?size=40' : '') : PROFILE_PLACEHOLDER
    );

    const language_label = $derived(
        typeof props.primary_language === 'string' && props.primary_language.trim() !== ''
            ? props.primary_language
            : 'Unknown language'
    );

    const language_logo = $derived(
        typeof props.primary_language === 'string' && props.primary_language.trim() !== ''
            ? props.primary_language === 'Zig'
                ? '/languages-logo/zig-logo.png'
                : `/languages-logo/${encodeURIComponent(props.primary_language.toLowerCase())}-logo.png`
            : null
    );

    /** @param {Event} event */
    function use_profile_placeholder(event) {
        const img = /** @type {HTMLImageElement} */ (event.currentTarget);

        if (img.dataset.fallbackApplied) return;

        img.dataset.fallbackApplied = 'true';
        img.src = PROFILE_PLACEHOLDER;
    }

    const detail_href = $derived.by(() => {
        if (props.type_of_card === 'packages-display') {
            return `/packages/${provider}/${clean_owner_name}/${props.repo_name}`;
        }

        if (props.type_of_card === 'program-display') {
            return `/programs/${provider}/${clean_owner_name}/${props.repo_name}`;
        }

        if (props.type_of_card === 'special-display') {
            const base = is_codeberg ? 'https://codeberg.org/' : 'https://github.com/';

            return `${base}${clean_owner_name}/${props.repo_name}`;
        }

        return '#';
    });

    const detail_label = $derived.by(() => {
        if (props.type_of_card === 'packages-display') {
            return 'View Package';
        }

        if (props.type_of_card === 'program-display') {
            return 'View Program';
        }

        if (props.type_of_card === 'special-display') {
            return is_codeberg ? 'View on Codeberg' : 'View on GitHub';
        }

        return 'View';
    });

    const card_shell =
        'group relative flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-colors focus-within:ring-2 focus-within:ring-zig-500 focus-within:ring-offset-2 focus-within:outline-none hover:border-zig-400/80 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:focus-within:ring-offset-[#1e1e1e] dark:hover:border-zig-500/60';

    const chip =
        'inline-flex max-w-full items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';
</script>

{#if is_list_view}
    <article class={card_shell}>
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
            <img
                src={avatar_src}
                alt=""
                width="40"
                height="40"
                loading="lazy"
                decoding="async"
                class="size-10 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
                onerror={use_profile_placeholder}
            />

            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 class="min-w-0 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        <a
                            href={detail_href}
                            class="rounded-sm hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:hover:text-zig-300"
                        >
                            {repo_label}
                        </a>
                    </h3>
                    <span class="text-xs text-zinc-500 dark:text-zinc-400">
                        by <a
                            class="font-medium text-zinc-600 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-300"
                            href={profile_href}>{clean_owner_name}</a
                        >
                    </span>
                </div>

                <p
                    class="mt-1.5 line-clamp-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
                >
                    {description_text}
                </p>

                <div class="mt-3 flex flex-wrap items-center gap-1.5">
                    {#if props.minimum_zig_version}
                        <span class={chip} title="Minimum Zig version">
                            <Package
                                size={12}
                                aria-hidden="true"
                                class="text-zinc-400 dark:text-zinc-500"
                            />
                            {props.minimum_zig_version}
                        </span>
                    {/if}

                    {#if props.spdx_id}
                        <span class={chip} title="License">
                            <Scale
                                size={12}
                                aria-hidden="true"
                                class="text-zinc-400 dark:text-zinc-500"
                            />
                            {props.spdx_id}
                        </span>
                    {/if}

                    {#if formatted_pushed_at}
                        <span class={chip} title="Last updated">
                            <Clock
                                size={12}
                                aria-hidden="true"
                                class="text-zinc-400 dark:text-zinc-500"
                            />
                            {formatted_pushed_at}
                        </span>
                    {/if}

                    <span class={chip} title={language_label}>
                        {#if language_logo}
                            <img
                                src={language_logo}
                                alt=""
                                width="14"
                                height="14"
                                class="rounded-full border border-stone-100"
                            />
                        {/if}
                        {language_label}
                    </span>

                    <span class={chip} title={provider_name}>
                        {#if is_codeberg}
                            <MountainSnow size={12} aria-hidden="true" />
                        {:else}
                            <Github size={12} />
                        {/if}
                        {provider_name}
                    </span>
                </div>
            </div>

            <div
                class="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-zinc-100 pt-3 sm:flex-col sm:items-end sm:justify-center sm:gap-3 sm:border-0 sm:pt-0 dark:border-zinc-800"
            >
                <div class="flex flex-col items-end gap-1.5">
                    <div
                        class="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
                        title={`${format_count(stars)} GitHub stars`}
                    >
                        <Star
                            size={12}
                            aria-hidden="true"
                            class="text-zig-500"
                            fill="currentColor"
                            stroke="none"
                        />
                        {format_count(stars)}
                    </div>

                    <div
                        class="flex items-center gap-3 text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400"
                    >
                        <span class="flex items-center gap-1" title="Watchers">
                            <Eye
                                size={13}
                                aria-hidden="true"
                                class="text-zinc-400 dark:text-zinc-500"
                            />
                            {format_count(watchers)}
                        </span>
                        <span class="flex items-center gap-1" title="Forks">
                            <GitFork
                                size={13}
                                aria-hidden="true"
                                class="text-zinc-400 dark:text-zinc-500"
                            />
                            {format_count(forks_count)}
                        </span>
                        <span class="flex items-center gap-1" title="Issues">
                            <CircleDotDashed
                                size={13}
                                aria-hidden="true"
                                class="text-zinc-400 dark:text-zinc-500"
                            />
                            {format_count(issues)}
                        </span>
                    </div>
                </div>

                <a
                    href={detail_href}
                    class="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                >
                    {detail_label}
                </a>
            </div>
        </div>
    </article>
{:else if props.type_of_card === 'special-display'}
    <article class={card_shell}>
        <div class="flex items-start gap-3">
            <img
                src={avatar_src}
                alt=""
                width="48"
                height="48"
                loading="lazy"
                decoding="async"
                class="size-12 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
                onerror={use_profile_placeholder}
            />

            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 class="min-w-0 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        <a
                            href={detail_href}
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
                            href={profile_href}>{clean_owner_name}</a
                        >
                    </span>
                </div>

                <p class="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {description_text}
                </p>
            </div>

            <span
                class="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
                title={`${format_count(stars)} GitHub stars`}
            >
                <Star
                    size={12}
                    aria-hidden="true"
                    class="text-zig-500"
                    fill="currentColor"
                    stroke="none"
                />
                {format_count(stars)}
            </span>
        </div>

        <dl
            class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400"
        >
            {#if props.minimum_zig_version}
                <div class="inline-flex items-center gap-1" title="Minimum Zig version">
                    <Package
                        size={12}
                        aria-hidden="true"
                        class="shrink-0 text-zig-400 dark:text-zig-400"
                    />
                    <dt class="sr-only">Minimum Zig version</dt>
                    <dd class="font-medium text-zinc-700 dark:text-zinc-300">
                        {props.minimum_zig_version}
                    </dd>
                </div>
            {/if}

            {#if props.spdx_id}
                <div class="inline-flex items-center gap-1" title="License">
                    <Scale size={12} aria-hidden="true" class="shrink-0" />
                    <dt class="sr-only">License</dt>
                    <dd>{props.spdx_id}</dd>
                </div>
            {/if}

            {#if formatted_pushed_at}
                <div class="inline-flex items-center gap-1" title="Last updated">
                    <Clock size={12} aria-hidden="true" class="shrink-0" />
                    <dt class="sr-only">Last updated</dt>
                    <dd>{formatted_pushed_at}</dd>
                </div>
            {/if}

            <div class="inline-flex items-center gap-1" title={language_label}>
                {#if language_logo}
                    <img
                        src={language_logo}
                        alt=""
                        width="14"
                        height="14"
                        class="rounded-full border border-stone-100"
                    />
                {/if}
                <dt class="sr-only">Language</dt>
                <dd>{language_label}</dd>
            </div>

            <div class="inline-flex items-center gap-1" title={provider_name}>
                {#if is_codeberg}
                    <MountainSnow size={12} aria-hidden="true" class="shrink-0" />
                {:else}
                    <Github size={12} />
                {/if}
                <dt class="sr-only">Provider</dt>
                <dd>{provider_name}</dd>
            </div>
        </dl>

        <div
            class="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800"
        >
            <a
                href={detail_href}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
            >
                {#if is_codeberg}
                    <MountainSnow size={16} aria-hidden="true" />
                {:else}
                    <Github size={16} />
                {/if}
                {detail_label}
            </a>

            {#if is_package && documentation_url}
                <a
                    href={documentation_url}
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
            <img
                src={avatar_src}
                alt=""
                width="40"
                height="40"
                loading="lazy"
                decoding="async"
                class="mt-0.5 size-10 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 object-cover dark:border-zinc-700 dark:bg-zinc-800"
                onerror={use_profile_placeholder}
            />

            <div class="min-w-0 flex-1">
                <h3 class="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    <a
                        href={detail_href}
                        class="rounded-sm after:absolute after:inset-0 after:rounded-xl focus:outline-none"
                    >
                        {repo_label}
                    </a>
                </h3>
                <p class="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    by <a
                        href={profile_href}
                        class="relative z-10 font-medium text-zinc-600 hover:text-zig-700 hover:underline focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:text-zinc-300 dark:hover:text-zig-300"
                        >{clean_owner_name}</a
                    >
                </p>
            </div>

            <span
                class="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300"
                title={`${format_count(stars)} GitHub stars`}
            >
                <Star
                    size={12}
                    aria-hidden="true"
                    class="text-zig-500"
                    fill="currentColor"
                    stroke="none"
                />
                {format_count(stars)}
            </span>
        </div>

        <p class="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-600 dark:text-zinc-400">
            {description_text}
        </p>

        <dl
            class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400"
        >
            {#if props.minimum_zig_version}
                <div class="inline-flex items-center gap-1" title="Minimum Zig version">
                    <Package
                        size={12}
                        aria-hidden="true"
                        class="shrink-0 text-zig-400 dark:text-zig-400"
                    />
                    <dt class="sr-only">Minimum Zig version</dt>
                    <dd class="font-medium text-zinc-700 dark:text-zinc-300">
                        {props.minimum_zig_version}
                    </dd>
                </div>
            {/if}

            {#if props.spdx_id}
                <div class="inline-flex items-center gap-1" title="License">
                    <Scale size={12} aria-hidden="true" class="shrink-0" />
                    <dt class="sr-only">License</dt>
                    <dd>{props.spdx_id}</dd>
                </div>
            {/if}

            {#if formatted_pushed_at}
                <div class="inline-flex items-center gap-1" title="Last updated">
                    <Clock size={12} aria-hidden="true" class="shrink-0" />
                    <dt class="sr-only">Last updated</dt>
                    <dd>{formatted_pushed_at}</dd>
                </div>
            {/if}
        </dl>

        <div
            class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800"
        >
            <span
                class="inline-flex min-w-0 items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
                title={`${language_label} on ${provider_name}`}
            >
                {#if language_logo}
                    <img
                        src={language_logo}
                        alt=""
                        width="14"
                        height="14"
                        class="size-3.5 shrink-0 rounded-full border border-stone-100"
                    />
                {/if}
                {#if props.primary_language !== 'Zig' && language_logo}
                    <img
                        src="/languages-logo/zig-logo.png"
                        alt=""
                        width="14"
                        height="14"
                        class="size-3.5 shrink-0 rounded-full border border-stone-100"
                    />
                {/if}
                <span class="truncate">{language_label}</span>
                <span aria-hidden="true" class="text-zinc-300 dark:text-zinc-600">·</span>
                <span class="inline-flex shrink-0 items-center gap-1">
                    {#if is_codeberg}
                        <MountainSnow size={12} aria-hidden="true" />
                    {:else}
                        <Github size={12} />
                    {/if}
                    {provider_name}
                </span>
            </span>

            <span
                class="flex items-center gap-2.5 text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400"
            >
                <span class="inline-flex items-center gap-1" title="Watchers">
                    <Eye size={13} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
                    {format_count(watchers)}
                </span>
                <span class="inline-flex items-center gap-1" title="Forks">
                    <GitFork
                        size={13}
                        aria-hidden="true"
                        class="text-zinc-400 dark:text-zinc-500"
                    />
                    {format_count(forks_count)}
                </span>
                <span class="inline-flex items-center gap-1" title="Issues">
                    <CircleDotDashed
                        size={13}
                        aria-hidden="true"
                        class="text-zinc-400 dark:text-zinc-500"
                    />
                    {format_count(issues)}
                </span>
            </span>
        </div>
    </article>
{/if}
