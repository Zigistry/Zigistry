/**
 * Enhance rendered README code blocks:
 *
 * - Give every `<pre>` a compact toolbar with the language label and a copy
 *   button.
 * - Apply a small, dependency-free GitHub-style tokenizer for the languages
 *   that appear in README fenced code blocks.
 *
 * The module deliberately works on the DOM *after* DOMPurify has sanitized the
 * README, so none of this markup can be influenced by the README source.
 */

import { mount } from 'svelte';
import { Check, Copy } from '@lucide/svelte';

/** Wrapper around a README `<pre>` block. Keep in sync with `layout.css`. */
export const README_CODE_BLOCK_CLASS = 'readme-code-block';

/** Marks the copy button so the component can use event delegation. */
export const README_COPY_BUTTON_ATTR = 'data-readme-copy';

/**
 * @param {DocumentFragment | Element} root
 */
export function enhanceReadmeCodeBlocks(root) {
    for (const pre of root.querySelectorAll('pre')) {
        if (pre.closest(`.${README_CODE_BLOCK_CLASS}`)) continue;

        const code = pre.querySelector('code') ?? pre;
        const language = detectLanguage(pre, code);

        // Existing highlighters may have produced spans already. Keep their
        // markup (and therefore their colors) and only add the toolbar.
        if (!code.children.length) {
            const source = code.textContent ?? '';
            const config = language ? getLanguageConfig(language) : null;
            if (config) code.innerHTML = highlight(source, config);
        }

        const wrapper = document.createElement('div');
        wrapper.className = README_CODE_BLOCK_CLASS;

        const toolbar = document.createElement('div');
        toolbar.className = 'readme-code-toolbar';

        const label = document.createElement('span');
        label.className = 'readme-code-language';
        label.textContent = languageLabel(language);

        toolbar.append(label, createCopyButton());
        wrapper.append(toolbar);

        pre.parentNode?.insertBefore(wrapper, pre);
        wrapper.append(pre);
    }
}

function createCopyButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'readme-copy-button';
    button.setAttribute(README_COPY_BUTTON_ATTR, '');
    button.setAttribute('aria-label', 'Copy code');
    button.setAttribute('title', 'Copy code');

    mountIcon(Copy, button, 'readme-copy-icon');
    mountIcon(Check, button, 'readme-check-icon');

    const status = document.createElement('span');
    status.className = 'readme-copy-status';
    status.setAttribute('aria-live', 'polite');
    button.append(status);

    return button;
}

/**
 * Mount a Lucide icon component into `target`.
 *
 * The enhanced README is serialized back to HTML before Svelte injects it with
 * `{@html}`, so the mounted SVG is intentionally used as static markup.
 *
 * @param {import('svelte').Component} icon
 * @param {HTMLElement} target
 * @param {string} className
 */
function mountIcon(icon, target, className) {
    mount(icon, {
        target,
        props: {
            class: className,
            'aria-hidden': 'true',
            focusable: 'false'
        }
    });
}

/** @param {Element} pre @param {Element} code */
function detectLanguage(pre, code) {
    const candidates = [
        code.getAttribute('data-lang'),
        code.getAttribute('data-language'),
        pre.getAttribute('data-lang'),
        pre.getAttribute('data-language')
    ];

    for (const element of [code, pre]) {
        for (const className of element.classList) {
            const match = /^(?:language|lang|src|highlight)-(.+)$/i.exec(className);
            if (match) candidates.push(match[1]);
        }
    }

    for (const candidate of candidates) {
        const language = normalizeLanguage(candidate);
        if (language) return language;
    }

    return null;
}

/** @param {string | null | undefined} value */
function normalizeLanguage(value) {
    const token = (value ?? '').trim().toLowerCase();
    if (!token) return null;
    return LANGUAGE_ALIASES[token] ?? token;
}

/** @param {string | null} language */
function languageLabel(language) {
    if (!language) return 'Code';
    return LANGUAGES[language]?.label ?? language;
}

/**
 * @param {string} source
 * @param {ReturnType<typeof getLanguageConfig>} config
 */
