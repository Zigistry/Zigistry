<script>
    import {
        MountainSnow,
        Star,
        User,
        Eye,
        GitFork,
        CircleDotDashed,
        Clock,
        Scale,
        Package,
        BookOpen,
        ExternalLink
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

    const provider = $derived(is_codeberg ? 'codeberg' : 'github');

    const PROFILE_PLACEHOLDER = '/profile-placeholder.png';

    const avatar_src = $derived(
        avatar_url ? avatar_url + (provider === 'github' ? '?size=40' : '') : PROFILE_PLACEHOLDER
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
</script>

{#if is_list_view}
    <div
        class="rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zig-400/80 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zig-500/60"
    >
        <div class="flex flex-col justify-between gap-4 sm:flex-row">
            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <a
                        href={detail_href}
                        class="truncate text-lg font-semibold text-zinc-900 hover:text-zig-700 dark:text-zinc-100 dark:hover:text-zig-300"
                    >
                        {props.repo_name}
                    </a>
                    <span class="text-xs text-zinc-500 dark:text-zinc-400">
                        by <a
                            class="text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-300"
                            href={(is_codeberg ? '/profiles/codeberg/' : '/profiles/github/') +
                                clean_owner_name}>{clean_owner_name}</a
                        >
                    </span>
                </div>

                <p
                    class="mt-1.5 line-clamp-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
                >
                    {props.description}
                </p>

                <div class="mt-3 flex flex-wrap items-center gap-2">
                    <div class="mr-1 flex items-center gap-1 rounded-md bg-gray-900 px-1.5 py-0.5">
                        <img
                            src={props.primary_language === 'Zig'
                                ? '/languages-logo/zig-logo.png'
                                : '/languages-logo/' +
                                  (typeof props.primary_language === 'string' &&
                                  props.primary_language !== ''
                                      ? encodeURIComponent(props.primary_language.toLowerCase())
                                      : 'undefined') +
                                  '-logo.png'}
                            alt=""
                            width="16"
                            height="16"
                            class="rounded-full border border-stone-100"
                        />

                        {#if props.primary_language !== 'Zig'}
                            <img
                                src="/languages-logo/zig-logo.png"
                                alt=""
                                width="16"
                                height="16"
                                class="rounded-full border border-stone-100"
                            />
                        {/if}
                    </div>

                    <span
                        class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                        {props.minimum_zig_version}
                    </span>

                    {#if formatted_pushed_at}
                        <span
                            class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                            {formatted_pushed_at}
                        </span>
                    {/if}

                    <span
                        class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                        {props.spdx_id}
                    </span>

                    <span
                        class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                        {#if is_codeberg}
                            <MountainSnow size={12} /> Codeberg
                        {:else}
                            <Github size={12} /> GitHub
                        {/if}
                    </span>
                </div>
            </div>

            <div
                class="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-zinc-100 pt-3 sm:flex-col sm:items-end sm:justify-center sm:gap-3 sm:border-0 sm:pt-0 dark:border-zinc-800"
            >
                <div class="flex flex-col items-end gap-1.5">
                    <div
                        class="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                    >
                        <Star class="text-zig-500" fill="currentColor" stroke="none" size={14} />
                        {format_count(stars)}
                    </div>

                    <div
                        class="flex items-center gap-3 text-xs font-medium text-zinc-500 dark:text-zinc-400"
                    >
                        <span class="flex items-center gap-1" title="Watchers">
                            <Eye size={14} class="text-sky-500" />
                            {format_count(watchers)}
                        </span>
                        <span class="flex items-center gap-1" title="Forks">
                            <GitFork size={14} class="text-pink-500" />
                            {format_count(forks_count)}
                        </span>
                        <span class="flex items-center gap-1" title="Issues">
                            <CircleDotDashed size={14} class="text-green-500" />
                            {format_count(issues)}
                        </span>
                    </div>
                </div>

                <a
                    href={detail_href}
                    class="inline-flex items-center rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zig-300 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
                >
                    {detail_label}
                </a>
            </div>
        </div>
    </div>
{:else}
    <div
        class="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zig-400/80 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zig-500/60"
    >
        <div class="flex h-full flex-col gap-3">
            <span class="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >{props.repo_name}</span
            >

            <p
                class="flex w-fit max-w-full items-stretch rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
                <span
                    class="flex max-w-35 min-w-0 items-center rounded-l-full bg-zinc-200 p-1.5 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
                >
                    <User size={16} class="min-h-4 min-w-4 shrink-0" />&nbsp;<a
                        class="truncate text-xs hover:text-zig-700 hover:underline dark:hover:text-zinc-100"
                        href={(is_codeberg ? '/profiles/codeberg/' : '/profiles/github/') +
                            clean_owner_name}>{clean_owner_name}</a
                    >
                </span>
                <span
                    class="flex shrink-0 items-center justify-center px-2"
                    title={is_codeberg ? 'Codeberg' : 'GitHub'}
                >
                    {#if is_codeberg}
                        <MountainSnow size={16} class="min-h-4 min-w-4 shrink-0" />
                    {:else}
                        <Github size={16} class="min-h-4 min-w-4 shrink-0" />
                    {/if}
                </span>
                <span
                    class="flex shrink-0 items-center justify-center gap-1 rounded-r-full bg-zinc-900 px-2"
                >
                    <img
                        src={props.primary_language === 'Zig'
                            ? '/languages-logo/zig-logo.png'
                            : '/languages-logo/' +
                              (typeof props.primary_language === 'string' &&
                              props.primary_language !== ''
                                  ? encodeURIComponent(props.primary_language.toLowerCase())
                                  : 'undefined') +
                              '-logo.png'}
                        alt={props.primary_language}
                        width="16"
                        height="16"
                        class="min-h-4 min-w-4 rounded-full border border-stone-100"
                    />

                    {#if props.primary_language !== 'Zig'}
                        <img
                            src="/languages-logo/zig-logo.png"
                            alt="zig"
                            width="16"
                            height="16"
                            class="min-h-4 min-w-4 rounded-full border border-stone-100"
                        />
                    {/if}
                </span>
            </p>
            <div class="flex flex-wrap gap-1.5">
                <span
                    class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                    <Package size={12} class="text-zinc-400 dark:text-zinc-500" />
                    {props.minimum_zig_version}
                </span>

                <span
                    class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                    <Scale size={12} class="text-zinc-400 dark:text-zinc-500" />
                    {props.spdx_id}
                </span>

                {#if formatted_pushed_at}
                    <span
                        class="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                        <Clock size={12} class="text-zinc-400 dark:text-zinc-500" />
                        {formatted_pushed_at}
                    </span>
                {/if}
            </div>
            <p class="line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {props.description}
            </p>
            <div
                class="mt-auto grid grid-cols-4 gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400"
            >
                <div
                    class="flex items-center justify-center gap-1 rounded-md bg-zinc-50 py-1.5 dark:bg-zinc-800/60"
                    title="Stars"
                >
                    <Star
                        size={13}
                        class="shrink-0 text-zig-500"
                        fill="currentColor"
                        stroke="none"
                    />
                    <span class="truncate tabular-nums">{format_count(stars)}</span>
                </div>

                <div
                    class="flex items-center justify-center gap-1 rounded-md bg-zinc-50 py-1.5 dark:bg-zinc-800/60"
                    title="Watchers"
                >
                    <Eye size={13} class="shrink-0 text-sky-500" />
                    <span class="truncate tabular-nums">{format_count(watchers)}</span>
                </div>

                <div
                    class="flex items-center justify-center gap-1 rounded-md bg-zinc-50 py-1.5 dark:bg-zinc-800/60"
                    title="Forks"
                >
                    <GitFork size={13} class="shrink-0 text-pink-500" />
                    <span class="truncate tabular-nums">{format_count(forks_count)}</span>
                </div>

                <div
                    class="flex items-center justify-center gap-1 rounded-md bg-zinc-50 py-1.5 dark:bg-zinc-800/60"
                    title="Issues"
                >
                    <CircleDotDashed size={13} class="shrink-0 text-green-500" />
                    <span class="truncate tabular-nums">{format_count(issues)}</span>
                </div>
            </div>
            <div
                class="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800"
            >
                <img
                    src={avatar_src}
                    alt=""
                    width="32"
                    height="32"
                    class="size-8 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-700"
                    onerror={use_profile_placeholder}
                />

                <div class="flex min-w-0 flex-col items-end gap-2">
                    {#if props.type_of_card === 'packages-display'}
                        <a
                            href={detail_href}
                            class="inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zig-700 transition-colors hover:bg-zig-50 hover:text-zig-800 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:text-zig-300 dark:hover:bg-zig-500/10 dark:hover:text-zig-200"
                            >View Package</a
                        >
                    {:else if props.type_of_card === 'program-display'}
                        <a
                            href={detail_href}
                            class="inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zig-700 transition-colors hover:bg-zig-50 hover:text-zig-800 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:text-zig-300 dark:hover:bg-zig-500/10 dark:hover:text-zig-200"
                            >View Program</a
                        >
                    {:else if props.type_of_card === 'special-display'}
                        <div class="flex flex-col gap-2">
                            <a
                                href={detail_href}
                                target="_blank"
                                rel="noopener noreferrer"
                                type="button"
                                class=":ring-cyan-700 group relative flex items-stretch justify-center rounded-full border border-zinc-200 bg-white p-0.5 text-center font-medium text-gray-900 transition-[color,background-color,border-color,text-decoration-color,fill,stroke,box-shadow] focus:z-10 focus:text-cyan-700 focus:ring-4 focus:outline-none enabled:hover:bg-gray-100 enabled:hover:text-cyan-700 dark:border-zinc-600 dark:bg-transparent dark:text-gray-400 dark:enabled:hover:bg-gray-700 dark:enabled:hover:text-white"
                                ><span
                                    class="flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-sm transition-all duration-200"
                                    >View on {#if is_codeberg}
                                        Codeberg <MountainSnow size={20} />
                                    {:else}
                                        GitHub <Github size={20} />
                                    {/if}</span
                                ></a
                            >
                            {#if is_package && documentation_url}
                                <a
                                    href={documentation_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="group relative flex items-center justify-center gap-2 rounded-full border border-zig-500/80 bg-zig-400/10 px-4 py-2 text-center text-sm font-semibold text-zig-700 transition-[color,background-color,border-color] hover:bg-zig-400 hover:text-black focus:ring-2 focus:ring-zig-400/40 focus:outline-none dark:border-zig-500 dark:bg-zig-500/20 dark:text-zig-200 dark:hover:bg-zig-500 dark:hover:text-black"
                                >
                                    <BookOpen size={16} />
                                    <span>View Documentation</span>
                                    <ExternalLink size={14} />
                                </a>
                            {/if}
                        </div>
                    {/if}
                </div>
            </div>
        </div>
    </div>
{/if}
