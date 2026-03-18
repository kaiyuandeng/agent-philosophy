import { describe, it, expect } from 'vitest';
import { buildTree, renderTreeText, renderTreeMarkdown, detectOverlaps } from '../tree.js';
import { loadDirectory } from '../loader.js';
import { resolve } from 'node:path';
import type { Philosophy } from '../schema.js';

const TEMPLATES_DIR = resolve(import.meta.dirname, '..', '..', 'templates');

function makePhil(id: string, opts: { alwaysApply?: boolean; globs?: string; desc?: string } = {}): Philosophy {
  return {
    id,
    path: `/${id}.mdc`,
    meta: {
      description: opts.desc ?? `Description for ${id}`,
      ...(opts.alwaysApply != null ? { alwaysApply: opts.alwaysApply } : {}),
      ...(opts.globs != null ? { globs: opts.globs } : {}),
    },
    body: `# ${id}\nContent.`,
    title: id,
  };
}

describe('buildTree', () => {
  it('builds entries from loaded philosophies', () => {
    const phils = loadDirectory(TEMPLATES_DIR);
    const tree = buildTree(phils);
    expect(tree.length).toBe(phils.length);
    for (const entry of tree) {
      expect(entry.id).toBeTruthy();
      expect(entry.governs).toBeTruthy();
      expect(entry.activates).toBeTruthy();
    }
  });

  it('shows Always for alwaysApply rules', () => {
    const tree = buildTree([makePhil('sys', { alwaysApply: true })]);
    expect(tree[0].activates).toBe('Always');
  });

  it('shows globs for scoped rules', () => {
    const tree = buildTree([makePhil('ui', { globs: 'src/**/*.tsx' })]);
    expect(tree[0].activates).toBe('src/**/*.tsx');
  });
});

describe('renderTreeText', () => {
  it('produces aligned columns', () => {
    const entries = buildTree([
      makePhil('system', { alwaysApply: true, desc: 'Architecture' }),
      makePhil('ui', { globs: 'src/**/*.tsx', desc: 'Visual style' }),
    ]);
    const text = renderTreeText(entries);
    expect(text).toContain('Rule');
    expect(text).toContain('Activates');
    expect(text).toContain('system');
    expect(text).toContain('Always');
    expect(text).toContain('src/**/*.tsx');
  });
});

describe('renderTreeMarkdown', () => {
  it('produces valid markdown table', () => {
    const entries = buildTree([makePhil('test', { alwaysApply: true })]);
    const md = renderTreeMarkdown(entries);
    expect(md).toContain('| Rule |');
    expect(md).toContain('|------|');
    expect(md).toContain('`test.mdc`');
  });
});

describe('detectOverlaps', () => {
  it('warns on many alwaysApply', () => {
    const phils = Array.from({ length: 5 }, (_, i) => makePhil(`r${i}`, { alwaysApply: true }));
    const warnings = detectOverlaps(phils);
    expect(warnings.some(w => w.includes('alwaysApply'))).toBe(true);
  });

  it('warns on shared globs', () => {
    const phils = [
      makePhil('a', { globs: 'src/**/*.ts, lib/**/*.ts' }),
      makePhil('b', { globs: 'src/**/*.ts' }),
    ];
    const warnings = detectOverlaps(phils);
    expect(warnings.some(w => w.includes('src/**/*.ts'))).toBe(true);
  });

  it('no warnings for disjoint globs', () => {
    const phils = [
      makePhil('a', { globs: 'src/**/*.ts' }),
      makePhil('b', { globs: 'server/**/*.ts' }),
    ];
    expect(detectOverlaps(phils)).toHaveLength(0);
  });
});
