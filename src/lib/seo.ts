/**
 * Small, dependency-free helpers for page metadata.
 *
 * They are intentionally shared by the package, program, and profile routes so
 * dynamic pages keep a consistent title/description shape and never exceed the
 * length search engines are comfortable showing.
 */

export const SITE_URL = 'https://zigistry.dev';

/** Turn a root-relative path into an absolute URL on the canonical domain. */
export function absoluteUrl(path = '/'): string {
    return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Collapse whitespace and cut long text at a word boundary. */
export function truncate(text: string, maxLength: number): string {
    const normalized = String(text ?? '')
        .replace(/\s+/g, ' ')
        .trim();

    if (normalized.length <= maxLength) return normalized;

    const limit = Math.max(maxLength - 1, 1);
    const hardCut = normalized.slice(0, limit);
    const lastSpace = hardCut.lastIndexOf(' ');
    const cut = lastSpace >= Math.floor(limit * 0.55) ? hardCut.slice(0, lastSpace) : hardCut;

    return `${cut.trimEnd()}…`;
}

export interface ProjectSeoInput {
    kind: 'package' | 'program';
    owner?: string | null;
    repo?: string | null;
    provider?: string | null;
    description?: string | null;
    version?: string | null;
}

export interface ProjectSeo {
    title: string;
    description: string;
    projectPath: string;
    providerLabel: string;
}

function clean(value: string | null | undefined): string {
    return String(value ?? '')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Build a unique title and description for a package or program page from the
 * registry data. Version pages get the version in both fields, so they never
 * share metadata with the branch page.
 */
export function buildProjectSeo(input: ProjectSeoInput): ProjectSeo {
    const owner = clean(input.owner) || 'unknown';
    const repo = clean(input.repo) || 'unknown';
    const provider = clean(input.provider) || 'GitHub';
    const version = clean(input.version);
    const isPackage = input.kind === 'package';
    const label = isPackage ? 'Zig Package' : 'Zig Program';
    const lowerLabel = isPackage ? 'Zig package' : 'Zig program';
    const projectPath = `${owner}/${repo}`;
    const versionPart = version ? ` ${version}` : '';

    const titleSuffix = version
        ? ` – ${label} Version | Zigistry`
        : ` – ${label} Releases & Docs | Zigistry`;
    const titleRoom = Math.max(60 - titleSuffix.length - 1, 20);
    const title = `${truncate(`${projectPath}${versionPart}`, titleRoom)}${titleSuffix}`;

    const lead = version
        ? `${lowerLabel} ${projectPath} version ${version} on ${provider}, indexed by Zigistry.`
        : `${lowerLabel} ${projectPath} on ${provider}, indexed by Zigistry.`;
    const detail = clean(input.description);
    const tail = version
        ? 'See release details, dependencies, minimum Zig version, stars, and documentation.'
        : 'View releases, dependencies, minimum Zig version, stars, and documentation.';

    return {
        title,
        description: truncate(`${lead}${detail ? ` ${detail}` : ''} ${tail}`, 158),
        projectPath,
        providerLabel: provider
    };
}
