<script>
    import TimeAgo from 'javascript-time-ago';
    import en from 'javascript-time-ago/locale/en';
    import DependencyCard from './DependencyCard.svelte';
    import { marked } from 'marked';
    import { onMount } from 'svelte';
    import LoadingSpinner from './LoadingSpinner.svelte';
    import Github from './Github.svelte';
    import { get_the_actual_avatar_url, parseDate } from '$lib/api';
    import { prepareReadmeHtml } from '$lib/readme-html.js';
    import { README_CODE_BLOCK_CLASS, README_COPY_BUTTON_ATTR } from '$lib/readme-code.js';
    import {
        BookOpen,
        CalendarDays,
        Check,
        CircleDotDashed,
        Clock,
        Copy,
        ExternalLink,
        Eye,
        File,
        Folder,
        GitFork,
        Layers,
        Package,
        Scale,
        Star
    } from '@lucide/svelte';

    TimeAgo.addLocale(en);
    const timeAgo = new TimeAgo('en-US');

    const data = $props();
    const provider_id = $derived(data.provider_id);
    const route_thingy = $derived(data.route_thingy === 'programs' ? 'programs' : 'packages');
    const is_package = $derived(route_thingy === 'packages');

    const DEFAULT_BRANCH_VERSION = '__ZIGISTRY__DEFAULT__BRANCH__';
    const LATEST_UNSTABLE_OPTION = '__ZIGISTRY__LATEST__UNSTABLE__';

    const library_r = $derived(Array.isArray(data.releases) ? data.releases : []);
    const dependencies_list = $derived(Array.isArray(data.dependencies) ? data.dependencies : []);
    const dependents_list = $derived(Array.isArray(data.dependents) ? data.dependents : []);

    const parsed_publish_date = $derived(parseDate(data.publish_date || data.published_date));
    const formatted_publish_date = $derived(
        parsed_publish_date ? timeAgo.format(parsed_publish_date) : 'recently'
    );
    const absolute_publish_date = $derived(
        parsed_publish_date ? parsed_publish_date.toLocaleDateString('en-US') : 'Unknown'
    );

    const project_structure = $derived.by(() => {
        const raw = data.directory_files;
        if (!raw || typeof raw !== 'string') return { directories: [], files: [] };
        const parts = raw.split('\n\n');
        const directories = parts[0] ? parts[0].split('\n').filter(Boolean) : [];
        const files = parts[1] ? parts[1].split('\n').filter(Boolean) : [];
        return { directories, files };
    });
    const project_entry_count = $derived(
        project_structure.directories.length + project_structure.files.length
    );

    const versions_to_show = $derived(
        Array.from(
            new Set(library_r.filter((release_name) => release_name !== DEFAULT_BRANCH_VERSION))
        )
    );

    const clean_owner_name = $derived(
        typeof data.owner_name === 'string' && data.owner_name.includes('/')
            ? data.owner_name.split('/')[1]
            : data.owner_name || ''
    );

    const provider_href_base = $derived(
        provider_id === 'gh' ? 'https://github.com' : 'https://codeberg.org'
    );
    const repository_web_url = $derived(
        `${provider_href_base}/${clean_owner_name}/${data.repo_name}`
    );
    const repository_git_url = $derived(`${repository_web_url}.git`);
    const documentation_url = $derived(
        clean_owner_name && data.repo_name
            ? `https://zigref.dev/${provider_id === 'gh' ? 'gh' : 'cb'}/${clean_owner_name}/${data.repo_name}`
            : ''
    );
    const profile_href = $derived(
        `/profiles/${provider_id === 'gh' ? 'github' : 'codeberg'}/${clean_owner_name}`
    );
    const provider_label = $derived(provider_id === 'gh' ? 'GitHub' : 'Codeberg');

    const tree_ref = $derived(data.current_version_tag || data.default_branch_name || 'main');
    const dir_url_prefix = $derived(
        provider_id === 'gh'
            ? `${repository_web_url}/tree/${tree_ref}`
            : `${repository_web_url}/src/branch/${tree_ref}`
    );
    const file_url_prefix = $derived(
        provider_id === 'gh'
            ? `${repository_web_url}/blob/${tree_ref}`
            : `${repository_web_url}/src/branch/${tree_ref}`
    );

    const default_selected_release = $derived(
        is_package
            ? typeof data.current_version_tag === 'string' &&
              versions_to_show.includes(data.current_version_tag)
                ? data.current_version_tag
                : versions_to_show[0] || LATEST_UNSTABLE_OPTION
            : LATEST_UNSTABLE_OPTION
    );
    let selected_release = $state(LATEST_UNSTABLE_OPTION);
    const install_command = $derived(
        versions_to_show.length > 0 && selected_release !== LATEST_UNSTABLE_OPTION
            ? `zig fetch --save git+${repository_git_url}#${selected_release}`
            : `zig fetch --save git+${repository_git_url}`
    );
    const clone_command = $derived(`git clone ${repository_git_url}`);
    const command_to_copy = $derived(is_package ? install_command : clone_command);

    const current_version_label = $derived(
        is_package
            ? selected_release !== LATEST_UNSTABLE_OPTION
                ? selected_release
                : 'latest'
            : data.default_branch_name || 'main'
    );

    const avatar_src = $derived(
        get_the_actual_avatar_url(provider_id, data.avatar_id) || '/profile-placeholder.png'
    );

    /** @param {unknown} value */
    function to_count(value) {
        return typeof value === 'number' && Number.isFinite(value) ? value : null;
    }

    /** @param {number | null} value */
    function format_count(value) {
        return value === null ? '—' : value.toLocaleString('en-US');
    }

    const stars = $derived(to_count(data.stars_count));
    const watchers = $derived(to_count(data.watchers_count));
    const forks = $derived(to_count(data.forks_count));
    const issues = $derived(to_count(data.issues_count));

    $effect(() => {
        selected_release = default_selected_release;
    });

    let readme_text_html_content = $state('');
    /** @type {'loading' | 'success' | 'error'} */
    let readme_status = $state('loading');
    /** @type {string | null} */
    let readme_error = $state(null);

    /** @type {'readme' | 'dependencies' | 'dependents' | 'structure' | 'versions'} */
    let active_tab = $state('readme');
    let copied = $state(false);
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let copied_timeout;

    const README_EXTENSION_MAP = [
        ['.adoc', 'asciidoc'],
        ['.asciidoc', 'asciidoc'],
        ['.asc', 'asciidoc'],
        ['.rst', 'rst'],
        ['.org', 'org'],
        ['.textile', 'textile'],
        ['.rdoc', 'rdoc'],
        ['.creole', 'creole'],
        ['.mediawiki', 'mediawiki'],
        ['.wiki', 'mediawiki'],
        ['.pod', 'pod']
    ];

    function get_the_readme_format(url) {
        const path = new URL(url).pathname.toLowerCase();
        for (const [ext, fmt] of README_EXTENSION_MAP) {
            if (path.endsWith(ext)) return fmt;
        }
        return 'markdown';
    }

    async function renderReadme(content, format) {
        switch (format) {
            case 'asciidoc': {
                // Loaded on demand: most READMEs are Markdown, and the
                // Asciidoctor browser build is ~1 MB, so keep it out of the
                // initial package/program page chunk.
                const { convert } = await import('asciidoctor');
                return convert(content);
            }
            case 'rst': {
                // Rare format: keep rst-compiler (and its Shiki/Katex
                // dependencies) out of the initial package page chunk.
                const { RstToHtmlCompiler } = await import('rst-compiler');
                const rstCompiler = new RstToHtmlCompiler();
                const parseResult = rstCompiler.parse(content);
                const result = rstCompiler.generate({
                    basePath: '/',
                    currentDocPath: 'readme',
                    docs: [{ docPath: 'readme', parserOutput: parseResult }]
                });
                return result.body;
            }
            case 'org': {
                const { default: orgPkg } = await import('org');
                const { Parser: OrgParser, ConverterHTML: OrgConverterHTML } = orgPkg;
                const doc = new OrgParser().parse(content);
                const htmlDoc = doc.convert(OrgConverterHTML, {
                    headerOffset: 1,
                    exportFromLineNumber: false,
                    suppressSubScriptHandling: false,
                    suppressAutoLink: false
                });
                return htmlDoc.toString();
            }
            case 'textile': {
                const { default: textile } = await import('textile-js');
                return textile(content);
            }
            default:
                return marked(content).toString();
        }
    }

    async function get_readme_contents() {
        readme_status = 'loading';
        readme_error = null;

        if (!data.readme_url) {
            readme_text_html_content = 'No readme available.';
            readme_status = 'success';
            return;
        }

        try {
            const response = await fetch(data.readme_url);
            if (!response.ok) throw new Error('Network response was not ok');
            const text = await response.text();
            const format = get_the_readme_format(data.readme_url);
            const html = await renderReadme(text, format);
            // Sanitize once, resolve repository-relative links, and give every
            // generated table its overflow wrapper.
            readme_text_html_content = prepareReadmeHtml(html, {
                readmeUrl: data.readme_url,
                provider: provider_id,
                owner: clean_owner_name,
                repo: data.repo_name,
                branch: data.current_version_tag || data.default_branch_name,
                defaultBranch: data.default_branch_name
            });
            readme_status = 'success';
        } catch (error) {
            console.error('Error fetching/rendering readme:', error);
            readme_text_html_content = '';
            readme_error = 'Could not load the readme.';
            readme_status = 'error';
        }
    }

    async function copy_command() {
        try {
            await navigator.clipboard.writeText(command_to_copy);
            copied = true;
            clearTimeout(copied_timeout);
            copied_timeout = setTimeout(() => (copied = false), 2000);
        } catch (error) {
            console.error('Could not copy command:', error);
        }
    }

    /** @type {WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>} */
    const copy_button_timeouts = new WeakMap();

    /** @param {MouseEvent} event */
    async function copy_readme_code(event) {
        const target = event.target;
        if (!(target instanceof Element)) return;

        const button = target.closest(`[${README_COPY_BUTTON_ATTR}]`);
        if (!(button instanceof HTMLButtonElement)) return;

        const block = button.closest(`.${README_CODE_BLOCK_CLASS}`);
        const code = block?.querySelector('pre code, pre');
        if (!code) return;

        try {
            // `textContent` is the original source even after highlighting:
            // token spans contain the same characters and nothing else.
            await navigator.clipboard.writeText(code.textContent ?? '');
            set_copy_button_state(button, 'Copied', true);
        } catch (error) {
            console.error('Could not copy code:', error);
            set_copy_button_state(button, 'Copy failed', false);
        }
    }

    /**
     * @param {HTMLButtonElement} button
     * @param {string} message
     * @param {boolean} success
     */
    function set_copy_button_state(button, message, success) {
        const status = button.querySelector('.readme-copy-status');

        button.classList.toggle('is-copied', success);
        button.classList.toggle('is-copy-error', !success);
        button.setAttribute('aria-label', success ? 'Copied' : 'Copy code');
        button.setAttribute('title', success ? 'Copied' : message);
        if (status) status.textContent = message;

        clearTimeout(copy_button_timeouts.get(button));
        copy_button_timeouts.set(
            button,
            setTimeout(() => {
                button.classList.remove('is-copied', 'is-copy-error');
                button.setAttribute('aria-label', 'Copy code');
                button.setAttribute('title', 'Copy code');
                if (status) status.textContent = '';
            }, 2000)
        );
    }

    onMount(() => {
        get_readme_contents();

        // README HTML is injected after mount, so delegate copy clicks at the
        // document level instead of binding handlers to dynamic markup.
        document.addEventListener('click', copy_readme_code);
        return () => document.removeEventListener('click', copy_readme_code);
    });
