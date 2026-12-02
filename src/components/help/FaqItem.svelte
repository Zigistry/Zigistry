<script lang="ts">
    let { question, children } = $props();
</script>

<details class="group border-b border-zinc-200 py-4 dark:border-zinc-800">
    <summary
        class="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-zinc-900 dark:text-zinc-100 [&::-webkit-details-marker]:hidden"
    >
        {question}
        <span
            aria-hidden="true"
            class="shrink-0 text-lg leading-none text-zinc-400 transition-transform group-open:rotate-45"
            >+</span
        >
    </summary>
    <p class="mt-3 pr-8 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        {@render children()}
    </p>
</details>
