<script lang="ts">
    import { MountainSnow } from '@lucide/svelte';
    import GitHubIcon from '@/components/ui/GitHubIcon.svelte';
    import HelpStep from '@/components/help/HelpStep.svelte';
    import FaqItem from '@/components/help/FaqItem.svelte';
    import HelpVideoCard from '@/components/help/HelpVideoCard.svelte';
    import TopicCode from '@/components/help/TopicCode.svelte';
</script>

<svelte:head>
    <title>Add Your Zig Package or Program – Zigistry Help Guide</title>
    <meta
        name="description"
        content="Learn how to add your Zig package or program to Zigistry using GitHub or Codeberg repository topics, with step-by-step guides, videos, and FAQs."
    />
    <link rel="canonical" href="https://zigistry.dev/help/" />
    <meta property="og:title" content="Add Your Zig Package or Program – Zigistry Help Guide" />
    <meta
        property="og:description"
        content="Learn how to add your Zig package or program to Zigistry using GitHub or Codeberg repository topics, with step-by-step guides, videos, and FAQs."
    />
    <meta property="og:url" content="https://zigistry.dev/help/" />
    <meta name="twitter:title" content="Add Your Zig Package or Program – Zigistry Help Guide" />
    <meta
        name="twitter:description"
        content="Learn how to add your Zig package or program to Zigistry using GitHub or Codeberg repository topics, with step-by-step guides, videos, and FAQs."
    />
</svelte:head>

<main id="main-content" tabindex="-1" class="site-container max-w-4xl py-16 sm:py-24">
    <header>
        <p class="text-xs font-semibold tracking-[0.18em] text-zig-600 uppercase dark:text-zig-400">
            Help
        </p>
        <h1
            class="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50"
        >
            Put your Zig project on Zigistry
        </h1>
        <p class="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Zigistry discovers projects automatically. Add one topic to a public GitHub or Codeberg
            repository and it will be indexed — no sign-up or submission form.
        </p>

        <dl class="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div class="flex items-center gap-2">
                <dt class="text-zinc-500 dark:text-zinc-400">Library</dt>
                <dd><TopicCode label="zig-package" /></dd>
            </div>
            <div class="flex items-center gap-2">
                <dt class="text-zinc-500 dark:text-zinc-400">Program</dt>
                <dd><TopicCode label="zig" /></dd>
            </div>
        </dl>
    </header>

    <section
        id="add-library"
        class="mt-14 scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
        <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Add a library</h2>
        <p class="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            Tag your repository with <TopicCode label="zig-package" /> so it appears under Packages.
        </p>

        <ol class="mt-8 space-y-6">
            <HelpStep number={1} title="Open your repository settings">
                On the main page of your GitHub or Codeberg repository, click the
                <strong class="font-medium text-zinc-800 dark:text-zinc-200">gear icon</strong> on the
                right.
            </HelpStep>
            <HelpStep number={2} title="Edit the topics">
                Scroll to <strong class="font-medium text-zinc-800 dark:text-zinc-200"
                    >Topics</strong
                >
                and click it to edit the tags for your repository.
            </HelpStep>
            <HelpStep number={3} title="Add the topic and save">
                Type <TopicCode label="zig-package" />, press
                <kbd
                    class="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0.5 font-sans text-[11px] dark:border-zinc-600 dark:bg-zinc-800"
                    >Enter</kbd
                >, then save your changes.
            </HelpStep>
            <HelpStep number={4} title="Wait for Zigistry to pick it up">
                Your library usually appears within a day. Pushing a new commit after saving the
                topic can speed this up.
            </HelpStep>
        </ol>
    </section>

    <section
        id="add-program"
        class="mt-14 scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
        <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Add a program</h2>
        <p class="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Follow the same four steps, but add the
            <TopicCode label="zig" /> topic instead of <TopicCode label="zig-package" />. Your
            program will then appear under Programs.
        </p>
    </section>

    <section
        id="video-guides"
        class="mt-14 scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
        <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Video guides</h2>
        <p class="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            Prefer watching? Follow along with these short walkthroughs.
        </p>

        <div class="mt-6 grid gap-8 sm:grid-cols-2">
            <HelpVideoCard
                src="https://www.youtube.com/embed/8iedG5WDv1I"
                title="GitHub: How to add your Zig package to Zigistry?"
                label="GitHub"
                icon={GitHubIcon}
            />
            <HelpVideoCard
                src="https://www.youtube.com/embed/kFaskJD3eik"
                title="Codeberg: How to add your Zig package to Zigistry?"
                label="Codeberg"
                icon={MountainSnow}
            />
        </div>
    </section>

    <section
        id="faq"
        class="mt-14 scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
        <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">FAQ</h2>

        <div class="mt-4">
            <FaqItem question="How long until my repository appears?">
                Usually within a couple of hours, and always within a day. Make sure you've pushed a
                commit after saving the topic.
            </FaqItem>
            <FaqItem question="Which topic should I use?">
                Use <TopicCode label="zig-package" /> for libraries and <TopicCode label="zig" />
                for applications and programs.
            </FaqItem>
            <FaqItem question="Does Zigistry support Codeberg?">
                Yes. Add the same topic to a public Codeberg repository and follow the same steps as
                on GitHub.
            </FaqItem>
            <FaqItem question="My repository isn't showing up — what now?">
                Check that the repository is public, the topic is spelled exactly right, and that
                you've pushed a commit. If it's still missing after a day, open an issue and we'll
                take a look.
            </FaqItem>
        </div>
    </section>

    <section
        id="contact"
        class="mt-14 scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
        <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Still need help?</h2>
        <p class="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Facing an issue or have a suggestion?
            <a
                href="https://github.com/zigistry/zigistry/issues"
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-zig-700 underline decoration-zig-300 underline-offset-4 transition-colors hover:text-zig-800 dark:text-zig-300 dark:decoration-zig-500/50 dark:hover:text-zig-200"
                >Open an issue on GitHub</a
            >
            and the community will help you out.
        </p>
    </section>
</main>
