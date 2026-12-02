import TimeAgo from 'javascript-time-ago';
import en from 'javascript-time-ago/locale/en';

import { get_the_actual_avatar_url, parseDate } from '$lib/api';

TimeAgo.addLocale(en);
const timeAgo = new TimeAgo('en-US');

export const PROFILE_PLACEHOLDER = '/profile-placeholder.png';

/** @param {unknown} provider */
export function isCodebergProvider(provider: unknown): boolean {
    return provider === 'cb' || provider === 'codeberg' || provider === 'Codeberg';
}

/** @param {unknown} ownerName */
export function cleanOwnerName(ownerName: unknown): string {
    if (typeof ownerName !== 'string') return '';

    return ownerName.includes('/') ? ownerName.split('/')[1] : ownerName;
}

/** @param {unknown} provider @param {unknown} avatar */
export function getCardAvatarSrc(provider: unknown, avatar: unknown): string {
    const url = get_the_actual_avatar_url(provider, /** @type {string} */ avatar);

    return url ? url + (isCodebergProvider(provider) ? '' : '?size=40') : PROFILE_PLACEHOLDER;
}

/** @param {unknown} value */
export function getUpdatedLabel(value: unknown): string | null {
    const date = parseDate(value);

    return date ? timeAgo.format(date) : null;
}

/** @param {unknown} value @returns {{ label: string, logo: string | null }} */
export function getLanguageInfo(value: unknown): { label: string; logo: string | null } {
    if (typeof value !== 'string' || value.trim() === '') {
        return { label: 'Unknown language', logo: null };
    }

    const logo =
        value === 'Zig'
            ? '/languages-logo/zig-logo.png'
            : `/languages-logo/${encodeURIComponent(value.toLowerCase())}-logo.png`;

    return { label: value, logo };
}

export interface ProjectLinkContext {
    typeOfCard?: string;
    provider?: unknown;
    ownerName?: unknown;
    repoName?: unknown;
}

/** @param {ProjectLinkContext} context */
export function getProjectLinks(context: ProjectLinkContext) {
    const codeberg = isCodebergProvider(context.provider);
    const provider = codeberg ? 'codeberg' : 'github';
    const providerName = codeberg ? 'Codeberg' : 'GitHub';
    const owner = cleanOwnerName(context.ownerName);
    const repo = typeof context.repoName === 'string' ? context.repoName : '';

    const profileHref = `/profiles/${provider}/${owner}`;

    let detailHref = '#';
    let detailLabel = 'View';

    if (context.typeOfCard === 'packages-display') {
        detailHref = `/packages/${provider}/${owner}/${repo}`;
        detailLabel = 'View Package';
    } else if (context.typeOfCard === 'program-display') {
        detailHref = `/programs/${provider}/${owner}/${repo}`;
        detailLabel = 'View Program';
    } else if (context.typeOfCard === 'special-display') {
        const base = codeberg ? 'https://codeberg.org/' : 'https://github.com/';
        detailHref = `${base}${owner}/${repo}`;
        detailLabel = codeberg ? 'View on Codeberg' : 'View on GitHub';
    }

    const documentationUrl =
        owner && repo ? `https://zigref.dev/${codeberg ? 'cb' : 'gh'}/${owner}/${repo}` : '';

    return {
        codeberg,
        provider,
        providerName,
        owner,
        profileHref,
        detailHref,
        detailLabel,
        documentationUrl
    };
}