function highlight(source, config) {
    if (!config) return escapeHtml(source);
    if (config.highlight) return config.highlight(source);

    let out = '';
    let i = 0;
    let declarationPending = false;
    let previousSignificant = '';

    while (i < source.length) {
        const rest = source.slice(i);

        // Block comments.
        const block = config.blockComments.find(([open]) => rest.startsWith(open));
        if (block) {
            const end = source.indexOf(block[1], i + block[0].length);
            const stop = end === -1 ? source.length : end + block[1].length;
            out += span('tok-comment', source.slice(i, stop));
            i = stop;
            declarationPending = false;
            continue;
        }

        // Line comments.
        const line = config.lineComments.find((marker) => rest.startsWith(marker));
        if (line) {
            const end = source.indexOf('\n', i);
            const stop = end === -1 ? source.length : end;
            out += span('tok-comment', source.slice(i, stop));
            i = stop;
            continue;
        }

        // Strings, including Python triple quotes and JS template literals.
        const quote = pickQuote(rest);
        if (quote) {
            const stop = scanString(source, i, quote);
            if (stop !== -1) {
                const value = source.slice(i, stop);
                const property = config.propertyKeys && nextNonSpace(source, stop) === ':';
                out += span(property ? 'tok-property' : 'tok-string', value);
                i = stop;
                declarationPending = false;
                previousSignificant = 'string';
                continue;
            }
        }

        // Numbers.
        const number =
            /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:[uif]\d*)?)/.exec(
                rest
            );
        if (number) {
            out += span('tok-number', number[0]);
            i += number[0].length;
            declarationPending = false;
            previousSignificant = 'number';
            continue;
        }

        // Identifiers, keywords, and declared names. Allow Zig's `@builtin`
        // form and the `$`/`_` prefixes used by JS and shell.
        const word = /^[@$A-Za-z_][\w$]*/.exec(rest);
        if (word) {
            const value = word[0];
            const lower = value.toLowerCase();
            const next = nextNonSpace(source, i + value.length);
            let tokenClass = null;

            if (config.keywords.has(lower)) {
                tokenClass = 'tok-keyword';
                declarationPending = DECLARATION_KEYWORDS.has(lower);
            } else if (config.constants.has(lower)) {
                tokenClass = 'tok-constant';
                declarationPending = false;
            } else if (config.types.has(lower)) {
                tokenClass = 'tok-type';
                declarationPending = false;
            } else if (config.builtins.has(lower) || value.startsWith('@')) {
                tokenClass = 'tok-builtin';
                declarationPending = false;
            } else if (config.propertyKeys && next === ':') {
                tokenClass = 'tok-property';
                declarationPending = false;
            } else if (declarationPending) {
                tokenClass = 'tok-variable';
                declarationPending = false;
            } else if (next === '(') {
                tokenClass = 'tok-function';
                declarationPending = false;
            } else if (previousSignificant === '.') {
                tokenClass = 'tok-property';
                declarationPending = false;
            } else if (/^[A-Z][A-Za-z0-9_]*$/.test(value) && config.typeNames) {
                tokenClass = 'tok-type';
                declarationPending = false;
            } else if (/^[A-Z][A-Z0-9_]*$/.test(value)) {
                tokenClass = 'tok-constant';
                declarationPending = false;
            } else {
                declarationPending = false;
            }

            out += span(tokenClass, value);
            i += value.length;
            previousSignificant = value;
            continue;
        }

        // Operators.
        const operator = /^[+\-*/%=<>!&|^~?:]+/.exec(rest);
        if (operator) {
            out += span('tok-operator', operator[0]);
            i += operator[0].length;
            declarationPending = false;
            previousSignificant = operator[0];
            continue;
        }

        // Whitespace and punctuation are preserved byte-for-byte.
        out += escapeHtml(source[i]);
        if (!/\s/.test(source[i])) previousSignificant = source[i];
        declarationPending = false;
        i += 1;
    }

    return out;
}

const DECLARATION_KEYWORDS = new Set([
    'const',
    'var',
    'let',
    'fn',
    'func',
    'def',
    'class',
    'struct',
    'enum',
    'union',
    'interface',
    'type',
    'trait',
    'impl',
    'function',
    'parameter',
    'static',
    'private',
    'public',
    'protected'
]);

const QUOTES = ['"""', "'''", '`', '"', "'"];

/** @param {string} rest */
function pickQuote(rest) {
    return QUOTES.find((quote) => rest.startsWith(quote)) ?? null;
}

