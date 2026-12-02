<script lang="ts">
    import { Star } from '@lucide/svelte';
    import { formatCount } from '$lib/numbers';

    let {
        count,
        as = 'span',
        class: className = ''
    }: {
        count: number | null;
        as?: 'span' | 'div';
        class?: string;
    } = $props();
</script>

<svelte:element this={as} class={className} title={`${formatCount(count)} GitHub stars`}>
    <Star size={12} aria-hidden="true" class="text-zig-500" fill="currentColor" stroke="none" />
    {formatCount(count)}
</svelte:element>
