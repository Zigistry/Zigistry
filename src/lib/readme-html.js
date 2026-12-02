import DOMPurify from 'dompurify';

/**
 * Wrapper class used by the README table overflow container. Keep this in sync
 * with the `.readme-table-wrapper` rules in `src/routes/layout.css`.
 */
export const README_TABLE_WRAPPER_CLASS = 'readme-table-wrapper';

/**
 * Sanitize rendered README HTML and wrap every table in its own horizontally
 * scrollable container.
 *
 * Markdown (and the other supported README formats) emit bare `<table>`
 * elements. A table cannot reliably constrain its own width and a `display:
 * block` table loses table layout, so the overflow has to live on a wrapper.
 * Wrapping after sanitization means the wrapper markup is ours and cannot be
 * tampered with by the README content.
 *
 * @param {string} html Rendered README HTML, from any supported converter.
 * @returns {string} Sanitized HTML with each table inside an overflow wrapper.
 */
export function prepareReadmeHtml(html) {
    const sanitized = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });

    // The README is rendered on the client, after mount. Keep the function
    // safe for any server/test environment that imports this module directly.
    if (typeof document === 'undefined') return sanitized;

    const template = document.createElement('template');
    template.innerHTML = sanitized;

    const tables = template.content.querySelectorAll('table');
    if (tables.length === 0) return sanitized;

    for (const table of tables) {
        if (table.parentElement?.classList.contains(README_TABLE_WRAPPER_CLASS)) continue;

        const wrapper = document.createElement('div');
        wrapper.className = README_TABLE_WRAPPER_CLASS;
        wrapper.setAttribute('role', 'region');
        // A scrollable region needs to be keyboard reachable. The focus ring is
        // scoped to this wrapper so it does not affect other prose elements.
        wrapper.setAttribute('tabindex', '0');

        const caption = table.querySelector('caption')?.textContent?.trim();
        wrapper.setAttribute('aria-label', caption || 'Scrollable table');

        table.parentNode?.insertBefore(wrapper, table);
        wrapper.appendChild(table);
    }

    return template.innerHTML;
}
