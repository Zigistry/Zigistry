<script lang="ts">
    let { children } = $props();
</script>

<section
    class="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7 dark:border-zinc-800 dark:bg-[#1e1e1e]"
>
    {@render children()}
</section>
