<script lang="ts">
    let { number, title, children } = $props();
</script>

<li class="flex gap-4">
    <span class="mt-0.5 font-mono text-sm text-zig-600 tabular-nums dark:text-zig-400"
        >{number}</span
    >
    <div>
        <h3 class="font-medium text-zinc-900 dark:text-zinc-100">{title}</h3>
        <p class="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {@render children()}
        </p>
    </div>
</li>