/** @param {string} source @param {number} start @param {string} quote */
function scanString(source, start, quote) {
    let i = start + quote.length;

    while (i < source.length) {
        if (source[i] === '\\') {
            i += 2;
            continue;
        }

        if (source.startsWith(quote, i)) return i + quote.length;

        // Single-line strings should not swallow the rest of the block.
        if (quote.length === 1 && source[i] === '\n') return -1;

        i += 1;
    }

    return -1;
}

/** @param {string} source @param {number} start */
function nextNonSpace(source, start) {
    let i = start;
    while (i < source.length && /\s/.test(source[i])) i += 1;
    return source[i] ?? '';
}

/** @param {string} className @param {string} value */
function span(className, value) {
    if (!className) return escapeHtml(value);
    return `<span class="${className}">${escapeHtml(value)}</span>`;
}

const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

/** @param {string} value */
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

/**
 * Markup languages need tag/attribute-aware coloring; the generic tokenizer
 * would only see operators and strings.
 *
 * @param {string} source
 */
function highlightMarkup(source) {
    let out = '';
    let i = 0;
    let inTag = false;

    while (i < source.length) {
        if (source.startsWith('<!--', i)) {
            const end = source.indexOf('-->', i + 4);
            const stop = end === -1 ? source.length : end + 3;
            out += span('tok-comment', source.slice(i, stop));
            i = stop;
            continue;
        }

        const char = source[i];

        if (!inTag) {
            if (char === '<') {
                const tag = /^<\/?[A-Za-z][\w:-]*/.exec(source.slice(i));
                if (tag) {
                    out += span('tok-tag', tag[0]);
                    i += tag[0].length;
                    inTag = true;
                    continue;
                }
            }

            const next = source.indexOf('<', i);
            const stop = next === -1 ? source.length : next;
            out += escapeHtml(source.slice(i, stop));
            i = stop;
            continue;
        }

        if (char === '>') {
            out += span('tok-operator', char);
            i += 1;
            inTag = false;
            continue;
        }

        if (char === '/' && source[i + 1] === '>') {
            out += span('tok-operator', '/>');
            i += 2;
            inTag = false;
            continue;
        }

        if (char === '"' || char === "'") {
            const stop = scanString(source, i, char);
            if (stop !== -1) {
                out += span('tok-string', source.slice(i, stop));
                i = stop;
                continue;
            }
        }

        if (char === '=') {
            out += span('tok-operator', char);
            i += 1;
            continue;
        }

        const attribute = /^[A-Za-z_:][\w:.-]*/.exec(source.slice(i));
        if (attribute) {
            out += span('tok-attr', attribute[0]);
            i += attribute[0].length;
            continue;
        }

        out += escapeHtml(char);
        i += 1;
    }

    return out;
}

/** @param {string} words */
const words = (value) => new Set(value.trim().split(/\s+/));

/**
 * @typedef {Object} LanguageConfig
 * @property {string} label
 * @property {Set<string>} keywords
 * @property {Set<string>} types
 * @property {Set<string>} builtins
 * @property {Set<string>} constants
 * @property {string[]} lineComments
 * @property {Array<[string, string]>} blockComments
 * @property {boolean} [propertyKeys]
 * @property {boolean} [typeNames]
 * @property {(source: string) => string} [highlight]
 */

/** @type {Record<string, LanguageConfig>} */
const LANGUAGES = {};

function define(id, label, options) {
    LANGUAGES[id] = {
        label,
        keywords: new Set(),
        types: new Set(),
        builtins: new Set(),
        constants: words('true false null undefined nil none'),
        lineComments: [],
        blockComments: [['/*', '*/']],
        ...options
    };
}

const C_KEYWORDS =
    'auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while';
const C_TYPES =
    'bool char double float int long short signed unsigned void size_t ssize_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t intptr_t uintptr_t';
const JS_KEYWORDS =
    'async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new of return set static super switch this throw try typeof var void while with yield';
const JS_TYPES =
    'any bigint boolean never number object string symbol unknown void undefined interface type';
const JS_BUILTINS =
    'Array BigInt Boolean Date Error Function JSON Map Math Number Object Promise Proxy Reflect RegExp Set String Symbol WeakMap WeakSet console document globalThis window';
const RUST_KEYWORDS =
    'as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while';
const RUST_TYPES =
    'bool char f32 f64 i8 i16 i32 i64 i128 isize str u8 u16 u32 u64 u128 usize String Vec Option Result Box';
