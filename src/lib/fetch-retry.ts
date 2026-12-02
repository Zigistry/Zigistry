/**
 * Small, dependency-free fetch helpers with timeout, bounded retry, and dev logging.
 *
 * Used by server loads and client-side fetches. This module must stay free of
 * server-only imports because browser code imports it.
 */

export interface FetchRetryOptions {
    /** SvelteKit/server `fetch` or global `fetch`. */
    fetchFn?: typeof fetch;
    init?: RequestInit;
    /** Per-attempt timeout in milliseconds. */
    timeoutMs?: number;
    /** Total attempts, including the first try. */
    attempts?: number;
    /** Base delay for exponential backoff. */
    baseDelayMs?: number;
    /** Maximum backoff delay. */
    maxDelayMs?: number;
    /** Label used in dev logs, e.g. "GitHub API" / "Zigistry API". */
    provider?: string;
    /** Endpoint label for logs; defaults to the request URL. */
    endpoint?: string;
    /** Called when a retryable failure happens. */
    onRetry?: (info: FetchRetryFailure) => void;
}

export interface FetchRetryFailure {
    provider: string;
    endpoint: string;
    attempt: number;
    attempts: number;
    statusCode?: number;
    reason: string;
    retryInMs?: number;
}

export interface FetchJsonResult<T> {
    data: T | null;
    ok: boolean;
    status?: number;
    error?: string;
}

const RETRYABLE_STATUS_CODES = new Set([408, 425, 429, 500, 502, 503, 504]);

function isDev(): boolean {
    try {
        return Boolean(import.meta.env?.DEV);
    } catch {
        return false;
    }
}

export function inferProvider(url: string): string {
    const lower = url.toLowerCase();
    if (lower.includes('api.github.com') || lower.includes('github.com')) return 'GitHub';
    if (lower.includes('codeberg.org')) return 'Codeberg';
    if (lower.includes('api.zigistry.dev') || lower.includes('localhost:7860')) return 'Zigistry API';
    return 'Remote API';
}

function endpointLabel(url: string): string {
    try {
        const parsed = new URL(url);
        const path = `${parsed.pathname}${parsed.search}`;
        return path.length > 160 ? `${path.slice(0, 157)}...` : path;
    } catch {
        return url;
    }
}

function getErrorReason(error: unknown): string {
    if (error instanceof DOMException && error.name === 'AbortError') return 'timeout/aborted';
    if (error instanceof Error && error.message) return error.message;
    return String(error);
}

function delay(ms: number, signal?: AbortSignal | null): Promise<void> {
    if (ms <= 0) return Promise.resolve();
    if (signal?.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));

    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);

        const onAbort = () => {
            clearTimeout(timer);
            signal?.removeEventListener('abort', onAbort);
            reject(new DOMException('Aborted', 'AbortError'));
        };

        signal?.addEventListener('abort', onAbort, { once: true });
    });
}

function isTestEnv(): boolean {
    try {
        return Boolean(import.meta.env?.TEST || import.meta.env?.MODE === 'test');
    } catch {
        return false;
    }
}

function backoffDelay(attempt: number, baseDelayMs: number, maxDelayMs: number): number {
    if (isTestEnv()) return 0;
    const exp = Math.min(maxDelayMs, baseDelayMs * 2 ** Math.max(0, attempt - 1));
    // Small deterministic jitter to avoid thundering herd without Math.random() noise in tests.
    const jitter = Math.min(100, Math.round(exp * 0.1));
    return exp + jitter;
}

function mergeSignals(
    parent: AbortSignal | null | undefined,
    timeoutMs: number
): { signal: AbortSignal; cleanup: () => void; didTimeout: () => boolean } {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort(new DOMException('Timeout', 'AbortError'));
    }, timeoutMs);

    const onAbort = () => {
        controller.abort(parent?.reason);
    };

    if (parent) {
        if (parent.aborted) {
            controller.abort(parent.reason);
        } else {
            parent.addEventListener('abort', onAbort, { once: true });
        }
    }

    return {
        signal: controller.signal,
        didTimeout: () => timedOut,
        cleanup: () => {
            clearTimeout(timer);
            parent?.removeEventListener('abort', onAbort);
        }
    };
}

