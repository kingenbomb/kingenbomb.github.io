import { test, expect } from 'bun:test';
import { existsSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { catalog } from './catalog.js';
import { Preview } from './Preview.jsx';
import { categories } from './taxonomy.js';

test('every built-in item has a rendered preview and local media', () => {
  const missing = [];
  for (const entry of catalog) {
    const html = renderToStaticMarkup(<Preview entry={entry}/>);
    if (html.includes('ax-fallback') || !/<(?:img|canvas|svg)\b|class="ax-art /.test(html)) {
      missing.push(entry.id);
    }
    const images = [...html.matchAll(/<(?:image|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m => m[1]);
    for (const path of [...images, entry.webm].filter(Boolean)) {
      if (!existsSync(new URL('../../public' + path, import.meta.url))) missing.push([entry.id, path]);
    }
  }
  expect(missing).toEqual([]);
});

test('navigation previews are distinct and do not repeat their category as a tag', () => {
  const entries = catalog.filter(entry => entry.source === 'suite' && entry.category === 'nav');
  expect(entries.some(entry => entry.id === 'suite:dropdown')).toBe(true);
  const previews = entries.map(entry => renderToStaticMarkup(<Preview entry={entry}/>));
  expect(new Set(previews).size).toBe(entries.length);
  for (const entry of entries) {
    expect(entry.tags.map(tag => tag.replaceAll('和','与'))).not.toContain(categories.nav);
  }
});
