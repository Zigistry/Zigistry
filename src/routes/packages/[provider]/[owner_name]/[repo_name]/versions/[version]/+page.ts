import type { PageLoad } from './$types';
import { getApiBaseUrl } from '$lib/api';
import { fetchJsonWithRetry } from '$lib/fetch-retry';
import { absoluteUrl } from '$lib/seo';

interface LibraryPayload {
    owner_name?: string;
    repo_name?: string;
    description?: string | null;
    default_branch_name?: string | null;
    readme_url?: string | null;
    releases?: unknown;
    published_at?: string | number | null;
    avatar_id?: string | null;
    stargazer_count?: number | string | null;
    watchers_count?: number | string | null;
    fork_count?: number | string | null;
    issues_count?: number | string | null;
    license?: string | null;
    minimum_zig_version?: string | null;
    dependents?: unknown;
    dependencies?: unknown;
    directory_files?: string | null;
    [key: string]: unknown;
}

export const load: PageLoad = async ({ fetch, url, params }) => {
    const provider_id = params.provider === 'github' ? 'gh' : 'cb';
    const provider = params.provider === 'github' ? 'GitHub' : 'Codeberg';
    const version = params.version;
    const canonical_url = absoluteUrl(
        `/packages/${encodeURIComponent(params.provider)}/${encodeURIComponent(params.owner_name)}/${encodeURIComponent(params.repo_name)}/versions/${encodeURIComponent(version)}`
    );

    const complete_correct_name =
        `${provider_id}/${params.owner_name}/${params.repo_name}`.toLowerCase();

    const endpoint = `${getApiBaseUrl(url.hostname)}/packages/?q=${encodeURIComponent(complete_correct_name)}&version=${encodeURIComponent(version)}`;
    const result = await fetchJsonWithRetry<LibraryPayload>(endpoint, {
        fetchFn: fetch,
        timeoutMs: 10_000,
        attempts: 3,
        provider: 'Zigistry API'
    });

    if (result.ok && result.data && typeof result.data === 'object' && !('error' in result.data)) {
        return {
            library: result.data,
            provider_id,
            provider,
            version,
            canonical_url,
            load_error: null
        };
    }

    return {
        library: null,
        provider_id,
        provider,
        version,
        canonical_url,
        load_error:
            result.status === 404
                ? null
                : 'Could not load this package version right now. Please try again.'
    };
};
