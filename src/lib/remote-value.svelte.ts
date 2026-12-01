/**
 * Small state container for a single value fetched from a remote service.
 *
 * The status starts as `loading`, never with a fake default value. That keeps
 * server-rendered markup and the first client render identical (no hydration
 * mismatch) and lets the UI reserve space for a spinner instead of showing a
 * placeholder such as `0` or `000`.
 *
 * Usage:
 * ```svelte
 * const stars = createRemoteValue((signal) => fetchStars(signal));
 * onMount(() => {
 *     stars.load();
 *     return () => stars.destroy();
 * });
 * ```
 */

export type RemoteStatus = 'loading' | 'success' | 'error';

export interface RemoteValue<T> {
    readonly status: RemoteStatus;
    readonly value: T | null;
    readonly error: string | null;
    readonly isLoading: boolean;
    readonly isSuccess: boolean;
    readonly isError: boolean;
    /** Run (or re-run) the loader. Aborts any request still in flight. */
    load: () => Promise<void>;
    /** Abort the in-flight request, e.g. from `onMount`'s cleanup. */
    destroy: () => void;
}

export interface CreateRemoteValueOptions {
    /** Generic message used when the loader throws a non-Error value. */
    errorMessage?: string;
}

export function createRemoteValue<T>(
    loader: (signal: AbortSignal) => Promise<T>,
    options: CreateRemoteValueOptions = {}
): RemoteValue<T> {
    const fallbackMessage = options.errorMessage ?? 'Could not load this value.';

    let status = $state<RemoteStatus>('loading');
    let value = $state<T | null>(null);
    let error = $state<string | null>(null);
    let controller: AbortController | null = null;

    async function load(): Promise<void> {
        controller?.abort();

        const current = new AbortController();
        controller = current;

        status = 'loading';
        error = null;

        try {
            const result = await loader(current.signal);

            if (current.signal.aborted) return;

            value = result;
            status = 'success';
        } catch (cause) {
            if (current.signal.aborted) return;

            value = null;
            error =
                cause instanceof Error && cause.message.trim().length > 0
                    ? cause.message
                    : fallbackMessage;
            status = 'error';
        }
    }

    function destroy(): void {
        controller?.abort();
        controller = null;
    }

    return {
        get status() {
            return status;
        },
        get value() {
            return value;
        },
        get error() {
            return error;
        },
        get isLoading() {
            return status === 'loading';
        },
        get isSuccess() {
            return status === 'success';
        },
        get isError() {
            return status === 'error';
        },
        load,
        destroy
    };
}
