import { marked } from 'marked';

/**
 * README formats supported by the package page. Most READMEs are Markdown, so
 * the heavier converters are imported on demand to keep them out of the initial
 * package page chunk.
 */
const README_EXTENSION_MAP = [
    ['.adoc', 'asciidoc'],
    ['.asciidoc', 'asciidoc'],
    ['.asc', 'asciidoc'],
    ['.rst', 'rst'],
    ['.org', 'org'],
    ['.textile', 'textile'],
    ['.rdoc', 'rdoc'],
    ['.creole', 'creole'],
    ['.mediawiki', 'mediawiki'],
    ['.wiki', 'mediawiki'],
    ['.pod', 'pod']
];

/**
 * @param {string} url
 * @returns {string}
 */
export function getReadmeFormat(url) {
    const path = new URL(url).pathname.toLowerCase();

    for (const [ext, format] of README_EXTENSION_MAP) {
        if (path.endsWith(ext)) return format;
    }

    return 'markdown';
}

/**
 * @param {string} content
 * @param {string} format
 * @returns {Promise<string>}
 */
export async function renderReadme(content, format) {
    switch (format) {
        case 'asciidoc': {
            const { convert } = await import('asciidoctor');
            return convert(content);
        }
        case 'rst': {
            const { RstToHtmlCompiler } = await import('rst-compiler');
            const rstCompiler = new RstToHtmlCompiler();
            const parseResult = rstCompiler.parse(content);
            const result = rstCompiler.generate({
                basePath: '/',
                currentDocPath: 'readme',
                docs: [{ docPath: 'readme', parserOutput: parseResult }]
            });
            return result.body;
        }
        case 'org': {
            const { default: orgPkg } = await import('org');
            const { Parser: OrgParser, ConverterHTML: OrgConverterHTML } = orgPkg;
            const doc = new OrgParser().parse(content);
            const htmlDoc = doc.convert(OrgConverterHTML, {
                headerOffset: 1,
                exportFromLineNumber: false,
                suppressSubScriptHandling: false,
                suppressAutoLink: false
            });
            return htmlDoc.toString();
        }
        case 'textile': {
            const { default: textile } = await import('textile-js');
            return textile(content);
        }
        default:
            return marked(content).toString();
    }
}
