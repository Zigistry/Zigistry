<script lang="ts">
    import { RotateCw } from '@lucide/svelte';
    import LoadingSpinner from '@/components/ui/LoadingSpinner.svelte';
    import type { RemoteStatus } from '$lib/remote-value.svelte';

    let {
        status,
        value = null,
        error = null,
        onRetry,
        label = 'value',
        fallback = '—',
        minWidth = '3rem',
        format,
        class: className = '',
        valueClass = '',
        keepSpinnerOnError = false
    }: {
        /** Current state of the remote value. */
        status: RemoteStatus;
        /** The fetched value. `0` is a valid value and is rendered normally. */
        value?: string | number | null;
        /** Error detail, shown as a tooltip on the fallback. */
        error?: string | null;
        /** When provided, an inline retry button is shown on error. */
        onRetry?: () => void;
        /** Human-readable name used in loading and error announcements. */
        label?: string;
        /** Rendered when the request failed or returned no value. */
        fallback?: string;
        /** Space reserved for the value to avoid layout shift. */
        minWidth?: string;
        /** Optional formatter for successful values. */
        format?: (value: string | number) => string;
        class?: string;
        valueClass?: string;
        /**
         * Keep the spinner visible until a real value arrived: a failed
         * request, an invalid response, or a success without a value renders
         * the spinner instead of `fallback`. Use for values that must never be
         * shown as a placeholder (e.g. the GitHub star count).
         */
        keepSpinnerOnError?: boolean;
    } = $props();

    const display = $derived.by(() => {
        if (status !== 'success' || value === null || value === undefined) return null;

        return format ? format(value) : String(value);
    });

    // `loading` always shows the spinner; with `keepSpinnerOnError` any state
    // that has no real value (error, or success without a value) does too.
    const showSpinner = $derived(status === 'loading' || (keepSpinnerOnError && display === null));
</script>

<span
    class="inline-flex min-h-6 items-center justify-start tabular-nums {className}"
    style:min-width={minWidth}
    data-status={status}
>
    {#if showSpinner}
        <LoadingSpinner size={14} label={`Loading ${label}…`} />
    {:else if status === 'error'}
        <span
            role="alert"
            class="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400"
            title={error ?? `Could not load ${label}`}
        >
            <span aria-hidden="true">{fallback}</span>
            <span class="sr-only">Could not load {label}</span>
            {#if onRetry}
                <button
                    type="button"
                    class="inline-flex size-4 cursor-pointer items-center justify-center rounded text-zinc-400 transition-colors hover:text-zig-400 focus-visible:ring-2 focus-visible:ring-zig-400 focus-visible:outline-none dark:hover:text-zig-400"
                    aria-label={`Retry loading ${label}`}
                    title={`Retry loading ${label}`}
                    onclick={onRetry}
                >
                    <RotateCw size={12} aria-hidden="true" />
                </button>
            {/if}
        </span>
    {:else}
        <span class={valueClass}>{display ?? fallback}</span>
    {/if}
</span>
