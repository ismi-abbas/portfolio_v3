import latte from '@shikijs/themes/catppuccin-latte';
import mocha from '@shikijs/themes/catppuccin-mocha';
import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

// Explicit imports keep the Worker bundle limited to EmDash's language picker.
const grammars = {
  astro: () => import('@shikijs/langs/astro'),
  bash: () => import('@shikijs/langs/bash'),
  c: () => import('@shikijs/langs/c'),
  cpp: () => import('@shikijs/langs/cpp'),
  csharp: () => import('@shikijs/langs/csharp'),
  css: () => import('@shikijs/langs/css'),
  diff: () => import('@shikijs/langs/diff'),
  dockerfile: () => import('@shikijs/langs/dockerfile'),
  fsharp: () => import('@shikijs/langs/fsharp'),
  go: () => import('@shikijs/langs/go'),
  graphql: () => import('@shikijs/langs/graphql'),
  html: () => import('@shikijs/langs/html'),
  java: () => import('@shikijs/langs/java'),
  javascript: () => import('@shikijs/langs/javascript'),
  json: () => import('@shikijs/langs/json'),
  jsx: () => import('@shikijs/langs/jsx'),
  kotlin: () => import('@shikijs/langs/kotlin'),
  lua: () => import('@shikijs/langs/lua'),
  markdown: () => import('@shikijs/langs/markdown'),
  mdx: () => import('@shikijs/langs/mdx'),
  php: () => import('@shikijs/langs/php'),
  python: () => import('@shikijs/langs/python'),
  ruby: () => import('@shikijs/langs/ruby'),
  rust: () => import('@shikijs/langs/rust'),
  scss: () => import('@shikijs/langs/scss'),
  sql: () => import('@shikijs/langs/sql'),
  svelte: () => import('@shikijs/langs/svelte'),
  swift: () => import('@shikijs/langs/swift'),
  toml: () => import('@shikijs/langs/toml'),
  tsx: () => import('@shikijs/langs/tsx'),
  typescript: () => import('@shikijs/langs/typescript'),
  vue: () => import('@shikijs/langs/vue'),
  xml: () => import('@shikijs/langs/xml'),
  yaml: () => import('@shikijs/langs/yaml'),
  zig: () => import('@shikijs/langs/zig'),
};

type Language = keyof typeof grammars;

const aliases = new Map<string, Language>([
  ['ts', 'typescript'], ['js', 'javascript'], ['md', 'markdown'], ['py', 'python'],
  ['sh', 'bash'], ['shell', 'bash'], ['zsh', 'bash'], ['shellscript', 'bash'],
  ['yml', 'yaml'], ['rb', 'ruby'], ['rs', 'rust'], ['gql', 'graphql'],
  ['fs', 'fsharp'], ['f#', 'fsharp'], ['kt', 'kotlin'], ['golang', 'go'],
  ['patch', 'diff'], ['sass', 'scss'],
  ['c++', 'cpp'], ['c#', 'csharp'], ['cs', 'csharp'], ['docker', 'dockerfile'],
]);

function createHighlighter() {
  return createHighlighterCoreSync({
    engine: createJavaScriptRegexEngine(),
    themes: [latte, mocha],
    langs: [],
  });
}

let highlighter: ReturnType<typeof createHighlighter> | undefined;

export async function highlightCode(code: string, language?: string) {
  const input = language?.trim().toLowerCase() ?? '';
  const id = aliases.get(input) ?? input;
  const shiki = (highlighter ??= createHighlighter());
  let lang = 'text';
  let label = !input || ['plaintext', 'text', 'plain', 'txt'].includes(input) ? 'Plain text' : input;

  if (Object.hasOwn(grammars, id)) {
    const { default: registrations } = await grammars[id as Language]();
    const grammar = registrations[registrations.length - 1];
    if (!shiki.getLoadedLanguages().includes(grammar.name)) {
      shiki.loadLanguageSync(registrations);
    }
    lang = grammar.name;
    label = id === 'bash' ? 'Bash' : grammar.displayName ?? id;
  }

  const html = shiki.codeToHtml(code, {
    lang,
    themes: { light: 'catppuccin-latte', dark: 'catppuccin-mocha' },
    defaultColor: false,
  });
  return { html, label };
}
