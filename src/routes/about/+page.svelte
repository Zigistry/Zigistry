<script lang="ts">
    import { ArrowRight } from '@lucide/svelte';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';
    import { searchHref } from '$lib/home';
</script>

<svelte:head>
    <title>About Zigistry – The Zig Package & Program Registry</title>
    <meta
        name="description"
        content="Learn about Zigistry, the open-source registry for Zig packages and programs created by Rohan Vashisht, and how to explore or share Zig projects."
    />
    <link rel="canonical" href="https://zigistry.dev/about/" />
    <meta property="og:title" content="About Zigistry – The Zig Package & Program Registry" />
    <meta
        property="og:description"
        content="Learn about Zigistry, the open-source registry for Zig packages and programs created by Rohan Vashisht, and how to explore or share Zig projects."
    />
    <meta property="og:url" content="https://zigistry.dev/about/" />
    <meta name="twitter:title" content="About Zigistry – The Zig Package & Program Registry" />
    <meta
        name="twitter:description"
        content="Learn about Zigistry, the open-source registry for Zig packages and programs created by Rohan Vashisht, and how to explore or share Zig projects."
    />
</svelte:head>

<main
    id="main-content"
    tabindex="-1"
    class="flex min-h-[calc(100vh-122px)] items-center justify-center py-16"
>
    <div class="site-container max-w-2xl text-center">
        <h1 class="sr-only">About Zigistry</h1>
        <div class="flex items-center justify-center">
            <img
                src="/lightmode-logo.svg"
                alt="Zigistry"
                width="339"
                height="100"
                class="h-14 w-auto sm:h-16 dark:hidden"
            />
            <img
                src="/darkmode-logo.svg"
                alt="Zigistry"
                width="339"
                height="100"
                class="hidden h-14 w-auto sm:h-16 dark:block"
            />
        </div>

        <p class="mt-8 text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300">
            An open-source registry for the libraries and programs built with Zig. Discover
            projects, compare them, and share your own work with the community.
        </p>

        <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
                href={searchHref('', { sort: 'stars' })}
                class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zig-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-[#1e1e1e]"
            >
                Explore packages
                <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
                href="https://github.com/zigistry/zigistry"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-zig-100 hover:bg-zig-100 hover:text-zig-700 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zig-500/50 dark:hover:bg-zinc-800 dark:hover:text-zig-300 dark:focus-visible:ring-offset-[#1e1e1e]"
            >
                <GitHubIcon size={16} aria-hidden="true" />
                GitHub
            </a>
        </div>

        <p class="mt-12 text-sm text-zinc-500 dark:text-zinc-400">
            Created by <span class="font-medium text-zinc-700 dark:text-zinc-300"
                >Rohan Vashisht</span
            >
        </p>
    </div>
</main>
