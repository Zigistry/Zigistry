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
        Video
    } from '@lucide/svelte';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';
    import HelpSectionHeading from '@/components/help/HelpSectionHeading.svelte';
    import HelpStep from '@/components/help/HelpStep.svelte';
    import FaqItem from '@/components/help/FaqItem.svelte';
    import HelpVideoCard from '@/components/help/HelpVideoCard.svelte';
    import HelpSidebar from '@/components/help/HelpSidebar.svelte';
    import TopicCode from '@/components/help/TopicCode.svelte';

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

<div class="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_70%_80%_at_50%_-20%,var(--color-zig-400),transparent_70%)] opacity-[0.18] dark:opacity-[0.12]"
    ></div>
    <div class="relative mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-20">
        <div
            class="mb-5 inline-flex items-center gap-2 rounded-full border border-zig-200 bg-zig-50 py-1 pr-3 pl-1 text-xs font-medium tracking-wide text-zig-800 dark:border-zig-500/30 dark:bg-zig-500/10 dark:text-zig-300"
        >
            <span class="rounded-full bg-zig-400 p-1">
                <LifeBuoy class="text-white" stroke-width={1.8} size={18} />
            </span>
            Help center
        </div>
        <h1 class="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Get your Zig project on <span class="text-zig-400 dark:text-zig-300">Zigistry</span>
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
                class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zig-400 px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-zig-500 focus-visible:ring-2 focus-visible:ring-zig-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1e1e1e]"
            >
                Get started
                <ArrowRight size={16} />
            </a>
            <a
                href="#faq"
                class="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-zig-100 hover:bg-zig-100 dark:border-zinc-700 dark:bg-[#242424] dark:text-slate-200 dark:hover:border-zig-500/50 dark:hover:bg-slate-800"
            >
                Browse the FAQ
            </a>
        </div>
        <div
            class="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400"
        >
            <span class="inline-flex items-center gap-1.5"><Clock size={14} /> About 2 minutes</span>
            <span class="inline-flex items-center gap-1.5"><GitHubIcon size={14} /> GitHub</span>
            <span class="inline-flex items-center gap-1.5"><MountainSnow size={14} /> Codeberg</span>
        </div>
    </div>
</div>

<div
    class="mx-auto grid max-w-(--site-container-max-width) gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:py-16"
