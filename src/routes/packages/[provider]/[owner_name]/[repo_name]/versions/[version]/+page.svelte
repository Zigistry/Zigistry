<script lang="ts">
    import type { PageData } from './$types';
    import PackageProgramPage from '@/components/package/PackageProgramPage.svelte';
    import { buildProjectSeo } from '$lib/seo';

    let { data: data_from_api }: { data: PageData } = $props();

    const seo = $derived(
        data_from_api.library
            ? buildProjectSeo({
                  kind: 'package',
                  owner: data_from_api.library.owner_name,
                  repo: data_from_api.library.repo_name,
                  provider: data_from_api.provider,
                  description: data_from_api.library.description,
                  version: data_from_api.version
              })
            : {
                  title: 'Zig Package Version Not Found | Zigistry',
                  description:
                      'The Zig package version you are looking for could not be found on Zigistry. Browse the package registry to find releases and documentation.'
              }
    );
</script>

<svelte:head>
    <title>{seo.title}</title>
    <meta name="description" content={seo.description} />
    <link rel="canonical" href={data_from_api.canonical_url} />
    <meta property="og:title" content={seo.title} />
    <meta property="og:description" content={seo.description} />
    <meta property="og:url" content={data_from_api.canonical_url} />
    <meta name="twitter:title" content={seo.title} />
    <meta name="twitter:description" content={seo.description} />
</svelte:head>

{#if data_from_api.library}
    <PackageProgramPage
        route_thingy="packages"
        show_dependents={true}
        provider_id={data_from_api.provider_id}
        current_version_tag={data_from_api.version}
        default_branch_name={data_from_api.library.default_branch_name}
        readme_url={data_from_api.library.readme_url}
        version_name={data_from_api.version + ' version'}
        releases={data_from_api.library.releases}
        publish_date={data_from_api.library.published_at}
        owner_name={data_from_api.library.owner_name}
        repo_name={data_from_api.library.repo_name}
        avatar_id={data_from_api.library.avatar_id}
        stars_count={data_from_api.library.stargazer_count}
        description={data_from_api.library.description}
        watchers_count={data_from_api.library.watchers_count}
        forks_count={data_from_api.library.forks_count}
        issues_count={data_from_api.library.issues_count}
        license={data_from_api.library.license}
        minimum_zig_version={data_from_api.library.minimum_zig_version}
        published_date={data_from_api.library.published_at}
        dependents={data_from_api.library.dependents}
        dependencies={data_from_api.library.dependencies}
        directory_files={data_from_api.library.directory_files}
    />
{:else}
    <div class="flex h-screen items-center justify-center">
        <div class="text-2xl font-bold text-black dark:text-white">Package version not found.</div>
    </div>
{/if}
