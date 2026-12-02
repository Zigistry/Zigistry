<script lang="ts">
    import { Clock, MountainSnow, Package, Scale } from '@lucide/svelte';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';

    let {
        minimumZigVersion,
        spdxId,
        updatedLabel,
        languageLabel,
        languageLogo,
        providerName,
        isCodeberg,
        chipClass
    }: {
        minimumZigVersion?: string | null;
        spdxId?: string | null;
        updatedLabel?: string | null;
        languageLabel: string;
        languageLogo: string | null;
        providerName: string;
        isCodeberg: boolean;
        chipClass: string;
    } = $props();
</script>

<div class="mt-3 flex flex-wrap items-center gap-1.5">
    {#if minimumZigVersion}
        <span class={chipClass} title="Minimum Zig version">
            <Package size={12} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
            {minimumZigVersion}
        </span>
    {/if}

    {#if spdxId}
        <span class={chipClass} title="License">
            <Scale size={12} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
            {spdxId}
        </span>
    {/if}

    {#if updatedLabel}
        <span class={chipClass} title="Last updated">
            <Clock size={12} aria-hidden="true" class="text-zinc-400 dark:text-zinc-500" />
            {updatedLabel}
        </span>
    {/if}

    <span class={chipClass} title={languageLabel}>
        {#if languageLogo}
            <img
                src={languageLogo}
                alt=""
                width="14"
                height="14"
                class="rounded-full border border-stone-100"
            />
        {/if}
        {languageLabel}
    </span>

    <span class={chipClass} title={providerName}>
        {#if isCodeberg}
            <MountainSnow size={12} aria-hidden="true" />
        {:else}
            <GitHubIcon size={12} />
        {/if}
        {providerName}
    </span>
</div>