>
    <div class="min-w-0 space-y-14">
        <section id="get-started" class="scroll-mt-24">
            <HelpSectionHeading
                icon={BookOpen}
                title="Start with one topic"
                subtitle="Pick the guide that matches what you're publishing."
            />
            <div class="grid gap-4 sm:grid-cols-2">
                <a
                    href="#add-library"
                    class="group rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-[#242424] dark:hover:border-zinc-600"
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
                        <TopicCode label="zig-package" /> topic.
                    </p>
                </a>
                <a
                    href="#add-program"
                    class="group rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-[#242424] dark:hover:border-zinc-600"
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
                        <TopicCode label="zig" /> topic.
                    </p>
                </a>
            </div>
        </section>

        <section
            id="add-library"
            class="scroll-mt-24 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-[#242424]"
        >
            <HelpSectionHeading
                icon={Package}
                tone="sky"
                title="Add a Zig library"
                class="flex items-start gap-3"
            >
                Tag your repository with <TopicCode label="zig-package" /> so it appears under
                Packages.
            </HelpSectionHeading>
            <ol class="mt-8 space-y-6">
                <HelpStep number={1} title="Open your repository settings">
                    On the main page of your GitHub or Codeberg repository, click the
                    <strong class="text-slate-800 dark:text-slate-200">cog wheel icon</strong>
                    on the right of the screen.
                </HelpStep>
                <HelpStep number={2} title="Find the Topics section">
                    Scroll down to <strong class="text-slate-800 dark:text-slate-200">Topics</strong>
                    and click on it to edit the tags for your repository.
                </HelpStep>
                <HelpStep number={3} title="Add the topic and save">
                    Type <TopicCode label="zig-package" /> in the text field, press
                    <kbd
                        class="rounded border border-zinc-300 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] dark:border-zinc-600 dark:bg-slate-800"
                        >Enter</kbd
                    >, then click save changes.
                </HelpStep>
                <HelpStep number={4} title="Wait for Zigistry to pick it up">
                    Congrats! Your library will show up in a couple of hours. Zigistry registers
                    new libraries within a day.
                </HelpStep>
            </ol>
            <div
                class="mt-8 flex gap-3 rounded-xl border border-zig-200 bg-zig-50 p-4 text-sm text-zig-900 dark:border-zig-500/20 dark:bg-zig-500/5 dark:text-zig-100"
            >
                <Lightbulb size={18} class="mt-0.5 shrink-0 text-zig-400 dark:text-zig-400" />
                <p>
                    <strong>Tip:</strong> after saving the topic, create any commit and push it so the
                    change is picked up by the indexer.
                </p>
            </div>
        </section>

        <section
            id="add-program"
            class="scroll-mt-24 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-[#242424]"
        >
            <HelpSectionHeading
                icon={AppWindow}
                tone="violet"
                title="Add a Zig program"
                subtitle="The steps are exactly the same — only the topic changes."
                class="flex items-start gap-3"
            />
            <div
                class="mt-7 rounded-xl border border-zinc-200 bg-slate-50 p-5 dark:border-zinc-700 dark:bg-[#1d1d1d]"
            >
                <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Follow the four steps above, but add the
                    <TopicCode label="zig" surface="white" /> topic instead of
                    <TopicCode label="zig-package" surface="white" />. Your program will then appear
                    under Programs.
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
            <HelpSectionHeading
                icon={Video}
                tone="rose"
                title="Video guides"
                subtitle="Prefer watching? Follow along with these short walkthroughs."
            />
            <div class="grid gap-5 md:grid-cols-2">
                <HelpVideoCard
                    src="https://www.youtube.com/embed/8iedG5WDv1I"
                    title="GitHub: How to add your Zig package to Zigistry?"
                    providerIcon={GitHubIcon}
                    providerLabel="GitHub"
                    description="Add a Zig package from a GitHub repository"
                />
                <HelpVideoCard
                    src="https://www.youtube.com/embed/kFaskJD3eik"
                    title="Codeberg: How to add your Zig package to Zigistry?"
                    providerIcon={MountainSnow}
                    providerLabel="Codeberg"
                    description="Add a Zig package from a Codeberg repository"
                />
            </div>
        </section>

        <section
            id="how-it-works"
            class="scroll-mt-24 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-[#242424]"
        >
            <HelpSectionHeading
                icon={Sparkles}
                tone="emerald"
                title="How Zigistry finds your repo"
                subtitle="One topic is all it takes to join the registry."
            />
            <figure>
                <img
                    src="/zigister-finds-repos.png"
                    alt="Zigistry finds repositories tagged with Zig topics"
                    class="w-full rounded-xl border border-zinc-200 dark:border-zinc-700"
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
            <HelpSectionHeading
                icon={CircleQuestionMark}
                title="Frequently asked questions"
                subtitle="Quick answers to the most common questions."
            />
            <div
                class="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#242424]"
            >
                <FaqItem question="How long until my repository appears?">
                    Usually within a couple of hours. Zigistry registers new repositories within a
                    day. Make sure you've pushed a commit after saving the topic.
                </FaqItem>
                <FaqItem question="Which topic should I use?">
                    Use <TopicCode label="zig-package" /> for libraries and
                    <TopicCode label="zig" /> for applications and programs.
                </FaqItem>
                <FaqItem question="Does Zigistry support Codeberg?">
                    Yes. Add the same topic to a public Codeberg repository and follow the same
                    steps as on GitHub.
                </FaqItem>
                <FaqItem question="My repository isn't showing up — what now?">
                    Check that the repository is public, the topic is spelled exactly right, and
                    you've pushed a commit. If it's still missing after a day, open an issue and
                    we'll take a look.
                </FaqItem>
            </div>
        </section>

        <section
            id="contact"
            class="scroll-mt-24 rounded-2xl bg-slate-900 p-6 text-white sm:p-8 dark:bg-slate-800"
        >
            <div class="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div class="flex items-start gap-4">
                    <span
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-zig-300"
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
                    class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-zig-400 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-zig-500"
                >
                    <MessageSquare size={16} />
                    Open an issue
                    <ExternalLink size={14} />
                </a>
            </div>
        </section>
    </div>

    <HelpSidebar {sections} />
</div>
