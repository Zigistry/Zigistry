<script lang="ts">
    let {
        activeTab = $bindable(),
        dependencyCount,
        dependentCount,
        showDependents,
        projectCount,
        showStructure,
        versionCount
    }: {
        activeTab: string;
        dependencyCount: number;
        dependentCount: number;
        showDependents: boolean;
        projectCount: number;
        showStructure: boolean;
        versionCount: number;
    } = $props();
</script>

<div
    class="mb-6 flex flex-wrap gap-6 border-b border-zinc-200 text-sm dark:border-zinc-800"
    role="tablist"
    aria-label="Package sections"
>
    {@render tab_button('readme', 'Readme')}
    {@render tab_button('dependencies', `Dependencies (${dependencyCount})`)}
    {#if showDependents}
        {@render tab_button('dependents', `Dependents (${dependentCount})`)}
    {/if}
    {#if showStructure}
        {@render tab_button('structure', `Code (${projectCount})`)}
    {/if}
    {@render tab_button('versions', `Versions (${versionCount})`)}
</div>

{#snippet tab_button(id: string, label: string)}
    <button
        type="button"
        role="tab"
        aria-selected={activeTab === id}
        class="-mb-px shrink-0 cursor-pointer border-b-2 pb-2.5 font-medium whitespace-nowrap transition-colors {activeTab ===
        id
            ? 'border-zig-500 text-zinc-900 dark:text-zinc-100'
            : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'}"
        onclick={() => (activeTab = id)}
    >
        {label}
    </button>
{/snippet}
