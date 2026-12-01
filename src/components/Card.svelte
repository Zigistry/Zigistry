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
    <div class="mb-2 rounded-xl border border-stone-100 hover:bg-gray-50 dark:hover:bg-gray-800">
        <div class="flex flex-col justify-between gap-4 px-4 py-5 sm:flex-row">
            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <a
                        href={detail_href}
                        class="truncate text-2xl font-bold text-gray-900 hover:text-zig-600 dark:text-white dark:hover:text-zig-400"
                    >
                        {props.repo_name}
                    </a>
                    <span class="text-sm text-gray-500">
                        by <a
                            class="text-gray-700 hover:text-zig-700 hover:underline dark:text-gray-300 dark:hover:text-zig-300"
                            href={(is_codeberg ? '/profiles/codeberg/' : '/profiles/github/') +
                                clean_owner_name}>{clean_owner_name}</a
                        >
                    </span>
                </div>

                <p
                    class="mt-1.5 line-clamp-2 max-w-3xl text-sm font-normal text-gray-700 dark:text-gray-400"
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
                        class="flex h-fit w-fit items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold dark:border-none dark:bg-slate-600"
                    >
                        {props.minimum_zig_version}
                    </span>

                    {#if formatted_pushed_at}
                        <span
                            class="flex h-fit w-fit items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 text-xs font-semibold dark:border-none dark:bg-slate-600"
                        >
                            {formatted_pushed_at}
                        </span>
                    {/if}

                    <span
                        class="flex h-fit w-fit items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 text-xs font-semibold dark:border-none dark:bg-slate-600"
                    >
                        {props.spdx_id}
                    </span>

                    <span
                        class="flex h-fit w-fit items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 text-xs font-semibold dark:border-none dark:bg-slate-600"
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
                class="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-zinc-100 pt-2 sm:flex-col sm:items-end sm:justify-center sm:gap-3 sm:border-0 sm:pt-0 dark:border-zinc-800"
            >
                <div class="flex flex-col items-end gap-1.5">
                    <div
                        class="flex items-center gap-1.5 font-bold text-gray-900 dark:text-gray-200"
                    >
                        <Star class="text-zig-500" fill="currentColor" stroke="none" size={14} />
                        {format_count(stars)}
                    </div>

                    <div class="flex items-center gap-3 text-xs font-medium text-gray-400">
                        <span class="flex items-center gap-1" title="Watchers">
                            <Eye size={14} class="text-[skyblue]" />
                            {format_count(watchers)}
                        </span>
                        <span class="flex items-center gap-1" title="Forks">
                            <GitFork size={14} class="text-[lightpink]" />
                            {format_count(forks_count)}
                        </span>
                        <span class="flex items-center gap-1" title="Issues">
                            <CircleDotDashed size={14} class="text-[lightgreen]" />
                            {format_count(issues)}
                        </span>
                    </div>
                </div>

                <a
                    href={detail_href}
                    class="inline-flex items-center rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-semibold text-gray-900 transition-colors hover:bg-gray-50 hover:text-cyan-600 dark:border-zinc-700 dark:bg-transparent dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                >
                    {detail_label}
                </a>
            </div>
        </div>
    </div>
{:else}
    <div
        class="card z-0 my-2 flex w-72 transform-cpu flex-col rounded-lg border border-stone-100 bg-white transition-transform hover:z-10 dark:bg-[rgb(30,30,30)]"
    >
        <div class="flex h-full flex-col justify-center gap-4 p-6">
            <span class="truncate text-2xl font-bold text-gray-900 dark:text-white"
                >{props.repo_name}</span
            >

            <p
                class="flex w-fit max-w-full items-stretch rounded-2xl bg-zig-100 text-zig-900 dark:bg-slate-700 dark:text-zig-100"
            >
                <span
                    class="flex max-w-35 min-w-0 items-center rounded-l-2xl bg-zig-200 p-2 text-zig-900 dark:bg-slate-800 dark:text-zig-100"
                >
                    <User size={22} width={22} class="min-h-5.5 min-w-5.5 shrink-0" />&nbsp;<a
                        class="truncate hover:text-zig-700 hover:underline dark:hover:text-zig-300"
                        href={(is_codeberg ? '/profiles/codeberg/' : '/profiles/github/') +
                            clean_owner_name}>{clean_owner_name}</a
                    >
                </span>
                <span
                    class="flex shrink-0 items-center justify-center px-2"
                    title={is_codeberg ? 'Codeberg' : 'GitHub'}
                >
                    {#if is_codeberg}
                        <MountainSnow size={22} class="min-h-5.5 min-w-5.5 shrink-0" />
                    {:else}
                        <Github size={22} class="min-h-5.5 min-w-5.5 shrink-0" />
                    {/if}
                </span>
                <span
                    class="flex shrink-0 items-center justify-center gap-1 rounded-r-2xl bg-gray-900 px-2"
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
                        width="22"
                        height="22"
                        class="min-h-5.5 min-w-5.5 rounded-full border border-stone-100"
                    />

                    {#if props.primary_language !== 'Zig'}
                        <img
                            src="/languages-logo/zig-logo.png"
                            alt="zig"
                            width="22"
                            height="22"
                            class="min-h-5.5 min-w-5.5 rounded-full border border-stone-100"
                        />
                    {/if}
                </span>
            </p>
            <div class="flex flex-wrap gap-1.5">
                <span class="flex h-5 items-center rounded-full bg-slate-100 dark:bg-slate-700">
                    <span
                        class="flex h-full items-center rounded-full bg-slate-200 px-1.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        <Package size={10} />
                    </span>
                    <span class="px-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                        >{props.minimum_zig_version}</span
                    >
                </span>

                <span
                    class="flex h-5 items-center rounded-full bg-emerald-100 dark:bg-emerald-900/40"
                >
                    <span
                        class="flex h-full items-center rounded-full bg-emerald-200 px-1.5 text-emerald-700 dark:bg-emerald-800 dark:text-emerald-300"
                    >
                        <Scale size={10} />
                    </span>
                    <span class="px-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                        >{props.spdx_id}</span
                    >
                </span>

                {#if formatted_pushed_at}
                    <span class="flex h-5 items-center rounded-full bg-sky-100 dark:bg-sky-900/40">
                        <span
                            class="flex h-full items-center rounded-full bg-sky-200 px-1.5 text-sky-700 dark:bg-sky-800 dark:text-sky-300"
                        >
                            <Clock size={10} />
                        </span>
                        <span class="px-1.5 text-xs font-medium text-sky-700 dark:text-sky-300"
                            >{formatted_pushed_at}</span
                        >
                    </span>
                {/if}
            </div>
            <p class="line-clamp-3 font-normal text-gray-700 dark:text-gray-400">
                {props.description}
            </p>
            <div
                class="grid grid-cols-4 gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200"
            >
                <div
                    class="flex items-center justify-center gap-1 rounded-lg bg-stone-50 py-1.5 dark:bg-stone-800/50"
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
                    class="flex items-center justify-center gap-1 rounded-lg bg-stone-50 py-1.5 dark:bg-stone-800/50"
                    title="Watchers"
                >
                    <Eye size={13} class="shrink-0 text-sky-500" />
                    <span class="truncate tabular-nums">{format_count(watchers)}</span>
                </div>

                <div
                    class="flex items-center justify-center gap-1 rounded-lg bg-stone-50 py-1.5 dark:bg-stone-800/50"
                    title="Forks"
                >
                    <GitFork size={13} class="shrink-0 text-pink-500" />
                    <span class="truncate tabular-nums">{format_count(forks_count)}</span>
                </div>

                <div
                    class="flex items-center justify-center gap-1 rounded-lg bg-stone-50 py-1.5 dark:bg-stone-800/50"
                    title="Issues"
                >
                    <CircleDotDashed size={13} class="shrink-0 text-green-500" />
                    <span class="truncate tabular-nums">{format_count(issues)}</span>
                </div>
            </div>
            <div class="mt-auto flex items-center justify-between gap-3">
                <img
                    src={avatar_src}
                    alt="-"
                    width="40"
                    height="40"
                    class="w-10 shrink-0 rounded-full border border-stone-100"
                    onerror={use_profile_placeholder}
                />

                <div class="flex min-w-0 flex-col items-end gap-2">
                    {#if props.type_of_card === 'packages-display'}
                        <a
                            href={detail_href}
                            type="button"
                            class=":ring-cyan-700 group relative flex items-stretch justify-center rounded-full border border-zinc-200 bg-white p-0.5 text-center font-medium text-gray-900 transition-[color,background-color,border-color,text-decoration-color,fill,stroke,box-shadow] focus:z-10 focus:text-cyan-700 focus:ring-4 focus:outline-none enabled:hover:bg-gray-100 enabled:hover:text-cyan-700 dark:border-zinc-600 dark:bg-transparent dark:text-gray-400 dark:enabled:hover:bg-gray-700 dark:enabled:hover:text-white"
                            ><span
                                class="flex items-stretch rounded-md px-4 py-2 text-sm transition-all duration-200"
                                >View Package</span
                            ></a
                        >
                    {:else if props.type_of_card === 'program-display'}
                        <a
                            href={detail_href}
                            type="button"
                            class=":ring-cyan-700 group relative flex items-stretch justify-center rounded-full border border-zinc-200 bg-white p-0.5 text-center font-medium text-gray-900 transition-[color,background-color,border-color,text-decoration-color,fill,stroke,box-shadow] focus:z-10 focus:text-cyan-700 focus:ring-4 focus:outline-none enabled:hover:bg-gray-100 enabled:hover:text-cyan-700 dark:border-zinc-600 dark:bg-transparent dark:text-gray-400 dark:enabled:hover:bg-gray-700 dark:enabled:hover:text-white"
                            ><span
                                class="flex items-stretch rounded-md px-4 py-2 text-sm transition-all duration-200"
                                >View Program</span
                            ></a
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
