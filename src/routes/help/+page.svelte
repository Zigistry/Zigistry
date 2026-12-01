<script lang="ts">
    import {
        AppWindow,
        ArrowRight,
        BookOpen,
        ChevronRight,
        CircleCheck,
        CircleQuestionMark,
        Clock,
        ExternalLink,
        Lightbulb,
        LifeBuoy,
        MessageSquare,
        MountainSnow,
        Package,
        Sparkles,
        Tag,
        Video
    } from '@lucide/svelte';
    import Github from '@/components/Github.svelte';

    const sections = [
        { href: '#get-started', label: 'Get started' },
        { href: '#add-library', label: 'Add a library' },
        { href: '#add-program', label: 'Add a program' },
        { href: '#video-guides', label: 'Video guides' },
        { href: '#faq', label: 'FAQ' },
        { href: '#contact', label: 'Still need help?' }
    ];
</script>

<svelte:head>
    <title>How to Add Your Package or Program | Zigistry | Help</title>
    <meta
        name="description"
        content="Step by step instructions about how to add your Zig libraries and programs to Zigistry using GitHub and Codeberg repository topics."
    />
    <link rel="canonical" href="https://zigistry.dev/help" />
    <meta property="og:title" content="How to Add Your Package or Program | Zigistry | Help" />
    <meta
        property="og:description"
        content="Step by step instructions about how to add your Zig libraries and programs to Zigistry using GitHub and Codeberg repository topics."
    />
    <meta property="og:url" content="https://zigistry.dev/help" />
    <meta name="twitter:title" content="How to Add Your Package or Program | Zigistry | Help" />
    <meta
        name="twitter:description"
        content="Step by step instructions about how to add your Zig libraries and programs to Zigistry using GitHub and Codeberg repository topics."
    />
</svelte:head>

<div class="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_80%_at_50%_-20%,rgba(250,204,21,0.18),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_80%_at_50%_-20%,rgba(250,204,21,0.12),transparent_70%)]"
    ></div>
    <div class="relative mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-20">
        <div
            class="mb-5 inline-flex items-center gap-2 rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1 text-xs font-medium tracking-wide text-yellow-800 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-300"
        >
            <CircleQuestionMark size={14} />
            Help center
        </div>
        <h1 class="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Get your Zig project on <span class="text-yellow-500 dark:text-yellow-400"
                >Zigistry</span
            >
        </h1>
        <p
            class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
        >
            Add a single topic to your GitHub or Codeberg repository and we'll take care of the
            rest. Here's how to publish a library or a program.
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
                href="#get-started"
                class="inline-flex items-center gap-2 rounded-xl bg-yellow-500 px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-yellow-400 focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1e1e1e]"
            >
                Get started
                <ArrowRight size={16} />
            </a>
            <a
                href="#faq"
                class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#242424] dark:text-slate-200 dark:hover:bg-slate-800"
            >
                Browse the FAQ
            </a>
        </div>
        <div
            class="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400"
        >
            <span class="inline-flex items-center gap-1.5"><Clock size={14} /> About 2 minutes</span
            >
            <span class="inline-flex items-center gap-1.5"><Github size={14} /> GitHub</span>
            <span class="inline-flex items-center gap-1.5"><MountainSnow size={14} /> Codeberg</span
            >
        </div>
    </div>
</div>

<div
    class="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:py-16"
