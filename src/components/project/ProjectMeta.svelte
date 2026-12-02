<script lang="ts">
    import { Clock, MountainSnow, Package, Scale } from '@lucide/svelte';
    import { isCodebergProvider } from '$lib/project-card';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';

    let {
        minimumZigVersion,
        spdxId,
        updatedLabel,
        languageLabel = '',
        languageLogo = null,
        providerName = 'GitHub',
        provider = null,
        showLanguage = false,
        showProvider = false,
        class: className = ''
    }: {
        minimumZigVersion?: string | null;
        spdxId?: string | null;
        updatedLabel?: string | null;
        languageLabel?: string;
        languageLogo?: string | null;
        providerName?: string;
        provider?: unknown;
        showLanguage?: boolean;
        showProvider?: boolean;
        class?: string;
    } = $props();

    const isCodeberg = $derived(isCodebergProvider(provider));
</script>

<dl class={className}>
    {#if minimumZigVersion}
        <div class="inline-flex items-center gap-1" title="Minimum Zig version">
            <Package size={12} aria-hidden="true" class="shrink-0 text-zig-400 dark:text-zig-400" />
            <dt class="sr-only">Minimum Zig version</dt>
            <dd class="font-medium text-zinc-700 dark:text-zinc-300">{minimumZigVersion}</dd>
        </div>
    {/if}

    {#if spdxId}
        <div class="inline-flex items-center gap-1" title="License">
            <Scale size={12} aria-hidden="true" class="shrink-0" />
            <dt class="sr-only">License</dt>
            <dd>{spdxId}</dd>
        </div>
    {/if}

    {#if updatedLabel}
        <div class="inline-flex items-center gap-1" title="Last updated">
            <Clock size={12} aria-hidden="true" class="shrink-0" />
            <dt class="sr-only">Last updated</dt>
            <dd>{updatedLabel}</dd>
        </div>
    {/if}

    {#if showLanguage}
        <div class="inline-flex items-center gap-1" title={languageLabel}>
            {#if languageLogo}
                <img
                    src={languageLogo}
                    alt=""
                    width="14"
                    height="14"
                    class="rounded-full border border-stone-100"
                />
            {/if}
            <dt class="sr-only">Language</dt>
            <dd>{languageLabel}</dd>
        </div>
    {/if}

    {#if showProvider}
        <div class="inline-flex items-center gap-1" title={providerName}>
            {#if isCodeberg}
                <MountainSnow size={12} aria-hidden="true" class="shrink-0" />
            {:else}
                <GitHubIcon size={12} />
            {/if}
            <dt class="sr-only">Provider</dt>
            <dd>{providerName}</dd>
        </div>
    {/if}
</dl>
