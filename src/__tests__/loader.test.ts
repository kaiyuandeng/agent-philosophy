import { describe, it, expect } from 'vitest';
import { parseFrontmatter, loadPhilosophy, loadDirectory } from '../loader.js';
import { resolve, join } from 'node:path';

const TEMPLATES_DIR = resolve(import.meta.dirname, '..', '..', 'templates');

describe('parseFrontmatter', () => {
  it('parses standard frontmatter', () => {
    const raw = '---\ndescription: Test rule\nalwaysApply: true\n---\n# Hello\nBody here.';
    const { meta, body } = parseFrontmatter(raw);
    expect(meta.description).toBe('Test rule');
    expect(meta.alwaysApply).toBe(true);
    expect(body).toContain('# Hello');
    expect(body).toContain('Body here.');
  });

  it('parses globs field', () => {
    const raw = '---\ndescription: Scoped rule\nglobs: src/**/*.ts, lib/**/*.ts\nalwaysApply: false\n---\nContent';
    const { meta } = parseFrontmatter(raw);
    expect(meta.globs).toBe('src/**/*.ts, lib/**/*.ts');
    expect(meta.alwaysApply).toBe(false);
  });

  it('returns empty meta for files without frontmatter', () => {
    const raw = '# Just a heading\nSome content.';
    const { meta, body } = parseFrontmatter(raw);
    expect(meta.description).toBe('');
    expect(body).toBe(raw);
  });

  it('handles empty description', () => {
    const raw = '---\ndescription:\nalwaysApply: true\n---\nBody';
    const { meta } = parseFrontmatter(raw);
    expect(meta.description).toBe('');
  });
});

describe('loadPhilosophy', () => {
  it('loads a template file with correct structure', () => {
    const phil = loadPhilosophy(join(TEMPLATES_DIR, 'system.mdc'));
    expect(phil.id).toBe('system');
    expect(phil.meta.description).toBeTruthy();
    expect(phil.meta.alwaysApply).toBe(true);
    expect(phil.title).toContain('System Philosophy');
    expect(phil.body.length).toBeGreaterThan(0);
  });

  it('extracts title from first H1', () => {
    const phil = loadPhilosophy(join(TEMPLATES_DIR, 'data-display.mdc'));
    expect(phil.title).toContain('Tufte');
  });
});

describe('loadDirectory', () => {
  it('loads all templates', () => {
    const phils = loadDirectory(TEMPLATES_DIR);
    expect(phils.length).toBeGreaterThanOrEqual(5);
    const ids = phils.map(p => p.id);
    expect(ids).toContain('system');
    expect(ids).toContain('data-display');
    expect(ids).toContain('aesthetics');
    expect(ids).toContain('testing');
    expect(ids).toContain('operations');
  });

  it('returns empty for nonexistent directory', () => {
    const phils = loadDirectory('/nonexistent/path');
    expect(phils).toEqual([]);
  });
});
