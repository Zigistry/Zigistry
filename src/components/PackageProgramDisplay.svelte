<script>
    import Card from './Card.svelte';
    import TimeAgo from 'javascript-time-ago';
    import en from 'javascript-time-ago/locale/en';
    import { Badge, Tabs, TabItem } from 'flowbite-svelte';
    import DependencyCard from './DependencyCard.svelte';
    import DOMPurify from 'dompurify';
    import { marked } from 'marked';
    import { onMount } from 'svelte';
    import LeftMiniTitle from './LeftMiniTitle.svelte';
    import LoadingSpinner from './LoadingSpinner.svelte';
    import { Heading4Icon, InfoIcon, Folder, File } from '@lucide/svelte';
    import { parseDate } from '$lib/api';

    const data = $props();
    const provider_id = $derived(data.provider_id);
    const route_thingy = $derived(data.route_thingy === 'programs' ? 'programs' : 'packages');

    const DEFAULT_BRANCH_VERSION = '__ZIGISTRY__DEFAULT__BRANCH__';
    const LATEST_UNSTABLE_OPTION = '__ZIGISTRY__LATEST__UNSTABLE__'; // this is just for the ui, not an actual value from db.

    const library_r = $derived(Array.isArray(data.releases) ? data.releases : []);
    const dependencies_list = $derived(Array.isArray(data.dependencies) ? data.dependencies : []);
    const dependents_list = $derived(Array.isArray(data.dependents) ? data.dependents : []);

    const formatted_publish_date = $derived.by(() => {
        const raw = data.publish_date || data.published_date;
        const d = parseDate(raw);
        return d ? timeAgo.format(d) : 'Recently';
    });

    const project_structure = $derived.by(() => {
        const raw = data.directory_files;
        if (!raw || typeof raw !== 'string') return { directories: [], files: [] };
        const parts = raw.split('\n\n');
        const directories = parts[0] ? parts[0].split('\n').filter(Boolean) : [];
        const files = parts[1] ? parts[1].split('\n').filter(Boolean) : [];
        return { directories, files };
    });
    const versions_to_show = $derived(
        Array.from(
            new Set(library_r.filter((release_name) => release_name !== DEFAULT_BRANCH_VERSION))
        )
    );
    const repository_web_url = $derived(
        `https://${provider_id === 'gh' ? 'github.com' : 'codeberg.org'}/${data.owner_name}/${data.repo_name}`
    );
    const repository_git_url = $derived(`${repository_web_url}.git`);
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
        route_thingy === 'packages'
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

    $effect(() => {
        selected_release = default_selected_release;
    });

    TimeAgo.addLocale(en);
    let readme_text_html_content = $state('');
    /** @type {'loading' | 'success' | 'error'} */
    let readme_status = $state('loading');
    /** @type {string | null} */
    let readme_error = $state(null);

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
            readme_text_html_content = DOMPurify.sanitize(html);
            readme_status = 'success';
        } catch (error) {
            console.error('Error fetching/rendering readme:', error);
            readme_text_html_content = '';
            readme_error = 'Could not load the readme.';
            readme_status = 'error';
        }
    }

    const timeAgo = new TimeAgo('en-US');

    onMount(() => {
        get_readme_contents();
    });
</script>

<LeftMiniTitle name={data.version_name + ' details'} icon={InfoIcon} />

<Badge rounded color="blue" class="mt-2 mr-0 mb-0 ml-10 text-xl"
    >Last updated: {formatted_publish_date}</Badge
>

