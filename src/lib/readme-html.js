import DOMPurify from 'dompurify';
import { enhanceReadmeCodeBlocks } from './readme-code.js';

/**
 * Wrapper class used by the README table overflow container. Keep this in sync
 * with the `.readme-table-wrapper` rules in `src/routes/layout.css`.
 */
export const README_TABLE_WRAPPER_CLASS = 'readme-table-wrapper';

const ABSOLUTE_URL_SCHEME = /^[a-zA-Z][a-zA-Z\d+.-]*:/;

/**
 * @typedef {Object} ReadmeLinkContext
 * @property {string} [readmeUrl] URL the README was fetched from.
 * @property {'gh' | 'cb' | 'github' | 'codeberg' | string} [provider]
 * @property {string} [owner]
 * @property {string} [repo]
 * @property {string} [branch] Branch/tag the README content belongs to.
 * @property {string} [defaultBranch]
 */

/**
 * Sanitize rendered README HTML, resolve relative repository links, and wrap
 * every table in its own horizontally scrollable container.
 *
 * Relative links are resolved against the fetched README's repository and ref,
 * not against the current site. The README URL is preferred because it carries
 * the exact ref (branch or tag) and directory of the fetched file.
 *
 * @param {string} html Rendered README HTML, from any supported converter.
 * @param {ReadmeLinkContext} [context] Repository/README metadata for links.
 * @returns {string} Sanitized, link-corrected HTML with table wrappers.
 */
export function prepareReadmeHtml(html, context = {}) {
    const sanitized = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });

    // The README is rendered on the client, after mount. Keep the function
    // safe for any server/test environment that imports this module directly.
    if (typeof document === 'undefined') return sanitized;

    const template = document.createElement('template');
    template.innerHTML = sanitized;

    resolveReadmeLinks(template.content, context);
    wrapReadmeTables(template.content);
    enhanceReadmeCodeBlocks(template.content);

    return template.innerHTML;
}

/**
 * @param {DocumentFragment} root
 */
function wrapReadmeTables(root) {
    const tables = root.querySelectorAll('table');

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
}

/**
 * @param {DocumentFragment} root
 * @param {ReadmeLinkContext} context
 */
function resolveReadmeLinks(root, context) {
    const source = getReadmeSource(context);
    if (!source) return;

    const repositoryRoot = buildRepositoryBase(source, false);
    const readmeDirectory = buildRepositoryBase(source, true);

    for (const anchor of root.querySelectorAll('a[href]')) {
        const href = anchor.getAttribute('href');
        if (!href) continue;

        const resolved = resolveReadmeHref(href, source, repositoryRoot, readmeDirectory);
        if (resolved) anchor.setAttribute('href', resolved);
    }
}

/**
 * @param {string} href
 * @param {ReturnType<typeof getReadmeSource>} source
 * @param {URL} repositoryRoot
 * @param {URL} readmeDirectory
 * @returns {string | null}
 */
function resolveReadmeHref(href, source, repositoryRoot, readmeDirectory) {
    const value = href.trim();

    // Keep anchors, protocol-relative URLs, and every absolute URL scheme
    // (http, https, mailto, tel, data, javascript, …) exactly as authored.
    if (!value || value.startsWith('#') || value.startsWith('//')) return null;
    if (ABSOLUTE_URL_SCHEME.test(value)) return null;

    let target;

    if (value.startsWith('/')) {
        const absolutePath = new URL(value, source.origin);

        // GitHub-rendered HTML already contains paths such as
        // /owner/repo/blob/main/file.md. Only add the origin; never prepend
        // the repository or ref again.
        if (isSameRepositoryPath(absolutePath, source)) return absolutePath.href;

        // Any other root-relative path is treated as repository-root relative.
        target = new URL(value.replace(/^\/+/, ''), repositoryRoot);
    } else if (value.startsWith('?')) {
        // A query-only link refers to the README page itself, not a repo file.
        return null;
    } else {
        // AGENTS.md, ./docs/x.md, ../README.md, encoded paths, queries, hashes.
        target = new URL(value, readmeDirectory);
    }

    if (target.protocol !== 'http:' && target.protocol !== 'https:') return null;

    return target.href;
}

/**
 * @param {URL} url
 * @param {NonNullable<ReturnType<typeof getReadmeSource>>} source
 */
function isSameRepositoryPath(url, source) {
    const segments = url.pathname.split('/').filter(Boolean);
    if (segments.length < 2) return false;

    return (
        safeDecode(segments[0]).toLowerCase() ===
            safeDecode(source.ownerSegments[0]).toLowerCase() &&
        safeDecode(segments[1]).toLowerCase() === safeDecode(source.repoSegments[0]).toLowerCase()
    );
}

/**
 * @param {NonNullable<ReturnType<typeof getReadmeSource>>} source
 * @param {boolean} includeDirectory
 */
