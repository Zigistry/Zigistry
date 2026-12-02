/**
 * Small numeric helpers shared by the project cards and the package page.
 *
 * Counts come from the registry response. Treat missing or non-numeric values
 * as unknown (`—`) rather than inventing a `0`, while still rendering a
 * legitimate `0` exactly as returned.
 */

/** @param {unknown} value */
export function toCount(value: unknown): number | null {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** @param {number | null} value */
export function formatCount(value: number | null): string {
    return value === null ? '—' : value.toLocaleString('en-US');
}