<div class="mt-3 min-h-screen p-2 sm:px-4 sm:pb-4 md:px-6 md:pb-6 lg:px-8 lg:pb-8">
    <Card
        avatar_url={data.avatar_id}
        owner_name={data.owner_name}
        repo_name={data.repo_name}
        stars={data.stars_count}
        description={data.description}
        watchers={data.watchers_count}
        forks={data.forks_count}
        issues={data.issues_count}
        provider={data.provider_id}
        spdx_id={data.license}
        minimum_zig_version={data.minimum_zig_version}
        primary_language={data.primary_language}
        type_of_card="special-display"
        is_package={route_thingy === 'packages'}
    />

    <div class="mb-10"></div>

    {#if route_thingy === 'packages'}
        <div class="mb-6 rounded-2xl border border-zig-500 bg-[#1e1e1e] p-3 sm:p-4">
            <div class="flex flex-col gap-3">
                {#if versions_to_show.length > 0}
                    <label class="sr-only" for="version-selection-dropdown"
                        >Repository version</label
                    >
                    <select
                        id="version-selection-dropdown"
                        bind:value={selected_release}
                        class="w-full rounded-xl border border-zig-500 bg-[#2e2e2e] px-4 py-3 font-mono text-sm text-zig-200 transition outline-none focus:border-zig-400 sm:max-w-sm"
                    >
                        {#each versions_to_show as release_name}
                            <option value={release_name}>{release_name}</option>
                        {/each}
                        <option value={LATEST_UNSTABLE_OPTION}>latest (unstable)</option>
                    </select>
                {/if}
                <div
                    class="flex overflow-x-auto rounded-xl border border-zig-500 bg-[#2e2e2e] px-4 py-3"
                >
                    <code
                        class="my-auto mr-5 block min-w-max cursor-pointer font-mono text-sm text-zig-200
                        sm:text-base">{install_command}</code
                    >
                    <button
                        class="rounded-xl border border-zig-500 bg-[#2e2e2e] px-4 py-3 font-mono text-sm text-zig-200 transition outline-none focus:border-zig-400"
                        onclick={(e) => {
                            const btn = e.currentTarget;
                            navigator.clipboard.writeText(install_command);
                            btn.innerText = 'Copied!';
                            setTimeout(() => {
                                btn.innerText = 'Copy';
                            }, 2000);
                        }}
                    >
                        Copy
                    </button>
                </div>
            </div>
        </div>
    {/if}

    <Tabs
        tabStyle="full"
        class="mt-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-1 max-sm:space-x-0 dark:bg-[#1e1e1e]"
    >
        <TabItem open title="Readme" class="w-full">
            <div class="rounded-lg bg-white p-3 sm:rounded-lg sm:p-6 dark:bg-[#1e1e1e]">
                <h2
                    class="mb-3 border-b border-zinc-300 pb-2 text-xl font-bold text-black sm:mb-4 sm:text-2xl dark:border-zig-500 dark:text-white"
                >
                    Readme
                </h2>
                {#if readme_status === 'loading'}
                    <div
                        class="flex min-h-40 items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-300"
                    >
                        <LoadingSpinner size={18} label="Loading readme…" />
                        <span aria-hidden="true">Loading readme…</span>
                    </div>
                {:else if readme_status === 'error'}
                    <div
                        role="alert"
                        class="flex flex-col items-start gap-3 py-8 text-sm text-gray-600 dark:text-gray-300"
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
                    <div class="readmeDiv">
                        {@html readme_text_html_content}
                    </div>
                {/if}
            </div>
        </TabItem>
        <TabItem title={'Dependencies: ' + dependencies_list.length} class="w-full">
            <div class="m-0 rounded-lg bg-white p-3 sm:rounded-xl sm:p-6 dark:bg-[#1e1e1e]">
                <h2
                    class="mb-3 border-b border-zinc-300 pb-2 text-xl font-bold text-black sm:mb-4 sm:text-2xl dark:border-zig-500 dark:text-white"
                >
                    Dependencies
                </h2>
                <div class="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {#if dependencies_list.length === 0}
                        This package has no dependencies.
                    {:else}
                        {#each dependencies_list as dependency}
                            <DependencyCard
                                name={dependency.name}
                                url={dependency.url}
                                hash={dependency.hash}
                            />
                        {/each}
                    {/if}
                </div>
            </div>
        </TabItem>
        {#if data.show_dependents}
            <TabItem title={'Dependents: ' + dependents_list.length} class="w-full">
                <div class="m-0 rounded-lg bg-white p-3 sm:rounded-xl sm:p-6 dark:bg-[#1e1e1e]">
                    <h2
                        class="mb-3 border-b border-zinc-300 pb-2 text-xl font-bold text-black sm:mb-4 sm:text-2xl dark:border-zig-500 dark:text-white"
                    >
                        Dependents
                    </h2>
                    <div class="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {#if dependents_list.length === 0}
                            This package has no dependents.
                        {:else}
                            {#each dependents_list as dependent}
                                {@const dependent_iter = dependent.split('/')}
                                <!-- a package or a program can be a dependent. 
                                but a program can never be a dependency, as of
                                what I had implementeed for zigistry's architecture.
                                because, a package or a program can have
                                dependencies, but only a package be a dependency.
                                the real difference between package and a program.
                                -->
                                {@const url = `/packages/${dependent_iter[0] === 'gh' ? 'github' : 'codeberg'}/${dependent_iter[1]}/${dependent_iter[2]}`}
                                <div
                                    class="transform rounded-lg bg-gray-100 p-3 transition-all duration-300 hover:scale-102 hover:bg-gray-200 sm:p-4 dark:bg-[#2e2e2e] dark:hover:bg-slate-600"
                                >
                                    <a href={url}>{url}</a>
                                </div>
                            {/each}
                        {/if}
                    </div>
                </div>
            </TabItem>
        {/if}
        {#if data.directory_files}
            <TabItem
                title={'Project Structure: ' +
                    (project_structure.directories.length + project_structure.files.length)}
                class="w-full"
            >
                <div class="m-0 rounded-lg bg-white p-3 sm:rounded-xl sm:p-6 dark:bg-[#1e1e1e]">
                    <h2
                        class="mb-3 border-b border-zinc-300 pb-2 text-xl font-bold text-black sm:mb-4 sm:text-2xl dark:border-zig-500 dark:text-white"
                    >
                        Project Structure
                    </h2>
                    <ul class="space-y-1 font-mono text-sm text-black dark:text-gray-400">
                        {#if project_structure.directories.length > 0}
                            {#each project_structure.directories as dir}
                                <li class="flex items-center gap-2">
                                    <Folder class="text-blue-500" size={16} />
                                    <a
                                        href="{dir_url_prefix}/{dir}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="hover:underline">{dir}/</a
                                    >
                                </li>
                            {/each}
                        {/if}
                        {#if project_structure.files.length > 0}
                            {#each project_structure.files as file}
                                <li class="flex items-center gap-2">
                                    <File class="text-zig-500" size={16} />
                                    <a
                                        href="{file_url_prefix}/{file}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="hover:underline">{file}</a
                                    >
                                </li>
                            {/each}
                        {/if}
                    </ul>
                </div>
            </TabItem>
        {/if}
        <TabItem
            title={'Versions: ' + (versions_to_show.length ? versions_to_show.length : 0)}
            class="tabItemClass w-full"
        >
            <div class="m-0 rounded-lg bg-white p-3 sm:rounded-xl sm:p-6 dark:bg-[#1e1e1e]">
                <h2
                    class="mb-3 border-b border-zinc-300 pb-2 text-xl font-bold text-black sm:mb-4 sm:text-2xl dark:border-zig-500 dark:text-white"
                >
                    Versions
                </h2>
                <div class="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {#if library_r.length === 0}
                        This package has no version.
                    {:else}
                        <div
                            class="transform rounded-lg bg-gray-100 p-3 transition-all duration-300 hover:scale-102 hover:bg-gray-200 sm:p-4 dark:bg-[#2e2e2e] dark:hover:bg-slate-600"
                        >
                            <div class="space-y-1">
                                <div
                                    class="flex text-sm font-medium text-emerald-600 sm:text-base dark:text-emerald-400"
                                >
                                    <span>Click to see version: </span> &nbsp;
                                    <a
                                        href="/{route_thingy}/{provider_id === 'gh'
                                            ? 'github'
                                            : 'codeberg'}/{data.owner_name}/{data.repo_name}"
                                        target="_blank"
                                        class="break-all text-black underline hover:text-purple-500 dark:text-white dark:hover:text-purple-300"
                                        >Head Branch</a
                                    >
                                </div>
                                <div
                                    class="flex text-sm font-medium text-sky-600 sm:text-base dark:text-sky-400"
                                >
                                    <span>Is the default branch </span> &nbsp;
                                    <span class="break-all text-black dark:text-white">true</span>
                                </div>
                                <div
                                    class="flex text-sm font-medium text-purple-600 sm:text-base dark:text-purple-400"
                                >
                                    <span>Minimum Zig Version: </span> &nbsp;
                                    <span class="break-all text-black dark:text-white"
                                        >{data.minimum_zig_version
                                            ? data.minimum_zig_version
                                            : '0.0.0'}</span
                                    >
                                </div>
                            </div>
                        </div>
                        {#each versions_to_show as release_name}
                            <div
                                class="transform rounded-lg bg-gray-100 p-3 transition-all duration-300 hover:scale-102 hover:bg-gray-200 sm:p-4 dark:bg-[#2e2e2e] dark:hover:bg-slate-600"
                            >
                                <div class="space-y-1">
                                    <div
                                        class="flex text-sm font-medium text-emerald-600 sm:text-base dark:text-emerald-400"
                                    >
                                        <span>Click to see version: </span> &nbsp;
                                        <a
                                            href="/{route_thingy}/{provider_id === 'gh'
                                                ? 'github'
                                                : 'codeberg'}/{data.owner_name}/{data.repo_name}/versions/{release_name}"
                                            target="_blank"
                                            class="break-all text-black underline hover:text-purple-500 dark:text-white dark:hover:text-purple-300"
                                            >{release_name}</a
                                        >
                                    </div>
                                </div>
                            </div>
                        {/each}
                    {/if}
                </div>
            </div>
        </TabItem>
    </Tabs>
</div>