const GO_KEYWORDS =
    'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var';
const GO_TYPES =
    'bool byte complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr any';
const PY_KEYWORDS =
    'and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield';
const PY_BUILTINS =
    'abs all any bool bytes callable chr dict dir enumerate filter float format frozenset getattr hasattr hash hex input int isinstance iter len list map max min next object open ord print range repr reversed round set slice sorted str sum super tuple type zip';
const JAVA_KEYWORDS =
    'abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try volatile while var record sealed permits';
const JAVA_TYPES =
    'boolean byte char double float int long short void String Object Integer Long Double Float Boolean Character List Map Set Optional';
const SHELL_KEYWORDS =
    'if then else elif fi for while until do done case esac function select time in break continue return exit local export readonly declare typeset unset shift source alias';
const SQL_KEYWORDS =
    'select from where insert into update delete create alter drop table view index join inner left right outer full cross on group by order having limit offset union all distinct as and or not null is in like between exists case when then else end values set primary key foreign references default constraint';
const DOCKER_KEYWORDS =
    'from run cmd label maintainer expose env add copy entrypoint volume user workdir arg onbuild stopsignal healthcheck shell as';

define('zig', 'Zig', {
    lineComments: ['//'],
    keywords: words(
        'const var fn pub export test comptime inline noinline extern packed struct enum union error opaque async await suspend resume defer errdefer try catch return if else while for switch break continue unreachable and or orelse usingnamespace threadlocal align linksection callconv anytype anyframe'
    ),
    types: words(
        'bool void noreturn type anyerror comptime_int comptime_float usize isize u0 u1 u2 u3 u4 u5 u6 u7 u8 u16 u32 u64 u128 u256 i0 i1 i2 i3 i4 i5 i6 i7 i8 i16 i32 i64 i128 i256 f16 f32 f64 f80 f128 c_char c_short c_ushort c_int c_uint c_long c_ulong c_longlong c_ulonglong c_longdouble'
    ),
    builtins: words(
        '@import @as @intCast @intFromEnum @enumFromInt @ptrCast @alignCast @bitCast @floatCast @floatFromInt @intFromFloat @intFromBool @boolFromInt @sizeOf @alignOf @typeOf @typeInfo @This @field @fieldParentPtr @hasField @hasDecl @embedFile @compileError @compileLog @errorName @errorReturnTrace @panic @trap @breakpoint @returnAddress @frameAddress @setRuntimeSafety @setEvalBranchQuota @call @spawn @select @atomicLoad @atomicStore @atomicRmw @cmpxchgStrong @cmpxchgWeak @memcpy @memset @prefetch @reduce @shuffle @splat @Vector @volatileCast @constCast @ptrFromInt @intFromPtr @extern @export @cImport @cInclude'
    ),
    constants: words('true false null undefined'),
    typeNames: true
});

define('javascript', 'JavaScript', {
    lineComments: ['//'],
    keywords: words(JS_KEYWORDS),
    types: words(JS_TYPES),
    builtins: words(JS_BUILTINS),
    constants: words('true false null undefined NaN Infinity'),
    typeNames: true
});

define('typescript', 'TypeScript', {
    lineComments: ['//'],
    keywords: words(
        `${JS_KEYWORDS} abstract declare enum implements interface keyof namespace readonly satisfies`
    ),
    types: words(`${JS_TYPES} Record Partial Required Readonly Pick Omit Exclude Extract`),
    builtins: words(JS_BUILTINS),
    constants: words('true false null undefined NaN Infinity'),
    typeNames: true
});

define('rust', 'Rust', {
    lineComments: ['//'],
    keywords: words(RUST_KEYWORDS),
    types: words(RUST_TYPES),
    builtins: words(
        'println print format vec panic assert assert_eq dbg todo unimplemented unreachable'
    ),
    constants: words('true false None Some Ok Err'),
    typeNames: true
});

define('go', 'Go', {
    lineComments: ['//'],
    keywords: words(GO_KEYWORDS),
    types: words(GO_TYPES),
    builtins: words(
        'append cap clear close complex copy delete imag len make max min new panic print println real recover'
    ),
    constants: words('true false nil iota'),
    typeNames: true
});

define('python', 'Python', {
    lineComments: ['#'],
    keywords: words(PY_KEYWORDS),
    builtins: words(PY_BUILTINS),
    constants: words('True False None NotImplemented Ellipsis'),
    blockComments: [],
    typeNames: true
});

