<script lang="ts">
    let {
        label,
        surface = 'slate'
    }: {
        label: string;
        surface?: 'slate' | 'white';
    } = $props();

    const surfaceClass = $derived(
        surface === 'white' ? 'bg-white dark:bg-slate-800' : 'bg-slate-100 dark:bg-slate-800'
    );
</script>

<code
    class="rounded px-1.5 py-0.5 font-mono text-xs text-slate-800 {surfaceClass} dark:text-zig-200"
    >{label}</code
>
