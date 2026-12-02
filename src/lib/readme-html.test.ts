import { describe, expect, it } from 'vitest';
import { prepareReadmeHtml, README_TABLE_WRAPPER_CLASS } from './readme-html.js';

function parse(html: string): HTMLElement {
    const container = document.createElement('div');
    container.innerHTML = html;
    return container;
}

describe('prepareReadmeHtml', () => {
    it('wraps a generated table in a horizontally scrollable region', () => {
        const html = `
            <h2>Options</h2>
            <table>
                <thead><tr><th>Name</th><th>Description</th></tr></thead>
                <tbody><tr><td>alpha</td><td>First option</td></tr></tbody>
            </table>
            <p>After the table.</p>
        `;

        const container = parse(prepareReadmeHtml(html));
        const wrapper = container.querySelector<HTMLElement>(`.${README_TABLE_WRAPPER_CLASS}`);

        expect(wrapper).not.toBeNull();
        expect(wrapper?.getAttribute('role')).toBe('region');
        expect(wrapper?.getAttribute('tabindex')).toBe('0');
        expect(wrapper?.getAttribute('aria-label')).toBe('Scrollable table');

        // The table stays intact and inside its own wrapper, not the page.
        const table = wrapper?.querySelector('table');
        expect(table).not.toBeNull();
        expect(table?.querySelectorAll('thead th')).toHaveLength(2);
        expect(table?.querySelectorAll('tbody td')).toHaveLength(2);
        expect(container.querySelectorAll(`.${README_TABLE_WRAPPER_CLASS}`)).toHaveLength(1);
    });

    it('wraps every table and keeps nested tables intact', () => {
        const html = `
            <table><tbody><tr><td>
                <table><tbody><tr><td>nested</td></tr></tbody></table>
            </td></tr></tbody></table>
            <table><tbody><tr><td>second</td></tr></tbody></table>
        `;

        const container = parse(prepareReadmeHtml(html));

        expect(container.querySelectorAll(`.${README_TABLE_WRAPPER_CLASS}`)).toHaveLength(3);
        expect(container.querySelectorAll('table')).toHaveLength(3);
        expect(container.textContent).toContain('nested');
        expect(container.textContent).toContain('second');
    });

    it('uses a table caption for the accessible region label', () => {
        const html =
            '<table><caption>Compatibility matrix</caption><tbody><tr><td>x</td></tr></tbody></table>';

        const container = parse(prepareReadmeHtml(html));
        const wrapper = container.querySelector<HTMLElement>(`.${README_TABLE_WRAPPER_CLASS}`);

        expect(wrapper?.getAttribute('aria-label')).toBe('Compatibility matrix');
    });

    it('preserves code blocks and inline code markup', () => {
        const html =
            '<pre><code class="language-zig">const a = 1;</code></pre><p><code>zig build</code></p>';

        const container = parse(prepareReadmeHtml(html));

        expect(container.querySelector('pre code.language-zig')?.textContent).toBe('const a = 1;');
        expect(container.querySelector('p code')?.textContent).toBe('zig build');
        expect(container.querySelector(`.${README_TABLE_WRAPPER_CLASS}`)).toBeNull();
    });

    it('sanitizes unsafe markup before wrapping tables', () => {
        const html =
            '<img src=x onerror="alert(1)"><script>alert(1)</script>' +
            '<table><tbody><tr><td onclick="alert(2)">safe</td></tr></tbody></table>';

        const result = prepareReadmeHtml(html);
        const container = parse(result);

        expect(result).not.toContain('<script');
        expect(container.querySelector('img')?.getAttribute('onerror')).toBeNull();
        expect(container.querySelector('td')?.getAttribute('onclick')).toBeNull();
        expect(container.querySelector(`.${README_TABLE_WRAPPER_CLASS} table`)).not.toBeNull();
    });
});

