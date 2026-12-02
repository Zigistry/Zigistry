<script lang="ts">
    let { number, title, children } = $props();
</script>

<li class="flex gap-4">
    <span
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-zig-400 dark:text-slate-900"
        >{number}</span
    >
    <div>
        <h3 class="font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {@render children()}
        </p>
    </div>
</li>