define('c', 'C', {
    lineComments: ['//'],
    keywords: words(C_KEYWORDS),
    types: words(C_TYPES),
    builtins: words(
        'printf fprintf sprintf snprintf scanf malloc calloc realloc free memcpy memset strlen strcmp strcpy fopen fclose'
    ),
    constants: words('NULL true false'),
    typeNames: true
});

define('cpp', 'C++', {
    lineComments: ['//'],
    keywords: words(
        `${C_KEYWORDS} alignas alignof and and_eq asm bitand bitor bool catch char16_t char32_t char8_t class compl constexpr const_cast decltype delete dynamic_cast explicit export false friend mutable namespace new noexcept not not_eq nullptr operator or or_eq private protected public reinterpret_cast static_assert static_cast template this thread_local throw true try typeid typename using virtual wchar_t xor xor_eq`
    ),
    types: words(
        `${C_TYPES} std string vector unordered_map map set unique_ptr shared_ptr optional variant`
    ),
    builtins: words('std cout cin cerr endl move forward make_unique make_shared'),
    constants: words('nullptr true false NULL'),
    typeNames: true
});

define('java', 'Java', {
    lineComments: ['//'],
    keywords: words(JAVA_KEYWORDS),
    types: words(JAVA_TYPES),
    builtins: words('System out println printf String valueOf parseInt'),
    constants: words('true false null'),
    typeNames: true
});

define('kotlin', 'Kotlin', {
    lineComments: ['//'],
    keywords: words(
        'as break class continue do else false for fun if in interface is null object package return super this throw true try typealias typeof val var when while by catch constructor delegate dynamic field file finally get import init param property receiver set setparam where'
    ),
    types: words(
        'Any Boolean Byte Char Double Float Int Long Nothing Short String Unit List Map Set Array'
    ),
    builtins: words('println print listOf mapOf setOf mutableListOf require check error'),
    constants: words('true false null'),
    typeNames: true
});

define('csharp', 'C#', {
    lineComments: ['//'],
    keywords: words(
        `${JAVA_KEYWORDS} add alias ascending async await by descending dynamic equals from get global group into join let nameof on orderby partial remove select set value var yield`
    ),
    types: words(
        `${JAVA_TYPES} decimal byte sbyte uint ulong ushort Task IEnumerable IList IDictionary`
    ),
    builtins: words('Console WriteLine ReadLine'),
    constants: words('true false null'),
    typeNames: true
});

define('swift', 'Swift', {
    lineComments: ['//'],
    keywords: words(
        'associatedtype class deinit enum extension fileprivate func import init inout internal let open operator private protocol public rethrows static struct subscript typealias var break case continue default defer do else fallthrough for guard if in repeat return switch where while as Any catch false is nil super self Self throw throws true try'
    ),
    types: words(
        'Bool Int Double Float String Character Array Dictionary Set Optional Result Error'
    ),
    builtins: words('print dump fatalError assert precondition'),
    constants: words('true false nil'),
    typeNames: true
});

define('dart', 'Dart', {
    lineComments: ['//'],
    keywords: words(
        'abstract as assert async await break case catch class const continue covariant default deferred do dynamic else enum export extends extension external factory false final finally for Function get hide if implements import in interface is late library mixin new null on operator part required rethrow return set show static super switch sync this throw true try typedef var void while with yield'
    ),
    types: words('bool int double num String List Map Set Future Stream Object dynamic void'),
    builtins: words('print debugPrint'),
    constants: words('true false null'),
    typeNames: true
});

define('ruby', 'Ruby', {
    lineComments: ['#'],
    keywords: words(
        'alias and begin break case class def defined do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield'
    ),
    builtins: words(
        'puts print p require require_relative attr_accessor attr_reader attr_writer include extend prepend raise lambda proc loop'
    ),
    constants: words('true false nil'),
    blockComments: [],
    typeNames: true
});

define('php', 'PHP', {
    lineComments: ['//', '#'],
    keywords: words(
        'abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile eval exit extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield'
    ),
    types: words(
        'bool int float string array object mixed void never null iterable callable self parent static'
    ),
    builtins: words(
        'count strlen array_map array_filter array_merge in_array explode implode sprintf printf var_dump print_r'
    ),
    constants: words('true false null TRUE FALSE NULL'),
    typeNames: true
});