function buildRepositoryBase(source, includeDirectory) {
    const parts = [
        ...source.ownerSegments,
        ...source.repoSegments,
        ...source.kindSegments,
        ...source.refSegments
    ];

    if (includeDirectory && source.directorySegments.length > 0) {
        parts.push(...source.directorySegments);
    }

    return new URL(`${source.origin}/${parts.join('/')}/`);
}

/**
 * Derive the repository, ref, and README directory from the URL the README was
 * fetched from. Falls back to the component metadata when the URL shape is not
 * recognised.
 *
 * @param {ReadmeLinkContext} context
 */
function getReadmeSource(context) {
    if (context.readmeUrl) {
        const parsed = parseReadmeUrl(context.readmeUrl, context);
        if (parsed) return parsed;
    }

    return sourceFromMetadata(context);
}

/**
 * @param {string} readmeUrl
 * @param {ReadmeLinkContext} context
 */
function parseReadmeUrl(readmeUrl, context) {
    let url;

    try {
        url = new URL(readmeUrl);
    } catch {
        return null;
    }

    const host = url.hostname.toLowerCase();
    const segments = url.pathname.split('/').filter(Boolean);
    if (segments.length < 3) return null;

    let origin;
    let restIndex;
    let kindSegments;

    if (host === 'raw.githubusercontent.com') {
        origin = 'https://github.com';
        restIndex = 2;
        kindSegments = ['blob'];
    } else if (host === 'github.com' || host === 'www.github.com') {
        if (!['blob', 'raw', 'tree', 'edit'].includes(segments[2])) return null;
        origin = 'https://github.com';
        restIndex = 3;
        kindSegments = ['blob'];
    } else if (host === 'codeberg.org') {
        if (!['raw', 'src', 'blob', 'tree'].includes(segments[2])) return null;
        origin = 'https://codeberg.org';

        // Codeberg raw/src URLs spell the ref kind explicitly:
        // /owner/repo/raw/branch/main/README.md, .../raw/tag/v1.0/..., etc.
        const refKind = segments[3];
        if (['branch', 'commit', 'tag'].includes(refKind)) {
            kindSegments = ['src', refKind];
            restIndex = 4;
        } else {
            kindSegments = ['src', 'branch'];
            restIndex = 3;
        }
    } else if (host === 'raw.codeberg.page') {
        origin = 'https://codeberg.org';
        const refKind = segments[2];
        if (['branch', 'commit', 'tag'].includes(refKind)) {
            kindSegments = ['src', refKind];
            restIndex = 3;
        } else {
            kindSegments = ['src', 'branch'];
            restIndex = 2;
        }
    } else {
        return null;
    }

    if (segments.length <= restIndex) return null;

    const rest = segments.slice(restIndex);
    const { refSegments, tail } = splitRef(rest, context);
    if (!refSegments.length) return null;

    return {
        origin,
        ownerSegments: [segments[0]],
        repoSegments: [segments[1]],
        kindSegments,
        refSegments,
        directorySegments: tail.slice(0, -1)
    };
}

/**
 * @param {string[]} segments
 * @param {ReadmeLinkContext} context
 */
function splitRef(segments, context) {
    const candidates = [context.branch, context.defaultBranch]
        .filter((candidate) => typeof candidate === 'string' && candidate.trim())
        .map((candidate) => candidate.trim().split('/').filter(Boolean))
        .sort((a, b) => b.length - a.length);

    for (const candidate of candidates) {
        if (candidate.length > segments.length) continue;

        const matches = candidate.every(
            (part, index) => safeDecode(part) === safeDecode(segments[index])
        );

        if (matches) {
            return {
                refSegments: segments.slice(0, candidate.length),
                tail: segments.slice(candidate.length)
            };
        }
    }

    // Without a known branch/tag, the first path segment after the repository
    // is the ref used by the raw URL (main, master, a tag, a commit, …).
    return {
        refSegments: [segments[0]],
        tail: segments.slice(1)
    };
}

/**
 * @param {ReadmeLinkContext} context
 */
function sourceFromMetadata(context) {
    const isCodeberg = context.provider === 'cb' || context.provider === 'codeberg';
    const owner = lastPathSegment(context.owner);
    const repo = lastPathSegment(context.repo);
    const branch = (context.branch || context.defaultBranch || '').trim();

    if (!owner || !repo || !branch) return null;

    return {
        origin: isCodeberg ? 'https://codeberg.org' : 'https://github.com',
        ownerSegments: [encodeURIComponent(owner)],
        repoSegments: [encodeURIComponent(repo)],
        kindSegments: isCodeberg ? ['src', 'branch'] : ['blob'],
        refSegments: branch.split('/').filter(Boolean).map(encodeURIComponent),
        directorySegments: []
    };
}

/** @param {string | undefined} value */
function lastPathSegment(value) {
    return typeof value === 'string' ? (value.split('/').filter(Boolean).pop() ?? '') : '';
}

/** @param {string} value */
function safeDecode(value) {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}