export function logFetchFailure(info: FetchRetryFailure): void {
    if (!isDev()) return;
    const status = info.statusCode !== undefined ? ` status=${info.statusCode}` : '';
    const retry = info.retryInMs !== undefined ? ` retryInMs=${info.retryInMs}` : '';
    console.warn(
        `[fetch] provider=${info.provider} endpoint=${info.endpoint}${status} attempt=${info.attempt}/${info.attempts} reason=${info.reason}${retry}`
    );
}

function shouldRetryStatus(status: number): boolean {
    return RETRYABLE_STATUS_CODES.has(status);
}

function shouldRetryError(error: unknown, timedOut: boolean): boolean {
    if (timedOut) return true;
    if (error instanceof DOMException && error.name === 'AbortError') return false;
    if (error instanceof TypeError) return true; // network failures
    if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        return msg.includes('network') || msg.includes('failed to fetch') || msg.includes('timeout');
    }
    return false;
}

export async function fetchWithRetry(
    url: string,
    options: FetchRetryOptions = {}
): Promise<Response> {
    const fetchFn = options.fetchFn ?? fetch;
    const attempts = Math.max(1, options.attempts ?? 3);
    const timeoutMs = options.timeoutMs ?? 8000;
    const baseDelayMs = options.baseDelayMs ?? 300;
    const maxDelayMs = options.maxDelayMs ?? 2500;
    const provider = options.provider ?? inferProvider(url);
    const endpoint = options.endpoint ?? endpointLabel(url);
    const parentSignal = options.init?.signal;

    let lastError: unknown;

    for (let attempt = 1; attempt <= attempts; attempt++) {
        const { signal, cleanup, didTimeout } = mergeSignals(parentSignal, timeoutMs);
        try {
            const response = await fetchFn(url, { ...options.init, signal });
            cleanup();

            if (response.ok) {
                if (attempt > 1 && isDev()) {
                    console.info(
                        `[fetch] provider=${provider} endpoint=${endpoint} recovered attempt=${attempt}/${attempts}`
                    );
                }
                return response;
            }

            const retryable = shouldRetryStatus(response.status);
            const hasNext = attempt < attempts && retryable;
            const retryInMs = hasNext ? backoffDelay(attempt, baseDelayMs, maxDelayMs) : undefined;
            const failure: FetchRetryFailure = {
                provider,
                endpoint,
                attempt,
                attempts,
                statusCode: response.status,
                reason: `HTTP ${response.status}`,
                retryInMs
            };
            logFetchFailure(failure);
            options.onRetry?.(failure);

            if (!hasNext) {
                return response;
            }

            await delay(retryInMs!, parentSignal);
            continue;
        } catch (error) {
            cleanup();
            lastError = error;

            if (parentSignal?.aborted) {
                throw error;
            }

            const timedOut = didTimeout();
            const retryable = shouldRetryError(error, timedOut);
            const hasNext = attempt < attempts && retryable;
            const retryInMs = hasNext ? backoffDelay(attempt, baseDelayMs, maxDelayMs) : undefined;
            const failure: FetchRetryFailure = {
                provider,
                endpoint,
                attempt,
                attempts,
                reason: timedOut ? 'timeout' : getErrorReason(error),
                retryInMs
            };
            logFetchFailure(failure);
            options.onRetry?.(failure);

            if (!hasNext) {
                throw error;
            }

            await delay(retryInMs!, parentSignal);
        }
    }

    throw lastError instanceof Error ? lastError : new Error('Request failed');
}

export async function fetchJsonWithRetry<T>(
    url: string,
    options: FetchRetryOptions = {}
): Promise<FetchJsonResult<T>> {
    try {
        const response = await fetchWithRetry(url, {
            ...options,
            init: {
                ...options.init,
                headers: {
                    accept: 'application/json',
                    ...(options.init?.headers as Record<string, string> | undefined)
                }
            }
        });

        if (!response.ok) {
            return {
                data: null,
                ok: false,
                status: response.status,
                error: `HTTP ${response.status}`
            };
        }

        const data = (await response.json()) as T;
        return { data, ok: true, status: response.status };
    } catch (error) {
        if (options.init?.signal?.aborted) {
            throw error;
        }
        return {
            data: null,
            ok: false,
            error: getErrorReason(error)
        };
    }
}