>
    <div class="min-w-0 space-y-14">
        <section id="get-started" class="scroll-mt-24">
            <div class="mb-5 flex items-center gap-3">
                <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-300"
                >
                    <BookOpen size={21} />
                </span>
                <div>
                    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Start with one topic
                    </h2>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Pick the guide that matches what you're publishing.
                    </p>
                </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                <a
                    href="#add-library"
                    class="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-yellow-400 hover:shadow-md dark:border-slate-800 dark:bg-[#242424] dark:hover:border-yellow-500/50"
                >
                    <div class="flex items-center justify-between">
                        <span
                            class="flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300"
                        >
                            <Package size={20} />
                        </span>
                        <ChevronRight
                            size={18}
                            class="text-slate-400 transition-transform group-hover:translate-x-1"
                        />
                    </div>
                    <h3 class="mt-4 font-semibold text-slate-900 dark:text-white">
                        I'm publishing a library
                    </h3>
                    <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        Reusable Zig code should use the
                        <code
                            class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                            >zig-package</code
                        >
                        topic.
                    </p>
                </a>
                <a
                    href="#add-program"
                    class="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-yellow-400 hover:shadow-md dark:border-slate-800 dark:bg-[#242424] dark:hover:border-yellow-500/50"
                >
                    <div class="flex items-center justify-between">
                        <span
                            class="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300"
                        >
                            <AppWindow size={20} />
                        </span>
                        <ChevronRight
                            size={18}
                            class="text-slate-400 transition-transform group-hover:translate-x-1"
                        />
                    </div>
                    <h3 class="mt-4 font-semibold text-slate-900 dark:text-white">
                        I'm publishing a program
                    </h3>
                    <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        Applications and tools should use the
                        <code
                            class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                            >zig</code
                        >
                        topic.
                    </p>
                </a>
            </div>
        </section>

        <section
            id="add-library"
            class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#242424]"
        >
            <div class="flex items-start gap-3">
                <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300"
                >
                    <Package size={21} />
                </span>
                <div>
                    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Add a Zig library
                    </h2>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Tag your repository with
                        <code
                            class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                            >zig-package</code
                        >
                        so it appears under Packages.
                    </p>
                </div>
            </div>
            <ol class="mt-8 space-y-6">
                <li class="flex gap-4">
                    <span
                        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-yellow-400 dark:text-slate-900"
                        >1</span
                    >
                    <div>
                        <h3 class="font-semibold text-slate-900 dark:text-white">
                            Open your repository settings
                        </h3>
                        <p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            On the main page of your GitHub or Codeberg repository, click the
                            <strong class="text-slate-800 dark:text-slate-200"
                                >cog wheel icon</strong
                            >
                            on the right of the screen.
                        </p>
                    </div>
                </li>
                <li class="flex gap-4">
                    <span
                        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-yellow-400 dark:text-slate-900"
                        >2</span
                    >
                    <div>
                        <h3 class="font-semibold text-slate-900 dark:text-white">
                            Find the Topics section
                        </h3>
                        <p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Scroll down to <strong class="text-slate-800 dark:text-slate-200"
                                >Topics</strong
                            >
                            and click on it to edit the tags for your repository.
                        </p>
                    </div>
                </li>
                <li class="flex gap-4">
                    <span
                        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-yellow-400 dark:text-slate-900"
                        >3</span
                    >
                    <div>
                        <h3 class="font-semibold text-slate-900 dark:text-white">
                            Add the topic and save
                        </h3>
                        <p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Type
                            <code
                                class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                                >zig-package</code
                            >
                            in the text field, press
                            <kbd
                                class="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] dark:border-slate-600 dark:bg-slate-800"
                                >Enter</kbd
                            >, then click save changes.
                        </p>
                    </div>
                </li>
                <li class="flex gap-4">
                    <span
                        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-yellow-400 dark:text-slate-900"
                        >4</span
                    >
                    <div>
                        <h3 class="font-semibold text-slate-900 dark:text-white">
                            Wait for Zigistry to pick it up
                        </h3>
                        <p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Congrats! Your library will show up in a couple of hours. Zigistry
                            registers new libraries within a day.
                        </p>
                    </div>
                </li>
            </ol>
            <div
                class="mt-8 flex gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-900 dark:border-yellow-500/20 dark:bg-yellow-500/5 dark:text-yellow-100"
            >
                <Lightbulb size={18} class="mt-0.5 shrink-0 text-yellow-600 dark:text-yellow-400" />
                <p>
                    <strong>Tip:</strong> after saving the topic, create any commit and push it so the
                    change is picked up by the indexer.
                </p>
            </div>
        </section>

        <section
            id="add-program"
            class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#242424]"
        >
            <div class="flex items-start gap-3">
                <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300"
                >
                    <AppWindow size={21} />
                </span>
                <div>
                    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Add a Zig program
                    </h2>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        The steps are exactly the same — only the topic changes.
                    </p>
                </div>
            </div>
            <div
                class="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-[#1d1d1d]"
            >
                <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Follow the four steps above, but add the
                    <code
                        class="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                        >zig</code
                    >
                    topic instead of
                    <code
                        class="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                        >zig-package</code
                    >. Your program will then appear under Programs.
                </p>
                <div
                    class="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400"
                >
                    <CircleCheck size={16} />
                    GitHub and Codeberg repositories are both supported.
                </div>
            </div>
        </section>

        <section id="video-guides" class="scroll-mt-24">
            <div class="mb-5 flex items-center gap-3">
                <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                >
                    <Video size={21} />
                </span>
                <div>
                    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Video guides
                    </h2>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Prefer watching? Follow along with these short walkthroughs.
                    </p>
                </div>
            </div>
            <div class="grid gap-5 md:grid-cols-2">
                <figure
                    class="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#242424]"
                >
                    <div class="aspect-video w-full bg-black">
                        <iframe
                            class="h-full w-full"
                            src="https://www.youtube.com/embed/8iedG5WDv1I"
                            title="GitHub: How to add your Zig package to Zigistry?"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerpolicy="strict-origin-when-cross-origin"
                            allowfullscreen
                        ></iframe>
                    </div>
                    <figcaption class="p-5">
                        <div
                            class="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"
                        >
                            <Github size={17} />
                            GitHub
                        </div>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Add a Zig package from a GitHub repository
                        </p>
                    </figcaption>
                </figure>
                <figure
                    class="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#242424]"
                >
                    <div class="aspect-video w-full bg-black">
                        <iframe
                            class="h-full w-full"
                            src="https://www.youtube.com/embed/kFaskJD3eik"
                            title="Codeberg: How to add your Zig package to Zigistry?"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerpolicy="strict-origin-when-cross-origin"
                            allowfullscreen
                        ></iframe>
                    </div>
                    <figcaption class="p-5">
                        <div
                            class="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"
                        >
                            <MountainSnow size={17} />
                            Codeberg
                        </div>
                        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Add a Zig package from a Codeberg repository
                        </p>
                    </figcaption>
                </figure>
            </div>
        </section>

        <section
            id="how-it-works"
            class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#242424]"
        >
            <div class="mb-5 flex items-center gap-3">
                <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                    <Sparkles size={21} />
                </span>
                <div>
                    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        How Zigistry finds your repo
                    </h2>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        One topic is all it takes to join the registry.
                    </p>
                </div>
            </div>
            <figure>
                <img
                    src="/zigister-finds-repos.png"
                    alt="Zigistry finds repositories tagged with Zig topics"
                    class="w-full rounded-xl border border-slate-200 dark:border-slate-700"
                    width="1200"
                    height="900"
                    loading="lazy"
                    decoding="async"
                />
                <figcaption class="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                    Repositories are discovered from their topics on GitHub and Codeberg.
                </figcaption>
            </figure>
        </section>

        <section id="faq" class="scroll-mt-24">
            <div class="mb-5 flex items-center gap-3">
                <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"
                >
                    <CircleQuestionMark size={21} />
                </span>
                <div>
                    <h2 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Frequently asked questions
                    </h2>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Quick answers to the most common questions.
                    </p>
                </div>
            </div>
            <div
                class="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#242424]"
            >
                <details class="group p-5">
                    <summary
                        class="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden"
                    >
                        How long until my repository appears?
                        <ChevronRight
                            size={17}
                            class="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                        />
                    </summary>
                    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        Usually within a couple of hours. Zigistry registers new repositories within
                        a day. Make sure you've pushed a commit after saving the topic.
                    </p>
                </details>
                <details class="group p-5">
                    <summary
                        class="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden"
                    >
                        Which topic should I use?
                        <ChevronRight
                            size={17}
                            class="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                        />
                    </summary>
                    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        Use
                        <code
                            class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                            >zig-package</code
                        >
                        for libraries and
                        <code
                            class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                            >zig</code
                        >
                        for applications and programs.
                    </p>
                </details>
                <details class="group p-5">
                    <summary
                        class="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden"
                    >
                        Does Zigistry support Codeberg?
                        <ChevronRight
                            size={17}
                            class="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                        />
                    </summary>
                    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        Yes. Add the same topic to a public Codeberg repository and follow the same
                        steps as on GitHub.
                    </p>
                </details>
                <details class="group p-5">
                    <summary
                        class="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden"
                    >
                        My repository isn't showing up — what now?
                        <ChevronRight
                            size={17}
                            class="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                        />
                    </summary>
                    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        Check that the repository is public, the topic is spelled exactly right, and
                        you've pushed a commit. If it's still missing after a day, open an issue and
                        we'll take a look.
                    </p>
                </details>
            </div>
        </section>

        <section
            id="contact"
            class="scroll-mt-24 rounded-2xl bg-slate-900 p-6 text-white sm:p-8 dark:bg-slate-800"
        >
            <div class="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div class="flex items-start gap-4">
                    <span
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-yellow-300"
                    >
                        <LifeBuoy size={21} />
                    </span>
                    <div>
                        <h2 class="text-xl font-bold">Still need help?</h2>
                        <p class="mt-1 text-sm leading-relaxed text-slate-300 dark:text-slate-400">
                            Facing an issue or have a suggestion? Open an issue and the community
                            will help you out.
                        </p>
                    </div>
                </div>
                <a
                    href="https://github.com/zigistry/zigistry/issues"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-yellow-300"
                >
                    <MessageSquare size={16} />
                    Open an issue
                    <ExternalLink size={14} />
                </a>
            </div>
        </section>
    </div>

    <aside class="hidden lg:block">
        <div class="sticky top-24 space-y-5">
            <nav
                aria-label="On this page"
                class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#242424]"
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
                class="rounded-2xl border border-yellow-200 bg-yellow-50 p-5 dark:border-yellow-500/20 dark:bg-yellow-500/5"
            >
                <h2
                    class="flex items-center gap-2 text-sm font-semibold text-yellow-900 dark:text-yellow-200"
                >
                    <Tag size={16} />
                    Quick reference
                </h2>
                <dl class="mt-4 space-y-3 text-sm">
                    <div class="flex items-center justify-between gap-3">
                        <dt class="text-slate-600 dark:text-slate-400">Library</dt>
                        <dd>
                            <code
                                class="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                                >zig-package</code
                            >
                        </dd>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <dt class="text-slate-600 dark:text-slate-400">Program</dt>
                        <dd>
                            <code
                                class="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-yellow-200"
                                >zig</code
                            >
                        </dd>
                    </div>
                </dl>
                <p class="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Works with public repositories on GitHub and Codeberg.
                </p>
            </div>
        </div>
    </aside>
</div>
