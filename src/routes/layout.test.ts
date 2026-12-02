import { cleanup, render, screen, waitFor, within } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import Layout from './+layout.svelte';

const GITHUB_STARS_URL = 'https://api.github.com/repos/zigistry/zigistry';

/** The layout renders `{@render children()}`; a raw snippet stands in for a page. */
const children = createRawSnippet(() => ({ render: () => '<main>page content</main>' }));

function githubStarsButton(): HTMLElement {
    return screen.getByRole('link', { name: 'Star Zigistry on GitHub' });
}

function jsonResponse(body: unknown, init: { ok?: boolean; status?: number } = {}): Response {
    const { ok = true, status = 200 } = init;

    return { ok, status, json: async () => body } as unknown as Response;
}

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((res) => {
        resolve = res;
    });

    return { promise, resolve };
}

function pendingResponse(): Promise<Response> {
    return new Promise<Response>(() => undefined);
}

/** Minimal Web Storage: Node's bare `localStorage` stub shadows jsdom's here. */
function createStorage(): Storage {
    const data = new Map<string, string>();

    return {
        get length() {
            return data.size;
        },
        clear: () => data.clear(),
        getItem: (key) => data.get(key) ?? null,
        key: (index) => [...data.keys()][index] ?? null,
        removeItem: (key) => void data.delete(key),
        setItem: (key, value) => void data.set(key, String(value))
    };
}

beforeEach(() => {
    // The layout reads `localStorage` and `window.matchMedia` on mount; make
    // both deterministic under jsdom (Node's bare `localStorage` stub wins here).
    vi.stubGlobal('localStorage', createStorage());

    const matchMedia = vi.fn(() => ({
        matches: false,
        media: '',
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false
    }));
    vi.stubGlobal('matchMedia', matchMedia);
    Object.defineProperty(window, 'matchMedia', {
        value: matchMedia,
        configurable: true,
        writable: true
    });
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

describe('header GitHub stars button', () => {
    it('fetches the star count on mount and keeps the spinner while the request is in flight', async () => {
        const request = deferred<Response>();
        const fetchMock = vi.fn(() => request.promise);
        vi.stubGlobal('fetch', fetchMock);

        render(Layout, { children });

        await waitFor(() => expect(fetchMock).toHaveBeenCalled());
        expect(fetchMock).toHaveBeenCalledWith(
            GITHUB_STARS_URL,
            expect.objectContaining({ signal: expect.any(AbortSignal) })
        );

        const button = githubStarsButton();
        expect(within(button).getByRole('status')).toBeTruthy();
        expect(within(button).getByText('Loading GitHub stars…')).toBeTruthy();
        expect(within(button).queryByText('—')).toBeNull();

        request.resolve(jsonResponse({ stargazers_count: 12_345 }));

        await waitFor(() => expect(within(button).getByText('12,345')).toBeTruthy());
        expect(within(button).queryByRole('status')).toBeNull();
        expect(within(button).queryByText('—')).toBeNull();
    });

    it('shows the spinner from the very first render, before any response arrives', () => {
        vi.stubGlobal('fetch', vi.fn(pendingResponse));

        render(Layout, { children });

        const button = githubStarsButton();
        expect(within(button).getByRole('status')).toBeTruthy();
        expect(within(button).getByText('Loading GitHub stars…')).toBeTruthy();
        expect(within(button).queryByText('—')).toBeNull();
    });

    it('keeps the button link behaviour and accessibility attributes', () => {
        vi.stubGlobal('fetch', vi.fn(pendingResponse));

        render(Layout, { children });

        const button = githubStarsButton();
        expect(button.getAttribute('href')).toBe('https://github.com/zigistry/zigistry');
        expect(button.getAttribute('target')).toBe('_blank');
        expect(button.getAttribute('rel')).toBe('noopener noreferrer');
        expect(button.getAttribute('aria-label')).toBe('Star Zigistry on GitHub');
        expect(within(button).getByRole('status')).toBeTruthy();
    });

    const failureModes: Array<[string, () => Promise<Response>]> = [
        ['a failed request', () => Promise.reject(new Error('network down'))],
        ['a non-OK response', () => Promise.resolve(jsonResponse({}, { ok: false, status: 403 }))],
        ['a response without a star count', () => Promise.resolve(jsonResponse({}))],
        [
            'a response with a non-numeric star count',
            () => Promise.resolve(jsonResponse({ stargazers_count: '41' }))
        ],
        [
            'a response with a non-finite star count',
            () => Promise.resolve(jsonResponse({ stargazers_count: Number.NaN }))
        ]
    ];

    it.each(failureModes)(
        'keeps the spinner after %s instead of falling back to an em dash',
        async (_description, makeResponse) => {
            vi.stubGlobal('fetch', vi.fn(makeResponse));

            render(Layout, { children });

            // Wait until the request has actually settled into the error state.
            await waitFor(() => {
                expect(githubStarsButton().querySelector('[data-status="error"]')).not.toBeNull();
            });

            const button = githubStarsButton();
            expect(within(button).getByRole('status')).toBeTruthy();
            expect(within(button).getByText('Loading GitHub stars…')).toBeTruthy();
            expect(within(button).queryByText('—')).toBeNull();
            expect(within(button).queryByRole('alert')).toBeNull();
            expect(within(button).queryByText(/^\d/)).toBeNull();
        }
    );

    it('renders the formatted star count only after a valid response arrives', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(() => Promise.resolve(jsonResponse({ stargazers_count: 12_345 })))
        );

        render(Layout, { children });

        const button = githubStarsButton();
        expect(within(button).getByRole('status')).toBeTruthy();

        await waitFor(() => expect(within(button).getByText('12,345')).toBeTruthy());

        expect(within(button).queryByRole('status')).toBeNull();
        expect(within(button).queryByText('—')).toBeNull();
    });

    it('never swaps the spinner for a placeholder after a delay', async () => {
        vi.useFakeTimers({
            toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval']
        });

        const request = deferred<Response>();
        const fetchMock = vi.fn(() => request.promise);
        vi.stubGlobal('fetch', fetchMock);

        render(Layout, { children });

        // Far beyond any 1-second timeout: the spinner must still be there.
        await vi.advanceTimersByTimeAsync(10_000);

        expect(fetchMock).toHaveBeenCalled();
        const button = githubStarsButton();
        expect(within(button).getByRole('status')).toBeTruthy();
        expect(within(button).queryByText('—')).toBeNull();
    });
});
