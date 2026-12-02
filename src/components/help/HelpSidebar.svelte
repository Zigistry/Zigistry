<script lang="ts">
    import { Tag } from '@lucide/svelte';
    import TopicCode from '@/components/help/TopicCode.svelte';

    let {
        sections
    }: {
        sections: Array<{ href: string; label: string }>;
    } = $props();
</script>

<aside class="hidden lg:block">
    <div class="sticky top-24 space-y-5">
        <nav
            aria-label="On this page"
            class="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#242424]"
        >
            <h2
                class="text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500"
            >
                On this page
            </h2>
            <ul class="mt-3 space-y-1">
                {#each sections as section (section.href)}
                    <li>
                        <a
                            href={section.href}
                            class="block rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            {section.label}
                        </a>
                    </li>
                {/each}
            </ul>
        </nav>
        <div
            class="rounded-2xl border border-zig-200 bg-zig-50 p-5 dark:border-zig-500/20 dark:bg-zig-500/5"
        >
            <h2
                class="flex items-center gap-2 text-sm font-semibold text-zig-900 dark:text-zig-200"
            >
                <Tag size={16} />
                Quick reference
            </h2>
            <dl class="mt-4 space-y-3 text-sm">
                <div class="flex items-center justify-between gap-3">
                    <dt class="text-slate-600 dark:text-slate-400">Library</dt>
                    <dd><TopicCode label="zig-package" surface="white" /></dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                    <dt class="text-slate-600 dark:text-slate-400">Program</dt>
                    <dd><TopicCode label="zig" surface="white" /></dd>
                </div>
            </dl>
            <p class="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Works with public repositories on GitHub and Codeberg.
            </p>
        </div>
    </div>
</aside>
