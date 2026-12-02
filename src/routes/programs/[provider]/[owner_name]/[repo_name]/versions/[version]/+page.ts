import type { PageLoad } from './$types';
import { getApiBaseUrl } from '$lib/api';
import { absoluteUrl } from '$lib/seo';

export const load: PageLoad = async ({ fetch, url, params }) => {
    const provider_id = params.provider === 'github' ? 'gh' : 'cb';
    const provider = params.provider === 'github' ? 'GitHub' : 'Codeberg';
    const version = params.version;
    const canonical_url = absoluteUrl(
        `/programs/${encodeURIComponent(params.provider)}/${encodeURIComponent(params.owner_name)}/${encodeURIComponent(params.repo_name)}/versions/${encodeURIComponent(version)}`
    );

    const complete_correct_name =
        `${provider_id}/${params.owner_name}/${params.repo_name}`.toLowerCase();

    try {
        const res = await fetch(
            `${getApiBaseUrl(url.hostname)}/programs/?q=${complete_correct_name}&version=${version}`
        );
        const library = await res.json();

        return {
            library,
            provider_id,
            provider,
            version,
            canonical_url
        };
    } catch (error) {
        return {
            library: null,
            provider_id,
            provider,
            version,
            canonical_url
        };
    }
};
