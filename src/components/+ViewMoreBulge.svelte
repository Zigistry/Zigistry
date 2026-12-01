<script lang="ts">
    import { ChevronsDown } from '@lucide/svelte';
    let { href = '#', label = 'View More' } = $props();
</script>

<a {href} class="view-more-bulge">
    <span class="view-more-text">{label}</span>
    <ChevronsDown size={16} />
</a>

<style>
    .view-more-bulge {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        width: 100%;
        padding: 0.75rem 1rem;
        border-radius: 9999px;
        color: #78716c;
        text-decoration: none;
        transition:
            color 0.2s ease,
            background-color 0.2s ease;
    }

    .view-more-bulge:hover {
        color: #44403c;
        background-color: #fafaf9;
    }

    .view-more-text {
        font-size: 0.8125rem;
        font-weight: 500;
        letter-spacing: 0.02em;
    }

    .view-more-bulge :global(svg) {
        transition: transform 0.2s ease;
        opacity: 0.8;
    }

    .view-more-bulge:hover :global(svg) {
        transform: translateY(2px);
    }

    :global(html.dark) .view-more-bulge {
        color: #a8a29e;
    }

    :global(html.dark) .view-more-bulge:hover {
        color: #e7e5e4;
        background-color: #292524;
    }
</style>