describe('prepareReadmeHtml repository links', () => {
    const rootReadme = {
        readmeUrl: 'https://raw.githubusercontent.com/davidxifeng/openjtalk-zig/main/README.md',
        provider: 'gh',
        owner: 'davidxifeng',
        repo: 'openjtalk-zig',
        branch: 'main'
    };

    function readmeHrefs(
        html: string,
        context: Parameters<typeof prepareReadmeHtml>[1] = rootReadme
    ): Array<string | null> {
        const container = parse(prepareReadmeHtml(html, context));
        return [...container.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    }

    it('resolves relative files against the repository root', () => {
        const hrefs = readmeHrefs(`
            <a href="AGENTS.md">AGENTS.md</a>
            <a href="docs/ARCHITECTURE.md">docs/ARCHITECTURE.md</a>
            <a href="./docs/ARCHITECTURE.md">./docs/ARCHITECTURE.md</a>
        `);

        expect(hrefs).toEqual([
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/AGENTS.md',
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/ARCHITECTURE.md',
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/ARCHITECTURE.md'
        ]);
    });

    it('resolves links relative to a nested README directory', () => {
        const hrefs = readmeHrefs(
            `
                <a href="AGENTS.md">AGENTS.md</a>
                <a href="../README.md">../README.md</a>
                <a href="../CONTRIBUTING.md#setup">../CONTRIBUTING.md#setup</a>
            `,
            {
                ...rootReadme,
                readmeUrl:
                    'https://raw.githubusercontent.com/davidxifeng/openjtalk-zig/main/docs/README.md'
            }
        );

        expect(hrefs).toEqual([
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/AGENTS.md',
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/README.md',
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/CONTRIBUTING.md#setup'
        ]);
    });

    it('preserves external, mail, telephone, and anchor URLs', () => {
        const hrefs = readmeHrefs(`
            <a href="https://example.com/path?q=1#top">https</a>
            <a href="http://example.com">http</a>
            <a href="mailto:test@example.com">mail</a>
            <a href="tel:+123456789">tel</a>
            <a href="#installation">anchor</a>
            <a href="//cdn.example.com/file">protocol-relative</a>
        `);

        expect(hrefs).toEqual([
            'https://example.com/path?q=1#top',
            'http://example.com',
            'mailto:test@example.com',
            'tel:+123456789',
            '#installation',
            '//cdn.example.com/file'
        ]);
    });

    it('normalizes GitHub-generated repository paths without duplicating segments', () => {
        const hrefs = readmeHrefs(`
            <a href="/davidxifeng/openjtalk-zig/blob/main/AGENTS.md">AGENTS.md</a>
            <a href="/davidxifeng/openjtalk-zig/blob/main/docs/ARCHITECTURE.md#overview">Architecture</a>
        `);

        expect(hrefs).toEqual([
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/AGENTS.md',
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/ARCHITECTURE.md#overview'
        ]);
    });

    it('uses the ref and branch names from the fetched README', () => {
        expect(
            readmeHrefs('<a href="AGENTS.md">AGENTS.md</a>', {
                ...rootReadme,
                readmeUrl:
                    'https://raw.githubusercontent.com/davidxifeng/openjtalk-zig/master/README.md',
                branch: 'master'
            })
        ).toEqual(['https://github.com/davidxifeng/openjtalk-zig/blob/master/AGENTS.md']);

        // The raw URL can point at a tag while the repository default is main.
        expect(
            readmeHrefs('<a href="AGENTS.md">AGENTS.md</a>', {
                ...rootReadme,
                readmeUrl:
                    'https://raw.githubusercontent.com/davidxifeng/openjtalk-zig/v0.1.0/README.md'
            })
        ).toEqual(['https://github.com/davidxifeng/openjtalk-zig/blob/v0.1.0/AGENTS.md']);
    });

    it('preserves query strings, fragments, and URL-encoded paths', () => {
        const hrefs = readmeHrefs(`
            <a href="docs/ARCHITECTURE.md#overview">fragment</a>
            <a href="docs/My%20File.md?raw=1#L10">encoded</a>
        `);

        expect(hrefs).toEqual([
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/ARCHITECTURE.md#overview',
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/My%20File.md?raw=1#L10'
        ]);
    });

    it('does not rewrite image sources or other URL attributes', () => {
        const container = parse(
            prepareReadmeHtml(
                '<img src="images/logo.png" alt="logo"><a href="AGENTS.md">file</a>',
                rootReadme
            )
        );

        expect(container.querySelector('img')?.getAttribute('src')).toBe('images/logo.png');
        expect(container.querySelector('a')?.getAttribute('href')).toBe(
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/AGENTS.md'
        );
    });

    it('treats other root-relative paths as repository-root relative', () => {
        expect(readmeHrefs('<a href="/docs/ARCHITECTURE.md">Architecture</a>')).toEqual([
            'https://github.com/davidxifeng/openjtalk-zig/blob/main/docs/ARCHITECTURE.md'
        ]);
    });

    it('resolves Codeberg raw URLs and keeps their ref kind', () => {
        const context = {
            readmeUrl: 'https://codeberg.org/libforma/config/raw/branch/master/README.md',
            provider: 'cb',
            owner: 'libforma',
            repo: 'config',
            branch: 'master',
            defaultBranch: 'master'
        };

        expect(readmeHrefs('<a href="docs/USAGE.md">Usage</a>', context)).toEqual([
            'https://codeberg.org/libforma/config/src/branch/master/docs/USAGE.md'
        ]);

        expect(
            readmeHrefs('<a href="docs/USAGE.md">Usage</a>', {
                ...context,
                readmeUrl: 'https://codeberg.org/libforma/config/raw/tag/v1.2.3/README.md'
            })
        ).toEqual(['https://codeberg.org/libforma/config/src/tag/v1.2.3/docs/USAGE.md']);
    });

    it('leaves relative links alone when no repository context is available', () => {
        expect(readmeHrefs('<a href="AGENTS.md">AGENTS.md</a>', {})).toEqual(['AGENTS.md']);
    });
});
