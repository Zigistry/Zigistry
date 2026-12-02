/**
 * Shared, dependency-free helpers for the homepage.
 *
 * `+page.server.ts` uses these at build/prerender time to turn the registry
 * API payload into small, presentation-ready objects. `HeroSearch` also uses
 * the pure helpers below in the browser, so this module must not import axios
 * or any other server-only dependency.
 */

const DEFAULT_BRANCH_SENTINEL = '__ZIGISTRY__DEFAULT__BRANCH__';
const AVATAR_PLACEHOLDER = '/profile-placeholder.png';

const numberFormatter = new Intl.NumberFormat('en-US');
const compactNumberFormatter = new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1
});
const relativeDateFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const absoluteDateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export interface RawPackage {
    id?: string | null;
    owner?: string | null;
    owner_name?: string | null;
    repo_name?: string | null;
    description?: string | null;
    provider?: string | null;
    avatar_url?: string | null;
    stargazer_count?: number | null;
    watchers_count?: number | null;
    fork_count?: number | null;
    issues_count?: number | null;
    dependents_count?: number | null;
    license?: string | null;
    minimum_zig_version?: string | null;
    primary_language?: string | null;
    default_branch_name?: string | null;
    pushed_at?: string | number | null;
    created_at?: string | number | null;
}

export interface PackageDetail {
    latest_version?: string | null;
    version?: string | null;
    published_at?: string | number | null;
    pushed_at?: string | number | null;
    dependents?: unknown;
}

export interface HomePackage {
    id: string;
    name: string;
    owner: string;
    description: string;
    href: string;
    avatarUrl: string;
    stars: number;
    starsLabel: string;
    dependents: number;
    dependentsLabel: string;
    version: string | null;
    versionLabel: string;
    updatedAt: string | null;
    updatedLabel: string;
    updatedTitle: string;
}

export interface SearchSuggestion {
    id: string;
    name: string;
    owner: string;
    description: string;
    href: string;
    starsLabel: string;
}

export interface SearchHrefOptions {
    sort?: string;
    type?: 'packages' | 'programs' | 'all';
    topic?: string;
}

export type RecordKind = 'packages' | 'programs';

export function normalizeProvider(provider: string | null | undefined): 'github' | 'codeberg' {
    return provider === 'cb' || provider === 'codeberg' ? 'codeberg' : 'github';
}

export function ownerFrom(ownerName: string | null | undefined): string {
    const raw = (ownerName ?? '').trim();

    if (!raw) return '';

    const parts = raw.split('/').filter(Boolean);

    return parts.length > 0 ? parts[parts.length - 1] : raw;
}

export function recordHref(
    kind: RecordKind,
    provider: string | null | undefined,
    ownerName: string | null | undefined,
    repoName: string | null | undefined
): string {
    const normalizedProvider = normalizeProvider(provider);
    const owner = ownerFrom(ownerName);
    const repo = (repoName ?? '').trim();

    return `/${kind}/${normalizedProvider}/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

export function packageHref(
    provider: string | null | undefined,
    ownerName: string | null | undefined,
    repoName: string | null | undefined
): string {
    return recordHref('packages', provider, ownerName, repoName);
}

export function searchHref(query: string, options: SearchHrefOptions = {}): string {
    const params = new URLSearchParams();
    params.set('search', query.trim());
    params.set('sort', options.sort ?? 'intelligent');
    params.set('type', options.type ?? 'packages');

    if (options.topic) {
        params.set('topic', options.topic);
    }

    return `/search#${params.toString()}`;
}

export function formatCount(value: number | null | undefined): string {
    const number = Number(value) || 0;

    return number >= 10000 ? compactNumberFormatter.format(number) : numberFormatter.format(number);
}

export function toTimestamp(value: string | number | null | undefined): number | null {
    if (value === null || value === undefined || value === '') return null;

    if (typeof value === 'number') {
        if (!Number.isFinite(value) || value <= 0) return null;

        return value < 10000000000 ? value * 1000 : value;
    }

    const numeric = Number(value);

    if (Number.isFinite(numeric) && numeric > 0) {
        return numeric < 10000000000 ? numeric * 1000 : numeric;
    }

    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
}

