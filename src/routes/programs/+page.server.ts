import type { PageServerLoad } from './$types';
import { getApiBaseUrl } from '$lib/api';
import { fetchJsonWithRetry } from '$lib/fetch-retry';
import {
    formatCount,
    normalizeHomePackage,
    type HomePackage,
    type PackageDetail,
    type RawPackage
} from '$lib/home';

/**
 * Mirrors the homepage data strategy: everything the page renders is resolved
 * at build time (the app ships with `@sveltejs/adapter-static`) and emitted as
 * prerendered HTML. The fetch helpers fail soft, so a registry hiccup degrades
 * to empty sections instead of a broken build.
 */
export const prerender = true;

const SECTION_SIZE = 6;
const CATEGORY_SIZE = 3;
const DETAIL_CONCURRENCY = 6;
const DETAIL_TIMEOUT_MS = 2500;
const INDEX_TIMEOUT_MS = 8000;
const INDEX_ATTEMPTS = 3;
const DETAIL_ATTEMPTS = 2;
const SEARCH_TIMEOUT_MS = 5000;

interface ProgramIndexPayload {
    latest?: RawPackage[];
    recently_updated?: RawPackage[];
    most_used?: RawPackage[];
}

interface SearchPayload {
    items?: RawPackage[];
    total?: number;
}

interface TopicPayload {
    items?: RawPackage[];
}

export const load: PageServerLoad = async ({ fetch, url }) => {
    const apiBaseUrl = getApiBaseUrl(url.hostname) as string;

    // All independent requests start together; there is no request waterfall.
    const [index, programsTotal, packagesTotal, web, gui, games] = await Promise.all([
        fetchJson<ProgramIndexPayload>(
            fetch,
            `${apiBaseUrl}/programIndexDetails/`,
            INDEX_TIMEOUT_MS,
            INDEX_ATTEMPTS,
            'Zigistry API'
        ),
        fetchSearchTotal(fetch, apiBaseUrl, 'programs'),
        fetchSearchTotal(fetch, apiBaseUrl, 'packages'),
        fetchTopic(fetch, apiBaseUrl, 'web'),
        fetchTopic(fetch, apiBaseUrl, 'gui'),
        fetchTopic(fetch, apiBaseUrl, 'game')
    ]);

    const latest = (index?.latest ?? []).slice(0, SECTION_SIZE);
    const recentlyUpdated = (index?.recently_updated ?? []).slice(0, SECTION_SIZE);
    const mostUsed = (index?.most_used ?? []).slice(0, SECTION_SIZE);

    // Release tags only exist on the detail endpoint. These requests run at
    // build time, are deduplicated by program id, and fail softly.
    const details = await fetchProgramDetails(fetch, apiBaseUrl, [
        ...latest,
        ...recentlyUpdated,
        ...mostUsed,
        ...web,
        ...gui,
        ...games
    ]);

    const now = Date.now();
    const toCard = (item: RawPackage): HomePackage =>
        normalizeHomePackage(item, details.get(packageKey(item)), now, 'programs');

    return {
        apiBaseUrl,
        stats: {
            programs: programsTotal > 0 ? formatCount(programsTotal) : '-',
            packages: packagesTotal > 0 ? formatCount(packagesTotal) : '-'
        },
        sections: {
            recentlyReleased: latest.map(toCard),
            recentlyUpdated: recentlyUpdated.map(toCard),
            mostUsed: mostUsed.map(toCard)
        },
        categories: {
            web: web.map(toCard),
            gui: gui.map(toCard),
            games: games.map(toCard)
        }
    };
};

async function fetchJson<T>(
    fetchFn: typeof fetch,
    url: string,
    timeoutMs: number,
    attempts = 2,
    provider = 'Zigistry API'
): Promise<T | null> {
    const result = await fetchJsonWithRetry<T>(url, {
        fetchFn,
        timeoutMs,
        attempts,
        provider
    });

    if (!result.ok) return null;
    return result.data;
}

async function fetchSearchTotal(
    fetchFn: typeof fetch,
    apiBaseUrl: string,
    type: 'packages' | 'programs'
): Promise<number> {
    const payload = await fetchJson<SearchPayload>(
        fetchFn,
        `${apiBaseUrl}/search/${type}/?q=*&page=1&per_page=1&sort=stars&dir=desc`,
        SEARCH_TIMEOUT_MS,
        2,
        'Zigistry API'
    );

    return typeof payload?.total === 'number' ? payload.total : 0;
}

async function fetchTopic(
    fetchFn: typeof fetch,
    apiBaseUrl: string,
    topic: 'web' | 'gui' | 'game'
): Promise<RawPackage[]> {
    const params = new URLSearchParams({
        q: '*',
        page: '1',
        per_page: String(CATEGORY_SIZE),
        sort: 'stars',
        dir: 'desc',
        topic
    });

    const payload = await fetchJson<TopicPayload>(
        fetchFn,
        `${apiBaseUrl}/search/programs/?${params.toString()}`,
        SEARCH_TIMEOUT_MS,
        2,
        'Zigistry API'
    );

    return Array.isArray(payload?.items) ? payload.items.slice(0, CATEGORY_SIZE) : [];
}

function packageKey(item: RawPackage): string {
    if (item.id) return item.id;

    return `${item.provider ?? ''}/${item.owner_name ?? ''}/${item.repo_name ?? ''}`;
}

/**
 * Fetch release/version details for the programs that are actually rendered.
 * A small worker pool keeps the build polite to the API. A failed detail
 * request degrades to "untagged", not an error.
 */
async function fetchProgramDetails(
    fetchFn: typeof fetch,
    apiBaseUrl: string,
    items: RawPackage[]
): Promise<Map<string, PackageDetail>> {
    const unique = new Map<string, RawPackage>();

    for (const item of items) {
        const key = packageKey(item);

        if (key && !unique.has(key)) {
            unique.set(key, item);
        }
    }

    const queue = [...unique.entries()];
    const details = new Map<string, PackageDetail>();
    let cursor = 0;

    async function worker() {
        while (cursor < queue.length) {
            const [key, item] = queue[cursor++];
            const query = item.id ?? key.toLowerCase();
            const payload = await fetchJson<PackageDetail & { error?: unknown }>(
                fetchFn,
                `${apiBaseUrl}/programs/?q=${encodeURIComponent(query)}`,
                DETAIL_TIMEOUT_MS,
                DETAIL_ATTEMPTS,
                'Zigistry API'
            );

            if (payload && typeof payload === 'object' && !payload.error) {
                details.set(key, payload);
            }
        }
    }

    await Promise.all(
        Array.from({ length: Math.min(DETAIL_CONCURRENCY, queue.length) }, () => worker())
    );

    return details;
}
