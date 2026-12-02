<script lang="ts">
    import { ChevronRight } from '@lucide/svelte';

    let { question, children } = $props();
</script>

<details class="group p-5">
    <summary
        class="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden"
    >
        {question}
        <ChevronRight
            size={17}
            class="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
        />
    </summary>
    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {@render children()}
    </p>
</details>
