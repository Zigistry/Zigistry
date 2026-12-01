import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { createLogger, defineConfig } from 'vite';

// @asciidoctor/core ships a *browser* build, but several Node built-ins are
// imported lazily inside try/catch guards so file access can no-op outside
// Node (see build/browser/index.js). Vite replaces those imports with an empty
// module and warns about each one. The warnings are expected and harmless for
// this package, so filter only them from the logger instead of globally
// silencing resolve warnings.
const ASCIIDOCTOR_BROWSER_BUILD = '@asciidoctor/core/build/browser/index.js';

function asciidoctorLogger() {
    const logger = createLogger();
    const warn = logger.warn;
    const warnOnce = logger.warnOnce;

    const isExpected = (msg) => {
        const text = String(msg);
        return (
            text.includes(ASCIIDOCTOR_BROWSER_BUILD) &&
            text.includes('has been externalized for browser compatibility')
        );
    };

    logger.warn = (msg, options) => {
        if (isExpected(msg)) return;
        warn(msg, options);
    };
    logger.warnOnce = (msg, options) => {
        if (isExpected(msg)) return;
        warnOnce(msg, options);
    };

    return logger;
}

// @asciidoctor/core computes DATA_DIR with
// `new URL('../../data', import.meta.url)`. The value is never read in the
// browser build (default CSS is shipped as JS modules), but Vite cannot resolve
// the directory at build time and warns. Adding the magic comment keeps the
// emitted expression exactly as it is today, with no runtime change.
function asciidoctorAssetUrl() {
    return {
        name: 'zigistry:asciidoctor-asset-url',
        enforce: 'pre',
        transform(code, id) {
            if (!id.includes(ASCIIDOCTOR_BROWSER_BUILD)) return;
            return code.replace(
                /new URL\((['"])\.\.\/\.\.\/data\1,\s*import\.meta\.url\)/g,
                (match, quote) =>
                    `new URL(/* @vite-ignore */ ${quote}../../data${quote}, import.meta.url)`
            );
        }
    };
}

// rst-compiler only imports `bundledLanguagesInfo` from the bare `shiki`
// entry, but that entry has dynamic imports for all ~240 bundled grammars.
// Those grammars become separate multi-hundred-KB chunks even though the app
// never passes a highlighter to rst-compiler. Alias the bare `shiki` import to
// a metadata-only module that keeps the language ids/names/aliases (used for
// code-block labels) without the grammar loaders.
const SHIKI_METADATA_ID = 'virtual:shiki-language-metadata';

function shikiLanguageMetadata() {
    const resolvedId = '\0' + SHIKI_METADATA_ID;
    return {
        name: 'zigistry:shiki-language-metadata',
        enforce: 'pre',
        resolveId(id) {
            if (id === 'shiki') return resolvedId;
        },
        async load(id) {
            if (id !== resolvedId) return;
            const { bundledLanguagesInfo } = await import('shiki/langs');
            const metadata = bundledLanguagesInfo.map(({ id, name, aliases }) => ({
                id,
                name,
                ...(aliases ? { aliases } : {})
            }));
            return `export const bundledLanguagesInfo = ${JSON.stringify(metadata)};`;
        }
    };
}

export default defineConfig({
    customLogger: asciidoctorLogger(),
    plugins: [asciidoctorAssetUrl(), shikiLanguageMetadata(), tailwindcss(), sveltekit()]
});
