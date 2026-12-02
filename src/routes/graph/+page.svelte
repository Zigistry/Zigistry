<svelte:head>
    <title>Zig Dependency Graph – Explore Zig Package Links | Zigistry</title>
    <meta
        name="description"
        content="Explore an interactive dependency graph of Zig packages and libraries. Visualize how Zig projects connect across the Zig ecosystem on Zigistry."
    />
    <link rel="canonical" href="https://zigistry.dev/graph/" />
    <meta
        property="og:title"
        content="Zig Dependency Graph – Explore Zig Package Links | Zigistry"
    />
    <meta
        property="og:description"
        content="Explore an interactive dependency graph of Zig packages and libraries. Visualize how Zig projects connect across the Zig ecosystem on Zigistry."
    />
    <meta property="og:url" content="https://zigistry.dev/graph/" />
    <meta
        name="twitter:title"
        content="Zig Dependency Graph – Explore Zig Package Links | Zigistry"
    />
    <meta
        name="twitter:description"
        content="Explore an interactive dependency graph of Zig packages and libraries. Visualize how Zig projects connect across the Zig ecosystem on Zigistry."
    />
</svelte:head>

<div class="graph-frame">
    <iframe title="Zigistry dependency graph" src="/dependency-graph.html"></iframe>
</div>

<style>
    .graph-frame {
        width: 100%;
        height: 80vh;
        background-color: #1e1e1e;
    }

    .graph-frame iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
    }
</style>
