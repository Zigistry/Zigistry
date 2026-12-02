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
