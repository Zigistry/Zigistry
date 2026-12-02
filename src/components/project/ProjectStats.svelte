<script lang="ts">
    import { CircleDotDashed, Eye, GitFork } from '@lucide/svelte';
    import { formatCount } from '$lib/numbers';

    let {
        watchers,
        forks,
        issues,
        class: className = ''
    }: {
        watchers: number | null;
        forks: number | null;
        issues: number | null;
        class?: string;
    } = $props();
</script>

<span class={className}>
    <span class="flex items-center gap-1" title="Watchers">
        <Eye size={13} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
        {formatCount(watchers)}
    </span>
    <span class="flex items-center gap-1" title="Forks">
        <GitFork size={13} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
        {formatCount(forks)}
    </span>
    <span class="flex items-center gap-1" title="Issues">
        <CircleDotDashed size={13} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
        {formatCount(issues)}
    </span>
</span>
