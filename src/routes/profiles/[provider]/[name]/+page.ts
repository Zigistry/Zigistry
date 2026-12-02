import type { PageLoad } from './$types';
import { getApiBaseUrl, get_the_actual_avatar_url } from '$lib/api';
import { fetchJsonWithRetry } from '$lib/fetch-retry';
import { toTimestamp } from '$lib/home';

const PROFILE_PLACEHOLDER = '/profile-placeholder.png';
const PROFILE_TIMEOUT_MS = 10_000;
const PROFILE_ATTEMPTS = 3;

interface OwnerRecord {
    id?: string | null;
    owner_name?: string | null;
    repo_name?: string | null;
    description?: string | null;
    provider?: string | null;
    avatar_url?: string | null;
    stargazer_count?: number | string | null;
    watchers_count?: number | string | null;
    fork_count?: number | string | null;
    issues_count?: number | string | null;
    dependents_count?: number | string | null;
    license?: string | null;
    minimum_zig_version?: string | null;
    primary_language?: string | null;
    pushed_at?: string | number | null;
    [key: string]: unknown;
}

interface OwnerPayload {
    id?: string | null;
    bio?: string | null;
    avatar_id?: string | null;
    packages?: unknown;
    programs?: unknown;
}

type CountKey =
    'stargazer_count' | 'watchers_count' | 'fork_count' | 'issues_count' | 'dependents_count';

function records_from(value: unknown): OwnerRecord[] {
    return Array.isArray(value) ? (value as OwnerRecord[]) : [];
}

function number_from(value: unknown): number {
    const number = Number(value);

    return Number.isFinite(number) ? number : 0;
}

function sum_records(records: OwnerRecord[], key: CountKey): number {
    return records.reduce((total, record) => total + number_from(record[key]), 0);
}

function sort_records(records: OwnerRecord[]): OwnerRecord[] {
    return [...records].sort((a, b) => {
        const by_stars = number_from(b.stargazer_count) - number_from(a.stargazer_count);

        if (by_stars !== 0) return by_stars;

        return String(a.repo_name ?? '').localeCompare(String(b.repo_name ?? ''));
    });
}

function display_name_from(payload: OwnerPayload | null, fallback: string): string {
    const id = typeof payload?.id === 'string' ? payload.id : '';
    const name = id.split('/').filter(Boolean).pop();

    return name || fallback;
}

export const load: PageLoad = async ({ fetch, url, params }) => {
    const provider_id = params.provider === 'github' ? 'gh' : 'cb';
    const provider_slug = provider_id === 'gh' ? 'github' : 'codeberg';
    const provider_name = provider_id === 'gh' ? 'GitHub' : 'Codeberg';
    const handle = params.name;
    const owner_provider_link =
        (provider_id === 'gh' ? 'https://github.com/' : 'https://codeberg.org/') + handle;

    let owner_data: OwnerPayload | null = null;
    let load_error: string | null = null;

    const profileUrl = `${getApiBaseUrl(url.hostname)}/users/?q=${provider_id}/${encodeURIComponent(handle)}`;
    const result = await fetchJsonWithRetry<OwnerPayload>(profileUrl, {
        fetchFn: fetch,
        timeoutMs: PROFILE_TIMEOUT_MS,
        attempts: PROFILE_ATTEMPTS,
        provider: 'Zigistry API'
    });

    if (result.ok && result.data && typeof result.data === 'object') {
        owner_data = result.data;
    } else {
        load_error =
            'The registry could not load this profile right now. The developer may not be indexed yet, or the API may be temporarily unavailable.';
    }

    const packages_from_owner = sort_records(records_from(owner_data?.packages));
    const programs_from_owner = sort_records(records_from(owner_data?.programs));
    const all_records = [...packages_from_owner, ...programs_from_owner];

    const avatar_id = typeof owner_data?.avatar_id === 'string' ? owner_data.avatar_id.trim() : '';
    const raw_avatar_url = avatar_id ? get_the_actual_avatar_url(provider_id, avatar_id) : '';
    const avatar_url = raw_avatar_url
        ? provider_id === 'gh' && !raw_avatar_url.includes('?')
            ? `${raw_avatar_url}?size=250`
            : raw_avatar_url
        : PROFILE_PLACEHOLDER;

    const last_activity = all_records.reduce(
        (latest, record) => Math.max(latest, toTimestamp(record.pushed_at) ?? 0),
        0
    );

    return {
        owner_handle: handle,
        owner_name: display_name_from(owner_data, handle),
        owner_details: typeof owner_data?.bio === 'string' ? owner_data.bio.trim() : '',
        packages_from_owner,
        programs_from_owner,
        provider_id,
        provider_slug,
        provider_name,
        avatar_url,
        owner_provider_link,
        load_error,
        last_activity: last_activity > 0 ? last_activity : null,
        stats: {
            projects: all_records.length,
            packages: packages_from_owner.length,
            programs: programs_from_owner.length,
            stars: sum_records(all_records, 'stargazer_count'),
            forks: sum_records(all_records, 'fork_count'),
            watchers: sum_records(all_records, 'watchers_count'),
            issues: sum_records(all_records, 'issues_count'),
            dependents: sum_records(all_records, 'dependents_count')
        }
    };
};
