<script>
    import { SquareArrowOutUpRight, Package, Code } from '@lucide/svelte';
    const { data } = $props();
    import LeftMiniTitle from '../../../../components/+LeftMiniTitle.svelte';
    import Card from '../../../../components/Card.svelte';

    const {
        owner_name,
        owner_details,
        packages_from_owner,
        programs_from_owner,
        provider_id,
        avatar_url,
        owner_provider_link
    } = $derived(data);
</script>

<div class="px-40 py-20 sm:px-20 sm:py-10">
    <img alt="profile" class="max-w-37.5 min-w-25 rounded-full" src={avatar_url} />
    <h2 class="mt-4 font-bold">Name: {owner_name}</h2>
    <p>Bio: {owner_details}</p>
    <a
        class="mt-2 flex w-fit items-center justify-center rounded-full bg-slate-800 p-4 hover:underline"
        target="_blank"
        href={owner_provider_link}
        >View profile at {provider_id === 'gh' ? 'GitHub' : 'Codeberg'}&nbsp;<SquareArrowOutUpRight
            size={18}
        /></a
    >
</div>
<div>
    {#if packages_from_owner.length > 0}
        <LeftMiniTitle icon={Package} name="Packages" />
        <section class="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {#each packages_from_owner as library}
                <Card
                    avatar_url={library.avatar_url}
                    owner_name={library.owner_name}
                    repo_name={library.repo_name}
                    stars={library.stargazer_count}
                    description={library.description}
                    watchers={library.watchers_count}
                    forks={library.fork_count}
                    issues={library.issues_count}
                    provider={library.provider}
                    spdx_id={library.license}
                    minimum_zig_version={library.minimum_zig_version}
                    primary_language={library.primary_language}
                    type_of_card="packages-display"
                />
            {/each}
        </section>
    {/if}
    {#if programs_from_owner.length > 0}
        <LeftMiniTitle icon={Code} name="Programs"></LeftMiniTitle>
        <section class="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {#each programs_from_owner as library}
                <Card
                    avatar_url={library.avatar_url}
                    owner_name={library.owner_name}
                    repo_name={library.repo_name}
                    stars={library.stargazer_count}
                    description={library.description}
                    watchers={library.watchers_count}
                    forks={library.fork_count}
                    issues={library.issues_count}
                    provider={library.provider}
                    spdx_id={library.license}
                    minimum_zig_version={library.minimum_zig_version}
                    primary_language={library.primary_language}
                    type_of_card="program-display"
                />
            {/each}
        </section>
    {/if}
</div>