define('bash', 'Shell', {
    lineComments: ['#'],
    keywords: words(SHELL_KEYWORDS),
    builtins: words(
        'echo printf read cd pwd ls cp mv rm mkdir rmdir touch cat grep sed awk find xargs curl wget git sudo chmod chown export env'
    ),
    constants: words('true false'),
    blockComments: []
});

define('powershell', 'PowerShell', {
    lineComments: ['#'],
    keywords: words(
        'begin break catch class continue data define do dynamicparam else elseif end exit filter finally for foreach from function if in param process return switch throw trap try until using var while workflow'
    ),
    builtins: words(
        'Write-Host Write-Output Get-Item Get-ChildItem Set-Item Remove-Item New-Item Copy-Item Move-Item Test-Path Select-Object Where-Object ForEach-Object'
    ),
    constants: words('$true $false $null'),
    blockComments: [['<#', '#>']]
});

define('sql', 'SQL', {
    lineComments: ['--'],
    keywords: words(SQL_KEYWORDS),
    types: words(
        'int integer bigint smallint tinyint decimal numeric float real char varchar text date datetime timestamp boolean json jsonb uuid serial bigserial'
    ),
    builtins: words('count sum avg min max coalesce cast now current_timestamp'),
    constants: words('true false null'),
    blockComments: [['/*', '*/']]
});

define('json', 'JSON', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false null'),
    lineComments: [],
    blockComments: [],
    propertyKeys: true
});

define('jsonc', 'JSON', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false null'),
    lineComments: ['//'],
    blockComments: [['/*', '*/']],
    propertyKeys: true
});

define('yaml', 'YAML', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false null yes no on off ~'),
    lineComments: ['#'],
    blockComments: [],
    propertyKeys: true
});

define('toml', 'TOML', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false'),
    lineComments: ['#'],
    blockComments: [],
    propertyKeys: true
});

define('ini', 'INI', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false yes no on off'),
    lineComments: [';', '#'],
    blockComments: [],
    propertyKeys: true
});

define('dockerfile', 'Dockerfile', {
    lineComments: ['#'],
    keywords: words(DOCKER_KEYWORDS),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false'),
    blockComments: []
});

define('makefile', 'Makefile', {
    lineComments: ['#'],
    keywords: words(
        'include define endef ifeq ifneq ifdef ifndef else endif export unexport override'
    ),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false'),
    blockComments: []
});

define('lua', 'Lua', {
    lineComments: ['--'],
    keywords: words(
        'and break do else elseif end false for function goto if in local nil not or repeat return then true until while'
    ),
    types: new Set(),
    builtins: words('print pairs ipairs require type tostring tonumber table string math io os'),
    constants: words('true false nil'),
    blockComments: [['--[[', ']]']]
});

define('perl', 'Perl', {
    lineComments: ['#'],
    keywords: words(
        'my our local sub use package require if elsif else unless while for foreach do last next redo return and or not eq ne lt gt le ge cmp'
    ),
    builtins: words(
        'print say warn die open close chomp chop split join map grep sort keys values push pop shift unshift'
    ),
    constants: words('true false undef'),
    blockComments: []
});

define('haskell', 'Haskell', {
    lineComments: ['--'],
    keywords: words(
        'case class data default deriving do else if import in infix infixl infixr instance let module newtype of then type where qualified as hiding'
    ),
    types: words('Bool Char Double Either Float Int Integer IO List Maybe Ordering String'),
    builtins: words('map filter foldl foldr fmap pure return print putStrLn getLine show read'),
    constants: words('True False Nothing Just'),
    blockComments: [['{-', '-}']]
});

define('elixir', 'Elixir', {
    lineComments: ['#'],
    keywords: words(
        'after and case catch cond def defmodule defp defstruct do else end fn for if import in not or quote raise receive require rescue try unless unquote use when with'
    ),
    builtins: words('IO.puts IO.inspect Enum.map Enum.filter Enum.reduce String.length Kernel'),
    constants: words('true false nil'),
    blockComments: []
});

define('nix', 'Nix', {
    lineComments: ['#'],
    keywords: words('assert else if in inherit let or then with rec'),
    builtins: words('import map filter foldl builtins derivation mkDerivation'),
    constants: words('true false null'),
    blockComments: [['/*', '*/']]
});

