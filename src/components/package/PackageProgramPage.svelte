<script>
    import { onMount } from 'svelte';
    import TimeAgo from 'javascript-time-ago';
    import en from 'javascript-time-ago/locale/en';

    import { get_the_actual_avatar_url, parseDate } from '$lib/api';
    import { toCount } from '$lib/numbers';
    import { prepareReadmeHtml } from '$lib/readme-html.js';
    import { copyReadmeCodeFromEvent } from '$lib/readme-code.js';
    import { fetchWithRetry } from '$lib/fetch-retry';
    import { getReadmeFormat, renderReadme } from '$lib/readme-render.js';

    import PackageHeader from '@/components/package/PackageHeader.svelte';
    import PackageInstall from '@/components/package/PackageInstall.svelte';
    import PackageSidebar from '@/components/package/PackageSidebar.svelte';
    import PackageTabs from '@/components/package/PackageTabs.svelte';
    import ReadmePanel from '@/components/package/ReadmePanel.svelte';
    import DependenciesPanel from '@/components/package/DependenciesPanel.svelte';
    import DependentsPanel from '@/components/package/DependentsPanel.svelte';
    import CodeStructurePanel from '@/components/package/CodeStructurePanel.svelte';
    import VersionsPanel from '@/components/package/VersionsPanel.svelte';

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
    let selected_release = $derived(default_selected_release);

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

    const stars = $derived(toCount(data.stars_count));
    const watchers = $derived(toCount(data.watchers_count));
    const forks = $derived(toCount(data.forks_count));
    const issues = $derived(toCount(data.issues_count));

    let readme_text_html_content = $state('');
    /** @type {'loading' | 'success' | 'error'} */
    let readme_status = $state('loading');
    /** @type {string | null} */
    let readme_error = $state(null);

    /** @type {'readme' | 'dependencies' | 'dependents' | 'structure' | 'versions'} */
    let active_tab = $state('readme');

    async function get_readme_contents() {
        readme_status = 'loading';
        readme_error = null;

        if (!data.readme_url) {
            readme_text_html_content = 'No readme available.';
            readme_status = 'success';
            return;
        }

        const hadContent = readme_text_html_content.length > 0 && readme_status === 'success';

        try {
            const response = await fetchWithRetry(data.readme_url, {
                timeoutMs: 10_000,
                attempts: 3,
                provider: provider_id === 'gh' ? 'GitHub' : 'Codeberg'
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const text = await response.text();
            const format = getReadmeFormat(data.readme_url);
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
            console.warn('[readme] provider=' + (provider_id === 'gh' ? 'GitHub' : 'Codeberg') + ' endpoint=' + data.readme_url + ' reason=' + (error instanceof Error ? error.message : String(error)));
            if (!hadContent) {
                readme_text_html_content = '';
            }
            readme_error = 'Could not load the readme. Please try again.';
            readme_status = 'error';
        }
    }

    onMount(() => {
        get_readme_contents();

        // README HTML is injected after mount, so delegate copy clicks at the
        // document level instead of binding handlers to dynamic markup.
        document.addEventListener('click', copyReadmeCodeFromEvent);
        return () => document.removeEventListener('click', copyReadmeCodeFromEvent);
    });
</script>

<PackageHeader
    routeThingy={route_thingy}
    isPackage={is_package}
    repoName={data.repo_name}
    ownerName={clean_owner_name}
    avatarSrc={avatar_src}
    versionLabel={current_version_label}
    description={data.description}
    providerId={provider_id}
    providerLabel={provider_label}
    license={data.license}
    minimumZigVersion={data.minimum_zig_version}
    formattedPublishDate={formatted_publish_date}
    absolutePublishDate={absolute_publish_date}
    profileHref={profile_href}
    repositoryWebUrl={repository_web_url}
    documentationUrl={documentation_url}
/>

<PackageInstall
    isPackage={is_package}
    versions={versions_to_show}
    repositoryGitUrl={repository_git_url}
    bind:selectedRelease={selected_release}
    versionLabel={current_version_label}
    license={data.license}
    minimumZigVersion={data.minimum_zig_version}
    formattedPublishDate={formatted_publish_date}
    absolutePublishDate={absolute_publish_date}
    latestUnstableOption={LATEST_UNSTABLE_OPTION}
/>

<div class="site-container py-8">
    <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <main class="min-w-0">
            <PackageTabs
                bind:activeTab={active_tab}
                dependencyCount={dependencies_list.length}
                dependentCount={dependents_list.length}
                showDependents={Boolean(data.show_dependents)}
                projectCount={project_entry_count}
                showStructure={Boolean(data.directory_files)}
                versionCount={versions_to_show.length}
            />

            {#if active_tab === 'readme'}
                <ReadmePanel
                    status={readme_status}
                    error={readme_error}
                    html={readme_text_html_content}
                    onRetry={get_readme_contents}
                />
            {:else if active_tab === 'dependencies'}
                <DependenciesPanel dependencies={dependencies_list} />
            {:else if active_tab === 'dependents'}
                <DependentsPanel dependents={dependents_list} />
            {:else if active_tab === 'structure'}
                <CodeStructurePanel
                    directories={project_structure.directories}
                    files={project_structure.files}
                    dirUrlPrefix={dir_url_prefix}
                    fileUrlPrefix={file_url_prefix}
                />
            {:else if active_tab === 'versions'}
                <VersionsPanel
                    allVersions={library_r}
                    versions={versions_to_show}
                    routeThingy={route_thingy}
                    providerId={provider_id}
                    ownerName={data.owner_name}
                    repoName={data.repo_name}
                    defaultBranchName={data.default_branch_name}
                />
            {/if}
        </main>

        <PackageSidebar
            bind:activeTab={active_tab}
            {stars}
            {watchers}
            {forks}
            {issues}
            versionLabel={current_version_label}
            license={data.license}
            minimumZigVersion={data.minimum_zig_version}
            formattedPublishDate={formatted_publish_date}
            absolutePublishDate={absolute_publish_date}
            providerLabel={provider_label}
            dependencyCount={dependencies_list.length}
            dependentCount={dependents_list.length}
            showDependents={Boolean(data.show_dependents)}
            projectEntryCount={project_entry_count}
            showStructure={Boolean(data.directory_files)}
            versionCount={versions_to_show.length}
            repositoryWebUrl={repository_web_url}
            documentationUrl={documentation_url}
            isPackage={is_package}
        />
    </div>
</div>
