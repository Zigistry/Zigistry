<script lang="ts">
    import type { PageData } from './$types';
    import { invalidateAll } from '$app/navigation';
    import PackageProgramPage from '@/components/package/PackageProgramPage.svelte';
    import { buildProjectSeo } from '$lib/seo';

    let { data }: { data: PageData } = $props();

    const seo = $derived(
        data.library
            ? buildProjectSeo({
                  kind: 'program',
                  owner: data.library.owner_name,
                  repo: data.library.repo_name,
                  provider: data.provider,
                  description: data.library.description,
                  version: data.version
              })
            : {
                  title: 'Zig Program Version Not Found | Zigistry',
                  description:
                      'The Zig program version you are looking for could not be found on Zigistry. Browse the program registry to find releases and documentation.'
              }
    );

    let retrying = $state(false);
    async function retryLoad() {
        retrying = true;
        try { await invalidateAll(); } finally { retrying = false; }
    }
</script>

<svelte:head>
    <title>{seo.title}</title>
    <meta name="description" content={seo.description} />
    <link rel="canonical" href={data.canonical_url} />
    <meta property="og:title" content={seo.title} />
    <meta property="og:description" content={seo.description} />
    <meta property="og:url" content={data.canonical_url} />
    <meta name="twitter:title" content={seo.title} />
    <meta name="twitter:description" content={seo.description} />
</svelte:head>

{#if data.library}
    <PackageProgramPage
        route_thingy="programs"
        show_dependents={false}
        provider_id={data.provider_id}
        default_branch_name={data.library.default_branch_name}
        readme_url={data.library.readme_url}
        version_name={data.version + ' version'}
        releases={data.library.releases}
        publish_date={data.library.published_at}
        owner_name={data.library.owner_name}
        repo_name={data.library.repo_name}
        avatar_id={data.library.avatar_id}
        stars_count={data.library.stargazer_count}
        description={data.library.description}
        watchers_count={data.library.watchers_count}
        forks_count={data.library.forks_count}
        issues_count={data.library.issues_count}
        license={data.library.license}
        minimum_zig_version={data.library.minimum_zig_version}
        published_date={data.library.published_at}
        dependents={[]}
        dependencies={data.library.dependencies}
        directory_files={data.library.directory_files}
    />
{:else if data.load_error}
    <div class="flex min-h-[50vh] items-center justify-center px-4">
        <div role="alert" class="max-w-md text-center">
            <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Could not load program version</p>
            <p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{data.load_error}</p>
            <button type="button" disabled={retrying} onclick={retryLoad} class="mt-4 inline-flex cursor-pointer items-center rounded-lg bg-zig-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zig-500 disabled:opacity-60">{retrying ? 'Retrying…' : 'Try again'}</button>
        </div>
    </div>
{:else}
    <div class="flex h-screen items-center justify-center">
        <div class="text-2xl font-bold text-black dark:text-white">Program version not found.</div>
    </div>
{/if}
