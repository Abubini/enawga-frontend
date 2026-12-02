// Turns the widget's plain <script> snippet into ready-to-paste code for popular frontend frameworks.
// The widget itself never changes: every snippet below just loads the same /v1/widget.js file with the same
// data-* options, in the way that framework prefers.

const decodeEntities = (v) =>
  v.replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Reads src + data-* attributes out of the snippet text that the API returns. */
export function parseEmbedScript(script) {
  const tag = /<script\b([^>]*)>/i.exec(script || '');
  if (!tag) return null;
  const all = {};
  const attrPattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = attrPattern.exec(tag[1]))) all[match[1]] = decodeEntities(match[2]);
  const { src, ...options } = all;
  return src ? { src, options } : null;
}

const q = (value) => `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`; // JS string literal
const jsxAttr = (name, value) =>
  /["\\{}]/.test(value) ? `${name}={${JSON.stringify(String(value))}}` : `${name}="${value}"`;

// "'data-title': 'Support'," lines, indented
const optionLines = (options, indent) =>
  Object.entries(options)
    .map(([name, value]) => `${indent}${q(name)}: ${q(value)},`)
    .join('\n');

const jsxAttrLines = (options, indent) =>
  Object.entries(options)
    .map(([name, value]) => `${indent}${jsxAttr(name, value)}`)
    .join('\n');

// The "create a <script> tag" body shared by the React / Vue / Svelte / Angular snippets
const injectBody = (indent, srcVar = 'WIDGET_SRC', optionsVar = 'WIDGET_OPTIONS') =>
  [
    `if (document.querySelector('script[src="' + ${srcVar} + '"]')) return; // already on the page`,
    `const script = document.createElement('script');`,
    `script.src = ${srcVar};`,
    `script.async = true;`,
    `Object.entries(${optionsVar}).forEach(([name, value]) => script.setAttribute(name, value));`,
    `document.body.appendChild(script);`,
  ]
    .map((line) => indent + line)
    .join('\n');

const DEFINITIONS = [
  {
    id: 'html',
    label: 'HTML / JavaScript',
    file: 'index.html',
    note: 'Paste this just before the closing </body> tag of any page. Works on plain HTML sites, website builders and any CMS that lets you add custom code.',
    build: (p, raw) => raw,
  },
  {
    id: 'react',
    label: 'React',
    file: 'src/EnawgaWidget.jsx',
    note: 'Works with Vite and Create React App. Save this as EnawgaWidget.jsx, then render <EnawgaWidget /> once near the root of your app (for example in App.jsx).',
    build: (p) =>
      [
        `import { useEffect } from 'react';`,
        ``,
        `const WIDGET_SRC = ${q(p.src)};`,
        `const WIDGET_OPTIONS = {`,
        optionLines(p.options, '  '),
        `};`,
        ``,
        `// Use it once, near the root of your app:  <EnawgaWidget />`,
        `export default function EnawgaWidget() {`,
        `  useEffect(() => {`,
        injectBody('    '),
        `  }, []);`,
        ``,
        `  return null;`,
        `}`,
      ].join('\n'),
  },
  {
    id: 'next-app',
    label: 'Next.js (App Router)',
    file: 'app/layout.js',
    note: 'Add the <Script> element to your root layout, next to {children}. Next.js loads it once, after the page becomes interactive, and keeps it across page navigations.',
    build: (p) =>
      [
        `import Script from 'next/script';`,
        ``,
        `export default function RootLayout({ children }) {`,
        `  return (`,
        `    <html lang="en">`,
        `      <body>`,
        `        {children}`,
        `        <Script`,
        `          src=${JSON.stringify(p.src)}`,
        `          strategy="afterInteractive"`,
        jsxAttrLines(p.options, '          '),
        `        />`,
        `      </body>`,
        `    </html>`,
        `  );`,
        `}`,
      ].join('\n'),
  },
  {
    id: 'next-pages',
    label: 'Next.js (Pages Router)',
    file: 'pages/_app.js',
    note: 'Add the <Script> element to pages/_app.js so the widget appears on every page and is only loaded once.',
    build: (p) =>
      [
        `import Script from 'next/script';`,
        ``,
        `export default function App({ Component, pageProps }) {`,
        `  return (`,
        `    <>`,
        `      <Component {...pageProps} />`,
        `      <Script`,
        `        src=${JSON.stringify(p.src)}`,
        `        strategy="afterInteractive"`,
        jsxAttrLines(p.options, '        '),
        `      />`,
        `    </>`,
        `  );`,
        `}`,
      ].join('\n'),
  },
  {
    id: 'vue',
    label: 'Vue 3',
    file: 'src/components/EnawgaWidget.vue',
    note: 'Works with Vite and Vue CLI. Save this component, import it in App.vue and add <EnawgaWidget /> once.',
    build: (p) =>
      [
        `<script setup>`,
        `import { onMounted } from 'vue';`,
        ``,
        `const WIDGET_SRC = ${q(p.src)};`,
        `const WIDGET_OPTIONS = {`,
        optionLines(p.options, '  '),
        `};`,
        ``,
        `onMounted(() => {`,
        injectBody('  '),
        `});`,
        `</script>`,
        ``,
        `<template></template>`,
      ].join('\n'),
  },
  {
    id: 'nuxt',
    label: 'Nuxt 3',
    file: 'nuxt.config.ts',
    note: 'Add the script under app.head in your existing nuxt.config.ts. Nuxt adds it to every page, including server-rendered ones.',
    build: (p) =>
      [
        `export default defineNuxtConfig({`,
        `  app: {`,
        `    head: {`,
        `      script: [`,
        `        {`,
        `          src: ${q(p.src)},`,
        optionLines(p.options, '          '),
        `          defer: true,`,
        `          tagPosition: 'bodyClose',`,
        `        },`,
        `      ],`,
        `    },`,
        `  },`,
        `});`,
      ].join('\n'),
  },
  {
    id: 'angular',
    label: 'Angular',
    file: 'src/app/app.component.ts',
    note: 'Add this to your root component. Simplest alternative: paste the HTML / JavaScript snippet into src/index.html just before </body>.',
    build: (p) =>
      [
        `import { Component, OnInit } from '@angular/core';`,
        ``,
        `const WIDGET_SRC = ${q(p.src)};`,
        `const WIDGET_OPTIONS: Record<string, string> = {`,
        optionLines(p.options, '  '),
        `};`,
        ``,
        `@Component({ selector: 'app-root', templateUrl: './app.component.html' })`,
        `export class AppComponent implements OnInit {`,
        `  ngOnInit(): void {`,
        injectBody('    '),
        `  }`,
        `}`,
      ].join('\n'),
  },
  {
    id: 'svelte',
    label: 'Svelte / SvelteKit',
    file: 'src/routes/+layout.svelte',
    note: 'Put this in your root layout so the widget loads once for the whole app. On Svelte 5, replace <slot /> with {@render children()} and add let { children } = $props();.',
    build: (p) =>
      [
        `<script>`,
        `  import { onMount } from 'svelte';`,
        ``,
        `  const WIDGET_SRC = ${q(p.src)};`,
        `  const WIDGET_OPTIONS = {`,
        optionLines(p.options, '    '),
        `  };`,
        ``,
        `  onMount(() => {`,
        injectBody('    '),
        `  });`,
        `</script>`,
        ``,
        `<slot />`,
      ].join('\n'),
  },
  {
    id: 'wordpress',
    label: 'WordPress',
    file: 'functions.php',
    note: 'Add this to your active theme\u2019s functions.php (a child theme is best). No coding? Install a \u201cheader & footer scripts\u201d plugin and paste the HTML / JavaScript snippet in its footer box instead.',
    build: (p, raw) =>
      [`<?php`, `add_action('wp_footer', function () { ?>`, raw, `<?php });`].join('\n'),
  },
];

/**
 * All framework variants for this project's snippet. The first entry (plain HTML) is always the original snippet;
 * if the snippet can't be parsed, only that entry is returned.
 */
export function getFrameworkSnippets(embedScript) {
  const raw = String(embedScript || '').trim();
  const parsed = parseEmbedScript(raw);
  return DEFINITIONS.filter((d) => d.id === 'html' || parsed).map((d) => ({
    id: d.id,
    label: d.label,
    file: d.file,
    note: d.note,
    code: d.build(parsed, raw),
  }));
}