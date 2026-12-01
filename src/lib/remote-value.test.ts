import { describe, expect, it } from 'vitest';
import { createRemoteValue } from './remote-value.svelte';

function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (reason?: unknown) => void;

    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return { promise, resolve, reject };
}

describe('createRemoteValue', () => {
    it('starts in a loading state without a fake value', () => {
        const remote = createRemoteValue(() => Promise.resolve(42));

        expect(remote.status).toBe('loading');
        expect(remote.isLoading).toBe(true);
        expect(remote.value).toBeNull();
        expect(remote.error).toBeNull();
    });

    it('stays loading until the request settles', async () => {
        const request = deferred<number>();
        const remote = createRemoteValue(() => request.promise);

        const loading = remote.load();

        expect(remote.status).toBe('loading');

        request.resolve(7);
        await loading;

        expect(remote.status).toBe('success');
        expect(remote.value).toBe(7);
    });

    it('exposes a legitimate zero as the value', async () => {
        const remote = createRemoteValue(() => Promise.resolve(0));

        await remote.load();

        expect(remote.status).toBe('success');
        expect(remote.isSuccess).toBe(true);
        expect(remote.value).toBe(0);
    });

    it('exposes a non-zero value', async () => {
        const remote = createRemoteValue(() => Promise.resolve(1_234));

        await remote.load();

        expect(remote.status).toBe('success');
        expect(remote.value).toBe(1_234);
    });

    it('moves to the error state with a message when loading fails', async () => {
        const remote = createRemoteValue(() => Promise.reject(new Error('API unavailable')));

        await remote.load();

        expect(remote.status).toBe('error');
        expect(remote.isError).toBe(true);
        expect(remote.value).toBeNull();
        expect(remote.error).toBe('API unavailable');
    });

    it('falls back to a generic message for non-Error failures', async () => {
        const remote = createRemoteValue(() => Promise.reject('nope'), {
            errorMessage: 'Could not load GitHub stars'
        });

        await remote.load();

        expect(remote.status).toBe('error');
        expect(remote.error).toBe('Could not load GitHub stars');
    });
});