define('hcl', 'HCL', {
    lineComments: ['#', '//'],
    keywords: words('module resource variable output provider locals data terraform for in if'),
    builtins: words('file templatefile jsonencode yamlencode'),
    constants: words('true false null'),
    blockComments: [['/*', '*/']],
    propertyKeys: true
});

define('css', 'CSS', {
    keywords: new Set(),
    types: new Set(),
    builtins: words('@media @supports @import @keyframes @font-face @layer @container'),
    constants: words('inherit initial unset revert transparent currentColor'),
    lineComments: [],
    blockComments: [['/*', '*/']],
    propertyKeys: true
});

define('html', 'HTML', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false'),
    lineComments: [],
    blockComments: [['<!--', '-->']],
    highlight: highlightMarkup
});

define('markdown', 'Markdown', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: words('true false'),
    lineComments: [],
    blockComments: [],
    highlight: (source) => escapeHtml(source)
});

define('plaintext', 'Text', {
    keywords: new Set(),
    types: new Set(),
    builtins: new Set(),
    constants: new Set(),
    lineComments: [],
    blockComments: [],
    highlight: (source) => escapeHtml(source)
});

const LANGUAGE_ALIASES = {
    js: 'javascript',
    mjs: 'javascript',
    cjs: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    zon: 'zig',
    rs: 'rust',
    py: 'python',
    python3: 'python',
    golang: 'go',
    h: 'c',
    cc: 'cpp',
    cxx: 'cpp',
    'c++': 'cpp',
    hpp: 'cpp',
    hxx: 'cpp',
    cs: 'csharp',
    'c#': 'csharp',
    kt: 'kotlin',
    rb: 'ruby',
    sh: 'bash',
    shell: 'bash',
    zsh: 'bash',
    fish: 'bash',
    console: 'bash',
    ps1: 'powershell',
    pwsh: 'powershell',
    yml: 'yaml',
    md: 'markdown',
    mysql: 'sql',
    postgresql: 'sql',
    psql: 'sql',
    sqlite: 'sql',
    docker: 'dockerfile',
    make: 'makefile',
    hs: 'haskell',
    ex: 'elixir',
    exs: 'elixir',
    tf: 'hcl',
    terraform: 'hcl',
    scss: 'css',
    less: 'css',
    svg: 'html',
    xml: 'html',
    xhtml: 'html',
    text: 'plaintext',
    txt: 'plaintext'
};

/** @param {string} language */
function getLanguageConfig(language) {
    return LANGUAGES[language] ?? null;
}

/** @type {WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>} */
const copy_button_timeouts = new WeakMap();

/**
 * Handle a click anywhere in the document for README copy buttons. The README
 * markup is injected after mount, so the package page delegates clicks here.
 *
 * @param {MouseEvent} event
 */
export async function copyReadmeCodeFromEvent(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest(`[${README_COPY_BUTTON_ATTR}]`);
    if (!(button instanceof HTMLButtonElement)) return;

    const block = button.closest(`.${README_CODE_BLOCK_CLASS}`);
    const code = block?.querySelector('pre code, pre');
    if (!code) return;

    try {
        // `textContent` is the original source even after highlighting: token
        // spans contain the same characters and nothing else.
        await navigator.clipboard.writeText(code.textContent ?? '');
        setCopyButtonState(button, 'Copied', true);
    } catch (error) {
        console.error('Could not copy code:', error);
        setCopyButtonState(button, 'Copy failed', false);
    }
}

/**
 * @param {HTMLButtonElement} button
 * @param {string} message
 * @param {boolean} success
 */
function setCopyButtonState(button, message, success) {
    const status = button.querySelector('.readme-copy-status');

    button.classList.toggle('is-copied', success);
    button.classList.toggle('is-copy-error', !success);
    button.setAttribute('aria-label', success ? 'Copied' : 'Copy code');
    button.setAttribute('title', success ? 'Copied' : message);
    if (status) status.textContent = message;

    clearTimeout(copy_button_timeouts.get(button));
    copy_button_timeouts.set(
        button,
        setTimeout(() => {
            button.classList.remove('is-copied', 'is-copy-error');
            button.setAttribute('aria-label', 'Copy code');
            button.setAttribute('title', 'Copy code');
            if (status) status.textContent = '';
        }, 2000)
    );
}
