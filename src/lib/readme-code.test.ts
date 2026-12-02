import { describe, expect, it } from 'vitest';
import { enhanceReadmeCodeBlocks, README_CODE_BLOCK_CLASS } from './readme-code.js';

function enhance(html: string): HTMLElement {
    const container = document.createElement('div');
    container.innerHTML = html;
    enhanceReadmeCodeBlocks(container);
    return container;
}

describe('enhanceReadmeCodeBlocks', () => {
    it('wraps a pre block and adds a language toolbar with a copy button', () => {
        const container = enhance(
            '<pre><code class="language-zig">const answer = 42;</code></pre>'
        );
        const block = container.querySelector<HTMLElement>(`.${README_CODE_BLOCK_CLASS}`);
        const button = block?.querySelector<HTMLButtonElement>('[data-readme-copy]');

        expect(block).not.toBeNull();
        expect(block?.querySelector('.readme-code-language')?.textContent).toBe('Zig');
        expect(button).not.toBeNull();
        expect(button?.getAttribute('aria-label')).toBe('Copy code');
        expect(button?.getAttribute('title')).toBe('Copy code');
        expect(button?.closest('pre')).toBeNull();
        expect(block?.querySelector('pre code')?.textContent).toBe('const answer = 42;');
    });

    it('preserves indentation, whitespace, and line breaks exactly', () => {
        const source = 'fn main() void {\n    // greet\n    std.debug.print("hi\\n", .{});\n}';
        const container = enhance(
            `<pre><code class="language-zig">${source.replace(/</g, '&lt;')}</code></pre>`
        );

        expect(container.querySelector('pre code')?.textContent).toBe(source);
    });

    it('applies distinct GitHub-style token classes', () => {
        const container = enhance(
            '<pre><code class="language-zig">pub fn add(a: u32, b: u32) u32 {\n    // sum\n    return a + b + 42;\n}</code></pre>'
        );
        const code = container.querySelector('pre code');

        expect(code?.querySelector('.tok-keyword')?.textContent).toBe('pub');
        expect(code?.querySelector('.tok-function')?.textContent).toBe('add');
        expect(code?.querySelector('.tok-type')?.textContent).toBe('u32');
        expect(code?.querySelector('.tok-number')?.textContent).toBe('42');
        const operators = [...(code?.querySelectorAll('.tok-operator') ?? [])].map(
            (operator) => operator.textContent
        );
        expect(operators).toContain('+');
        expect(code?.querySelector('.tok-comment')?.textContent).toContain('// sum');
    });

    it('escapes code so it cannot inject markup', () => {
        const source = '<script>alert("x")</script>';
        const container = enhance(
            `<pre><code class="language-html">${source.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`
        );
        const code = container.querySelector('pre code');

        expect(code?.querySelector('script')).toBeNull();
        expect(code?.textContent).toBe(source);
    });

    it('detects languages from src- and data-lang attributes', () => {
        const fromPre = enhance('<pre class="src-python"><code>def hi():</code></pre>');
        expect(fromPre.querySelector('.readme-code-language')?.textContent).toBe('Python');

        const fromData = enhance('<pre data-lang="rs"><code>let x = 1;</code></pre>');
        expect(fromData.querySelector('.readme-code-language')?.textContent).toBe('Rust');
    });

    it('wraps unknown languages without guessing colors', () => {
        const container = enhance('<pre><code class="language-foobar">some text</code></pre>');

        expect(container.querySelector(`.${README_CODE_BLOCK_CLASS}`)).not.toBeNull();
        expect(container.querySelector('[data-readme-copy]')).not.toBeNull();
        expect(container.querySelector('pre code span')).toBeNull();
        expect(container.querySelector('pre code')?.textContent).toBe('some text');
    });

    it('does not double-wrap an enhanced block', () => {
        const container = enhance('<pre><code class="language-go">func main() {}</code></pre>');
        enhanceReadmeCodeBlocks(container);

        expect(container.querySelectorAll(`.${README_CODE_BLOCK_CLASS}`)).toHaveLength(1);
        expect(container.querySelectorAll('[data-readme-copy]')).toHaveLength(1);
    });

    it('keeps pre-existing highlighted markup and only adds the toolbar', () => {
        const container = enhance(
            '<pre><code class="language-js"><span class="existing">const a = 1;</span></code></pre>'
        );

        expect(container.querySelector('pre code .existing')?.textContent).toBe('const a = 1;');
        expect(container.querySelector('[data-readme-copy]')).not.toBeNull();
    });

    it('highlights HTML tags, attributes, and strings', () => {
        const container = enhance(
            '<pre><code class="language-html">&lt;div class="box"&gt;Hi&lt;/div&gt;</code></pre>'
        );
        const code = container.querySelector('pre code');

        expect(code?.querySelector('.tok-tag')?.textContent).toBe('<div');
        expect(code?.querySelector('.tok-attr')?.textContent).toBe('class');
        expect(code?.querySelector('.tok-string')?.textContent).toBe('"box"');
    });
});
