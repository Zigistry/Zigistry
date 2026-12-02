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
 * The app currently ships with `@sveltejs/adapter-static`, so this load runs
 * once at build time and the result is emitted as prerendered HTML. Keeping the
 * fetch logic in a server load gives us a clean path to true runtime SSR later
 * (for example with adapter-cloudflare) without touching the UI components.
 */
export const prerender = true;

const SECTION_SIZE = 6;
const CATEGORY_SIZE = 3;
const DETAIL_CONCURRENCY = 6;
const DETAIL_TIMEOUT_MS = 2500;
const INDEX_TIMEOUT_MS = 8000;
const INDEX_ATTEMPTS = 3;
const DETAIL_ATTEMPTS = 2;
const TOTAL_TIMEOUT_MS = 5000;

interface PackageIndexPayload {
    latest?: RawPackage[];
    recently_updated?: RawPackage[];
    most_used?: RawPackage[];
    games?: RawPackage[];
    gui?: RawPackage[];
    web?: RawPackage[];
}

interface SearchTotalPayload {
    total?: number;
}

export const load: PageServerLoad = async ({ fetch, url }) => {
    const apiBaseUrl = getApiBaseUrl(url.hostname) as string;

    // All independent requests start together; there is no request waterfall.
    const [index, packagesTotal, programsTotal] = await Promise.all([
        fetchJson<PackageIndexPayload>(
            fetch,
            `${apiBaseUrl}/packageIndexDetails/`,
            INDEX_TIMEOUT_MS,
            INDEX_ATTEMPTS,
            'Zigistry API'
        ),
        fetchSearchTotal(fetch, apiBaseUrl, 'packages'),
        fetchSearchTotal(fetch, apiBaseUrl, 'programs')
    ]);

    const latest = (index?.latest ?? []).slice(0, SECTION_SIZE);
    const recentlyUpdated = (index?.recently_updated ?? []).slice(0, SECTION_SIZE);
    const mostUsed = (index?.most_used ?? []).slice(0, SECTION_SIZE);
    const games = (index?.games ?? []).slice(0, CATEGORY_SIZE);
    const web = (index?.web ?? []).slice(0, CATEGORY_SIZE);
    const gui = (index?.gui ?? []).slice(0, CATEGORY_SIZE);

    // Version + release dates only exist on the detail endpoint. These requests
    // happen at build time, are deduplicated by package id, and fail softly.
    const details = await fetchPackageDetails(fetch, apiBaseUrl, [
        ...latest,
        ...recentlyUpdated,
        ...mostUsed,
        ...games,
        ...web,
        ...gui
    ]);

    const now = Date.now();
    const toCard = (item: RawPackage): HomePackage =>
        normalizeHomePackage(item, details.get(packageKey(item)), now);

    return {
        apiBaseUrl,
        stats: {
            packages: packagesTotal > 0 ? formatCount(packagesTotal) : '—',
            programs: programsTotal > 0 ? formatCount(programsTotal) : '—'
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
    const payload = await fetchJson<SearchTotalPayload>(
        fetchFn,
        `${apiBaseUrl}/search/${type}/?q=*&page=1&per_page=1&sort=stars&dir=desc`,
        TOTAL_TIMEOUT_MS,
        2,
        'Zigistry API'
    );

    return typeof payload?.total === 'number' ? payload.total : 0;
}

function packageKey(item: RawPackage): string {
    if (item.id) return item.id;

    return `${item.provider ?? ''}/${item.owner_name ?? ''}/${item.repo_name ?? ''}`;
}

/**
 * Fetch release/version details for the packages that are actually rendered.
 * A tiny worker pool keeps the build polite to the API and avoids firing every
 * request at once. A failed detail request degrades to "untagged", not an error.
 */
async function fetchPackageDetails(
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
            const payload = await fetchJson<PackageDetail>(
                fetchFn,
                `${apiBaseUrl}/packages/?q=${encodeURIComponent(item.id ?? key)}`,
                DETAIL_TIMEOUT_MS,
                DETAIL_ATTEMPTS,
                'Zigistry API'
            );

            if (payload && typeof payload === 'object') {
                details.set(key, payload);
            }
        }
    }

    await Promise.all(
        Array.from({ length: Math.min(DETAIL_CONCURRENCY, queue.length) }, () => worker())
    );

    return details;
}