export function formatRelativeDate(
    value: string | number | null | undefined,
    now: number = Date.now()
): string {
    const timestamp = toTimestamp(value);

    if (timestamp === null) return 'Recently';

    const deltaSeconds = Math.round((timestamp - now) / 1000);
    const ranges: Array<[Intl.RelativeTimeFormatUnit, number]> = [
        ['year', 60 * 60 * 24 * 365],
        ['month', 60 * 60 * 24 * 30],
        ['week', 60 * 60 * 24 * 7],
        ['day', 60 * 60 * 24],
        ['hour', 60 * 60],
        ['minute', 60]
    ];

    for (const [unit, seconds] of ranges) {
        if (Math.abs(deltaSeconds) >= seconds) {
            return relativeDateFormatter.format(Math.round(deltaSeconds / seconds), unit);
        }
    }

    return 'just now';
}

export function normalizeVersion(value: string | null | undefined): string | null {
    const version = (value ?? '').trim();

    if (!version || version === DEFAULT_BRANCH_SENTINEL) return null;

    return version;
}

export function avatarUrl(
    provider: string | null | undefined,
    avatar: string | null | undefined
): string {
    if (!avatar) return AVATAR_PLACEHOLDER;
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) return avatar;

    return normalizeProvider(provider) === 'codeberg'
        ? `https://codeberg.org/avatars/${avatar}`
        : `https://avatars.githubusercontent.com/${avatar}?size=96`;
}

function packageKey(item: RawPackage): string {
    if (item.id) return item.id;

    return `${item.provider ?? ''}/${item.owner_name ?? ''}/${item.repo_name ?? ''}`;
}

export function normalizeHomePackage(
    item: RawPackage,
    detail?: PackageDetail | null,
    now: number = Date.now(),
    kind: RecordKind = 'packages'
): HomePackage {
    const provider = normalizeProvider(item.provider);
    const owner = ownerFrom(item.owner_name ?? item.owner);
    const name = (item.repo_name ?? '').trim();
    const updatedValue = detail?.published_at ?? item.pushed_at ?? item.created_at;
    const updatedTimestamp = toTimestamp(updatedValue);
    const version = normalizeVersion(detail?.latest_version);
    const stars = Math.max(0, Number(item.stargazer_count) || 0);
    const dependents = Math.max(0, Number(item.dependents_count) || 0);

    return {
        id: packageKey(item),
        name: name || 'Unnamed package',
        owner,
        description: (item.description ?? '').trim() || 'No description provided.',
        href: recordHref(kind, provider, owner, name),
        avatarUrl: avatarUrl(item.provider, item.avatar_url),
        stars,
        starsLabel: formatCount(stars),
        dependents,
        dependentsLabel: formatCount(dependents),
        version,
        versionLabel: version ?? 'untagged',
        updatedAt: updatedTimestamp === null ? null : new Date(updatedTimestamp).toISOString(),
        updatedLabel: formatRelativeDate(updatedValue, now),
        updatedTitle:
            updatedTimestamp === null
                ? 'No update information available'
                : absoluteDateFormatter.format(new Date(updatedTimestamp))
    };
}

export function normalizeSuggestion(
    item: RawPackage,
    kind: RecordKind = 'packages'
): SearchSuggestion {
    const owner = ownerFrom(item.owner_name ?? item.owner);

    return {
        id: packageKey(item),
        name: (item.repo_name ?? '').trim() || 'Unnamed package',
        owner,
        description: (item.description ?? '').trim(),
        href: recordHref(kind, item.provider, owner, item.repo_name),
        starsLabel: formatCount(Number(item.stargazer_count) || 0)
    };
}

/**
 * Runtime-only, debounced search suggestions. The homepage itself is
 * prerendered, so this is the one intentional client-side API call.
 */
export async function fetchSearchSuggestions(
    baseUrl: string,
    query: string,
    signal?: AbortSignal,
    limit = 6,
    kind: RecordKind = 'packages'
): Promise<SearchSuggestion[]> {
    const trimmed = query.trim();

    if (trimmed.length < 2) return [];

    const endpoint = new URL(`search/${kind}/`, baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
    endpoint.searchParams.set('q', trimmed);
    endpoint.searchParams.set('page', '1');
    endpoint.searchParams.set('per_page', String(limit));
    endpoint.searchParams.set('sort', 'intelligent');
    endpoint.searchParams.set('dir', 'desc');

    const { fetchJsonWithRetry } = await import('./fetch-retry');
    const result = await fetchJsonWithRetry<{ items?: RawPackage[] }>(endpoint.toString(), {
        timeoutMs: 5000,
        attempts: 2,
        provider: 'Zigistry API',
        init: { signal }
    });

    if (signal?.aborted) return [];
    if (!result.ok) return [];

    const items = Array.isArray(result.data?.items) ? result.data.items : [];
    return items.slice(0, limit).map((item) => normalizeSuggestion(item, kind));
}