</script>

<!-- Header -->
<section class="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-[#181818]">
    <div class="site-container py-6 sm:py-8">
        <nav class="mb-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <a
                href="/{route_thingy}"
                class="hover:text-zig-700 hover:underline dark:hover:text-zig-400"
                >{is_package ? 'Packages' : 'Programs'}</a
            >
            <span aria-hidden="true">/</span>
            <a
                href={profile_href}
                class="hover:text-zig-700 hover:underline dark:hover:text-zig-400"
                >{clean_owner_name}</a
            >
            <span aria-hidden="true">/</span>
            <span class="text-zinc-700 dark:text-zinc-300">{data.repo_name}</span>
        </nav>

        <div class="flex flex-col gap-6 md:items-start md:justify-between lg:flex-row">
            <div class="flex min-w-0 items-start gap-4">
                <img
                    src={avatar_src}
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
                            {data.repo_name}
                        </h1>
                        <span
                            class="inline-flex shrink-0 items-center rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 font-mono text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                        >
                            {current_version_label}
                        </span>
                    </div>

                    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        by <a
                            href={profile_href}
                            class="font-medium text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-400"
                            >{clean_owner_name}</a
                        >
                    </p>

                    <p
                        class="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300"
                    >
                        {data.description || 'No description provided.'}
                    </p>

                    <div
                        class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400"
                    >
                        <span class="inline-flex items-center gap-1.5">
                            {#if provider_id === 'gh'}
                                <Github size={14} />
                            {:else}
                                <Layers size={14} aria-hidden="true" />
                            {/if}
                            {provider_label}
                        </span>
                        {#if data.license}
                            <span class="inline-flex items-center gap-1.5" title="License">
                                <Scale size={14} aria-hidden="true" />
                                {data.license}
                            </span>
                        {/if}
                        {#if data.minimum_zig_version}
                            <span
                                class="inline-flex items-center gap-1.5"
                                title="Minimum Zig version"
                            >
                                <Package size={14} aria-hidden="true" />
                                Zig {data.minimum_zig_version}
                            </span>
                        {/if}
                        <span
                            class="inline-flex items-center gap-1.5"
                            title={absolute_publish_date}
                        >
                            <Clock size={14} aria-hidden="true" />
                            Updated {formatted_publish_date}
                        </span>
                    </div>
                </div>
            </div>

            <div class="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <a
                    href={repository_web_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/60 dark:hover:bg-zinc-800 dark:hover:text-zig-300"
                >
                    {#if provider_id === 'gh'}
                        <Github size={16} />
                    {:else}
                        <Layers size={16} aria-hidden="true" />
                    {/if}
                    Repository
                </a>
                {#if is_package && documentation_url}
                    <a
                        href={documentation_url}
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

<!-- Install / clone strip -->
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
                    {is_package ? 'Install' : 'Clone'}
                </span>
                {#if is_package && versions_to_show.length > 0}
                    <label class="sr-only" for="version-selection-dropdown"
                        >Repository version</label
                    >
                    <select
                        id="version-selection-dropdown"
                        bind:value={selected_release}
                        class="rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-xs text-zinc-700 transition-colors hover:border-zig-100 focus:border-zig-400 focus:ring-2 focus:ring-zig-400/30 focus:outline-none dark:border-zinc-700 dark:bg-[#2a2a2a] dark:text-zinc-200 dark:hover:border-zig-500/50"
                    >
                        {#each versions_to_show as release_name (release_name)}
                            <option value={release_name}>{release_name}</option>
                        {/each}
                        <option value={LATEST_UNSTABLE_OPTION}>latest (unstable)</option>
                    </select>
                {/if}
            </div>
            <div
                class="flex min-w-0 items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-700 dark:bg-[#2a2a2a]"
            >
                <code
                    class="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-nowrap text-zig-700 sm:text-sm dark:text-zig-200"
                    >{command_to_copy}</code
                >
                <button
                    type="button"
                    class="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:outline-none dark:border-zinc-600 dark:bg-[#333] dark:text-zinc-100 dark:hover:border-zig-500/50 dark:hover:bg-zinc-700 dark:hover:text-zig-300"
                    onclick={copy_command}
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
                <dd class="mt-0.5 font-mono text-zinc-900 dark:text-zinc-100">
                    {current_version_label}
                </dd>
            </div>
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">License</dt>
                <dd class="mt-0.5 text-zinc-900 dark:text-zinc-100">{data.license || '—'}</dd>
            </div>
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">Zig</dt>
                <dd class="mt-0.5 text-zinc-900 dark:text-zinc-100">
                    {data.minimum_zig_version ? data.minimum_zig_version : '—'}
                </dd>
            </div>
            <div>
                <dt class="text-zinc-500 dark:text-zinc-400">Updated</dt>
                <dd class="mt-0.5 text-zinc-900 dark:text-zinc-100" title={absolute_publish_date}>
                    {formatted_publish_date}
                </dd>
            </div>
        </dl>
    </div>
</section>

<!-- Content -->
<div class="site-container py-8">
    <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <main class="min-w-0">
            <div
                class="mb-6 flex gap-6 overflow-x-auto border-b border-zinc-200 text-sm dark:border-zinc-800"
                role="tablist"
                aria-label="Package sections"
            >
                {@render tab_button('readme', 'Readme')}
                {@render tab_button('dependencies', `Dependencies (${dependencies_list.length})`)}
                {#if data.show_dependents}
                    {@render tab_button('dependents', `Dependents (${dependents_list.length})`)}
                {/if}
                {#if data.directory_files}
                    {@render tab_button('structure', `Code (${project_entry_count})`)}
                {/if}
                {@render tab_button('versions', `Versions (${versions_to_show.length})`)}
            </div>

            {#if active_tab === 'readme'}
                <section
                    class="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-[#1e1e1e]"
                >
                    {#if readme_status === 'loading'}
                        <div
                            class="flex min-h-40 items-center justify-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"
                        >
                            <LoadingSpinner size={18} label="Loading readme…" />
                            <span aria-hidden="true">Loading readme…</span>
                        </div>
                    {:else if readme_status === 'error'}
                        <div
                            role="alert"
                            class="flex flex-col items-start gap-3 py-8 text-sm text-zinc-600 dark:text-zinc-300"
                        >
                            <p>{readme_error}</p>
                            <button
                                type="button"
                                class="rounded-lg border border-zig-500 px-4 py-2 font-medium text-zig-700 transition-colors hover:bg-zig-50 focus-visible:ring-2 focus-visible:ring-zig-400 focus-visible:outline-none dark:text-zig-300 dark:hover:bg-zinc-800"
                                onclick={get_readme_contents}
                            >
                                Try again
                            </button>
                        </div>
                    {:else}
                        <div class="readmeDiv prose max-w-none prose-zinc dark:prose-invert">
                            <!-- Already sanitized by prepareReadmeHtml() when the README loads. -->
                            {@html readme_text_html_content}
                        </div>
                    {/if}
                </section>
            {:else if active_tab === 'dependencies'}
                <section
                    class="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-[#1e1e1e]"
                >
                    {#if dependencies_list.length === 0}
                        <p class="text-sm text-zinc-500 dark:text-zinc-400">
                            This package has no dependencies.
                        </p>
                    {:else}
                        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {#each dependencies_list as dependency (dependency.url)}
                                <DependencyCard
                                    name={dependency.name}
                                    url={dependency.url}
                                    hash={dependency.hash}
                                />
                            {/each}
                        </div>
                    {/if}
                </section>
            {:else if active_tab === 'dependents'}
                <section
                    class="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-[#1e1e1e]"
                >
                    {#if dependents_list.length === 0}
                        <p class="text-sm text-zinc-500 dark:text-zinc-400">
                            This package has no dependents.
                        </p>
                    {:else}
                        <ul class="divide-y divide-zinc-100 dark:divide-zinc-800">
                            {#each dependents_list as dependent (dependent)}
                                {@const dependent_iter = dependent.split('/')}
                                {@const url = `/packages/${dependent_iter[0] === 'gh' ? 'github' : 'codeberg'}/${dependent_iter[1]}/${dependent_iter[2]}`}
                                <li>
                                    <a
                                        href={url}
                                        class="flex items-center gap-2 py-2.5 font-mono text-sm text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                                    >
                                        <Package
                                            size={14}
                                            aria-hidden="true"
                                            class="shrink-0 text-zinc-400"
                                        />
                                        <span class="truncate"
                                            >{dependent_iter[1]}/{dependent_iter[2]}</span
                                        >
                                    </a>
                                </li>
                            {/each}
                        </ul>
                    {/if}
                </section>
            {:else if active_tab === 'structure'}
                <section
                    class="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-[#1e1e1e]"
                >
                    <ul class="space-y-0.5 font-mono text-sm">
                        {#if project_structure.directories.length > 0}
                            {#each project_structure.directories as dir (dir)}
                                <li class="flex items-center gap-2">
                                    <Folder
                                        size={15}
                                        aria-hidden="true"
                                        class="shrink-0 text-blue-500"
                                    />
                                    <a
                                        href="{dir_url_prefix}/{dir}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-400"
                                        >{dir}/</a
                                    >
                                </li>
                            {/each}
                        {/if}
                        {#if project_structure.files.length > 0}
                            {#each project_structure.files as file (file)}
                                <li class="flex items-center gap-2">
                                    <File
                                        size={15}
                                        aria-hidden="true"
                                        class="shrink-0 text-zig-500"
                                    />
                                    <a
                                        href="{file_url_prefix}/{file}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="text-zinc-700 hover:text-zig-700 hover:underline dark:text-zinc-300 dark:hover:text-zig-400"
                                        >{file}</a
                                    >
                                </li>
                            {/each}
                        {/if}
                    </ul>
                </section>
            {:else if active_tab === 'versions'}
                <section
                    class="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-[#1e1e1e]"
                >
                    {#if library_r.length === 0}
                        <p class="text-sm text-zinc-500 dark:text-zinc-400">
                            This package has no versions.
                        </p>
                    {:else}
                        <div class="overflow-x-auto">
                            <table class="w-full text-left text-sm">
                                <thead
                                    class="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
                                >
                                    <tr>
                                        <th class="py-2 pr-4 font-medium">Version</th>
                                        <th class="py-2 font-medium">Source</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800">
                                    <tr>
                                        <td class="py-2.5 pr-4">
                                            <a
                                                href="/{route_thingy}/{provider_id === 'gh'
                                                    ? 'github'
                                                    : 'codeberg'}/{data.owner_name}/{data.repo_name}"
                                                class="font-mono font-medium text-zig-700 hover:underline dark:text-zig-400"
                                                >{data.default_branch_name || 'main'}</a
                                            >
                                        </td>
                                        <td class="py-2.5 text-zinc-500 dark:text-zinc-400">
                                            default branch
                                        </td>
                                    </tr>
                                    {#each versions_to_show as release_name (release_name)}
                                        <tr>
                                            <td class="py-2.5 pr-4">
                                                <a
                                                    href="/{route_thingy}/{provider_id === 'gh'
                                                        ? 'github'
                                                        : 'codeberg'}/{data.owner_name}/{data.repo_name}/versions/{release_name}"
                                                    class="font-mono font-medium text-zig-700 hover:underline dark:text-zig-400"
                                                    >{release_name}</a
                                                >
                                            </td>
                                            <td class="py-2.5 text-zinc-500 dark:text-zinc-400"
                                                >tag</td
                                            >
                                        </tr>
                                    {/each}
                                </tbody>
                            </table>
                        </div>
                    {/if}
                </section>
            {/if}
        </main>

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
                            {format_count(stars)}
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
                            {format_count(watchers)}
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
                            {format_count(forks)}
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
                            {format_count(issues)}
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
                        <dd class="font-mono text-zinc-800 dark:text-zinc-200">
                            {current_version_label}
                        </dd>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <dt class="text-zinc-500 dark:text-zinc-400">License</dt>
                        <dd class="text-zinc-800 dark:text-zinc-200">{data.license || '—'}</dd>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <dt class="text-zinc-500 dark:text-zinc-400">Min. Zig</dt>
                        <dd class="text-zinc-800 dark:text-zinc-200">
                            {data.minimum_zig_version || '—'}
                        </dd>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <dt
                            class="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400"
                        >
                            <CalendarDays size={14} aria-hidden="true" />
                            Updated
                        </dt>
                        <dd
                            class="text-right text-zinc-800 dark:text-zinc-200"
                            title={absolute_publish_date}
                        >
                            {formatted_publish_date}
                        </dd>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <dt class="text-zinc-500 dark:text-zinc-400">Source</dt>
                        <dd class="text-zinc-800 dark:text-zinc-200">{provider_label}</dd>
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
                            onclick={() => (active_tab = 'dependencies')}
                        >
                            <span class="inline-flex items-center gap-2">
                                <Package size={14} aria-hidden="true" class="text-zinc-400" />
                                Dependencies
                            </span>
                            <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                                {dependencies_list.length}
                            </span>
                        </button>
                    </li>
                    {#if data.show_dependents}
                        <li>
                            <button
                                type="button"
                                class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                                onclick={() => (active_tab = 'dependents')}
                            >
                                <span class="inline-flex items-center gap-2">
                                    <Layers size={14} aria-hidden="true" class="text-zinc-400" />
                                    Dependents
                                </span>
                                <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                                    {dependents_list.length}
                                </span>
                            </button>
                        </li>
                    {/if}
                    {#if data.directory_files}
                        <li>
                            <button
                                type="button"
                                class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                                onclick={() => (active_tab = 'structure')}
                            >
                                <span class="inline-flex items-center gap-2">
                                    <Folder size={14} aria-hidden="true" class="text-zinc-400" />
                                    Project files
                                </span>
                                <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                                    {project_entry_count}
                                </span>
                            </button>
                        </li>
                    {/if}
                    <li>
                        <button
                            type="button"
                            class="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 text-left text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                            onclick={() => (active_tab = 'versions')}
                        >
                            <span class="inline-flex items-center gap-2">
                                <Clock size={14} aria-hidden="true" class="text-zinc-400" />
                                Versions
                            </span>
                            <span class="text-zinc-500 tabular-nums dark:text-zinc-400">
                                {versions_to_show.length}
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
                            href={repository_web_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="flex items-center gap-2 rounded-md px-1 py-1.5 text-zinc-700 hover:text-zig-700 dark:text-zinc-300 dark:hover:text-zig-400"
                        >
                            <ExternalLink size={14} aria-hidden="true" class="text-zinc-400" />
                            Repository
                        </a>
                    </li>
                    {#if is_package && documentation_url}
                        <li>
                            <a
                                href={documentation_url}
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
    </div>
</div>

{#snippet tab_button(id, label)}
    <button
        type="button"
        role="tab"
        aria-selected={active_tab === id}
        class="-mb-px shrink-0 cursor-pointer border-b-2 pb-2.5 font-medium whitespace-nowrap transition-colors {active_tab ===
        id
            ? 'border-zig-500 text-zinc-900 dark:text-zinc-100'
            : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'}"
        onclick={() => (active_tab = id)}
    >
        {label}
    </button>
{/snippet}
