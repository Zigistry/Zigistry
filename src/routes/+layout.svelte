<script lang="ts">
    import { onMount } from 'svelte';
    import './layout.css';
    let { children } = $props();

    let isDarkTheme = $state(false);
    let isNavbarOpen = $state(false);
    let stargazerCount = $state('000');

    function setTheme(theme: 'dark' | 'light') {
        const isDark = theme === 'dark';
        isDarkTheme = isDark;
        document.documentElement.classList.toggle('dark', isDark);
        localStorage.setItem('color-theme', theme);
    }

    function toggleTheme() {
        setTheme(isDarkTheme ? 'light' : 'dark');
    }

    onMount(() => {
        const savedTheme = localStorage.getItem('color-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(savedTheme === 'dark' || (!savedTheme && prefersDark) ? 'dark' : 'light');

        const controller = new AbortController();
        fetch('https://api.github.com/repos/zigistry/zigistry', { signal: controller.signal })
            .then((res) => res.json())
            .then((json) => {
                if (typeof json?.stargazers_count === 'number') {
                    stargazerCount = String(json.stargazers_count);
                }
            })
            .catch(() => {});

        return () => {
            controller.abort();
        };
    });
</script>

<nav class="sticky top-0 z-60 border-b-2 border-b-zig-400 bg-white dark:bg-[#1e1e1e]">
    <div class="site-container flex flex-wrap items-center justify-between py-3">
        <a href="/" class="flex items-center">
            <img src="/lightmode-logo.svg" alt="Zigistry" class="h-9 w-auto dark:hidden" />
            <img src="/darkmode-logo.svg" alt="Zigistry" class="hidden h-9 w-auto dark:block" />
        </a><button
            type="button"
            class="inline-flex size-10 items-center justify-center rounded-lg p-2 text-sm text-gray-500 hover:bg-gray-100 focus:ring-2 focus:ring-gray-200 focus:outline-none md:hidden dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
            aria-controls="navbar-default"
            aria-expanded={isNavbarOpen}
            onclick={() => (isNavbarOpen = !isNavbarOpen)}
            ><span class="sr-only">Open main menu</span><svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 17 14"
                class="size-5"
                ><path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M1 1h15M1 7h15M1 13h15"
                ></path></svg
            ></button
        >
        <div
            class="w-full items-center gap-5 md:flex md:w-auto"
            class:hidden={!isNavbarOpen}
            class:block={isNavbarOpen}
            id="navbar-default"
        >
            <ul
                class="mt-4 flex flex-col gap-1 font-medium md:mt-0 md:flex-row md:items-center md:gap-6 md:p-0 rtl:space-x-reverse"
            >
                <li>
                    <a
                        href="/"
                        class="block rounded-md px-2 py-1.5 text-sm text-gray-700 transition-colors hover:text-zig-600 md:p-0 dark:text-gray-200 dark:hover:text-zig-400"
                        >Packages</a
                    >
                </li>
                <li>
                    <a
                        href="/programs"
                        class="block rounded-md px-2 py-1.5 text-sm text-gray-700 transition-colors hover:text-zig-600 md:p-0 dark:text-gray-200 dark:hover:text-zig-400"
                        >Programs</a
                    >
                </li>
                <li>
                    <a
                        href="/graph"
                        class="block rounded-md px-2 py-1.5 text-sm text-gray-700 transition-colors hover:text-zig-600 md:p-0 dark:text-gray-200 dark:hover:text-zig-400"
                        >Graph</a
                    >
                </li>
                <div
                    class="z-10 hidden w-44 divide-y divide-zinc-100 rounded-lg bg-white font-normal shadow dark:divide-zinc-600 dark:bg-gray-700"
                    id="dropdownNavbar"
                >
                    <ul
                        aria-labelledby="dropdownNavbarLink"
                        class="py-2 text-sm text-gray-700 dark:text-gray-400"
                    >
                        <li>
                            <a
                                href="/apps"
                                class="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                                >Apps</a
                            >
                        </li>
                        <li>
                            <a
                                href="/help"
                                class="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                                >Help</a
                            >
                        </li>
                    </ul>
                </div>
                <li>
                    <a
                        href="/about"
                        class="block rounded-md px-2 py-1.5 text-sm text-gray-700 transition-colors hover:text-zig-600 md:p-0 dark:text-gray-200 dark:hover:text-zig-400"
                        >About</a
                    >
                </li>
                <li>
                    <a
                        href="/help"
                        class="block rounded-md px-2 py-1.5 text-sm text-gray-700 transition-colors hover:text-zig-600 md:p-0 dark:text-gray-200 dark:hover:text-zig-400"
                        >Help</a
                    >
                </li>
            </ul>

            <ul class="flex items-center gap-2">
                <li class="mt">
                    <a
                        href="https://github.com/zigistry/zigistry"
                        class="flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:outline-none dark:border-zinc-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
                        aria-label="Star Zigistry on GitHub"
                        target="_blank"
                        rel="noopener noreferrer"
                        ><svg
                            class="mr-1 text-gray-800 dark:text-gray-100"
                            stroke="currentColor"
                            fill="currentColor"
                            stroke-width="0"
                            color="black"
                            viewBox="0 0 24 24"
                            height="18"
                            width="18"
                            xmlns="http://www.w3.org/2000/svg"
                            ><path
                                fill-rule="evenodd"
                                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                clip-rule="evenodd"
                            ></path></svg
                        ><span class="pr-1.5"> Star</span><span
                            class="border-l border-zinc-300 pl-3 tabular-nums dark:border-zinc-600"
                            >{stargazerCount}</span
                        ></a
                    >
                </li>
                <li>
                    <button
                        aria-label="theme toggle"
                        type="button"
                        class="flex cursor-pointer items-center rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:outline-none dark:border-zinc-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
                        onclick={toggleTheme}
                    >
                        <svg
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-5 w-5"
                            class:hidden={isDarkTheme}
                        >
                            <path
                                d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"
                            ></path>
                        </svg>
                        <svg
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-5 w-5"
                            class:hidden={!isDarkTheme}
                        >
                            <path
                                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                            ></path>
                        </svg>
                    </button>
                </li>
            </ul>
        </div>
    </div>
</nav>
{@render children()}
<footer data-testid="flowbite-footer" class="w-full bg-white py-6 shadow dark:bg-[rgb(30,30,30)]">
    <div class="site-container flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
            data-testid="flowbite-footer-copyright"
            class="text-sm text-gray-500 sm:text-center dark:text-gray-400"
        >
            © 2024<a href="/" class="ml-1 inline-flex min-h-6 items-center hover:underline"
                >Rohan Vashisht</a
            >
        </div>
        <ul
            data-testid="footer-groupLink"
            class="flex flex-wrap items-center text-sm text-gray-500 dark:text-white"
        >
            <li class="me-4 last:mr-0 md:mr-6">
                <a href="/about" class="inline-flex min-h-6 items-center hover:underline">About</a>
            </li>
            <li class="me-4 last:mr-0 md:mr-6">
                <a href="/help" class="inline-flex min-h-6 items-center hover:underline">Help</a>
            </li>
            <li class="me-4 last:mr-0 md:mr-6">
                <a
                    href="https://github.com/zigistry/zigistry"
                    class="inline-flex min-h-6 items-center hover:underline">GitHub</a
                >
            </li>
        </ul>
    </div>
</footer>
