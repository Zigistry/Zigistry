<script lang="ts">
    let {
        size = 16,
        label = 'Loading…',
        class: className = ''
    }: {
        /** Pixel size for both the spinner and its reserved box. */
        size?: number;
        /** Visually hidden, announced text describing what is loading. */
        label?: string;
        class?: string;
    } = $props();
</script>

<span
    role="status"
    aria-live="polite"
    class="inline-flex shrink-0 items-center justify-center align-middle {className}"
    style:width="{size}px"
    style:height="{size}px"
>
    <svg
        class="animate-spin motion-reduce:animate-none"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
    >
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" opacity="0.2" />
        <path
            d="M22 12a10 10 0 0 0-10-10"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
        />
    </svg>
    <span class="sr-only">{label}</span>
</span>
