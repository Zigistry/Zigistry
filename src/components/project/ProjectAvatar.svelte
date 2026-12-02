<script lang="ts">
    import { PROFILE_PLACEHOLDER } from '$lib/project-card';

    let {
        src,
        size = 40,
        class: className = ''
    }: {
        src: string;
        size?: number;
        class?: string;
    } = $props();

    function use_profile_placeholder(event: Event) {
        const img = event.currentTarget as HTMLImageElement | null;
        if (!img) return;

        if (img.dataset.fallbackApplied) return;

        img.dataset.fallbackApplied = 'true';
        img.src = PROFILE_PLACEHOLDER;
    }
</script>

<img
    {src}
    alt=""
    width={size}
    height={size}
    loading="lazy"
    decoding="async"
    class={className}
    onerror={use_profile_placeholder}
/>
