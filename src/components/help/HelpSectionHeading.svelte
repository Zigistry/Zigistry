<script lang="ts">
    let {
        icon: Icon,
        title,
        subtitle = '',
        tone = 'zig',
        class: className = 'mb-5 flex items-center gap-3',
        children
    }: {
        icon: import('svelte').Component;
        title: string;
        subtitle?: string;
        tone?: 'zig' | 'sky' | 'violet' | 'rose' | 'emerald';
        class?: string;
        children?: import('svelte').Snippet;
    } = $props();

    const hasSubtitle = $derived(Boolean(subtitle) || Boolean(children));

    const toneClasses = {
        zig: 'bg-zig-100 text-zig-700 dark:bg-zig-500/10 dark:text-zig-300',
        sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
        violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
        rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
        emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300'
    };

    const tileClass = $derived(toneClasses[tone]);
</script>

<div class={className}>
    <span class="flex size-11 shrink-0 items-center justify-center rounded-xl {tileClass}">
        <Icon size={21} />
    </span>
    <div>
        <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
        </h2>
        {#if hasSubtitle}
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {subtitle}
                {@render children?.()}
            </p>
        {/if}
    </div>
</div>
