import { describe, it, expect } from 'vitest';
import { validate, validateAll } from '../validator.js';
import { loadDirectory } from '../loader.js';
import { resolve } from 'node:path';
import type { Philosophy } from '../schema.js';

const TEMPLATES_DIR = resolve(import.meta.dirname, '..', '..', 'templates');

function makePhil(overrides: Partial<Philosophy> = {}): Philosophy {
  return {
    id: 'test',
    path: '/test.mdc',
    meta: { description: 'A test rule', alwaysApply: true },
    body: '# Test\nSome content.',
    title: 'Test',
    ...overrides,
  };
}

describe('validate', () => {
  it('passes a well-formed philosophy', () => {
    const result = validate(makePhil());
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('fails on missing description', () => {
    const result = validate(makePhil({ meta: { description: '' } }));
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('description');
  });

  it('fails if neither alwaysApply nor globs set', () => {
    const result = validate(makePhil({ meta: { description: 'test' } }));
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('alwaysApply');
  });

  it('warns if both alwaysApply and globs set', () => {
    const result = validate(makePhil({
      meta: { description: 'test', alwaysApply: true, globs: '**/*.ts' },
    }));
    expect(result.valid).toBe(true);
    expect(result.warnings.some(w => w.includes('alwaysApply'))).toBe(true);
  });

  it('warns on missing H1 title', () => {
    const result = validate(makePhil({ title: null }));
    expect(result.warnings.some(w => w.includes('H1'))).toBe(true);
  });

  it('fails on empty body', () => {
    const result = validate(makePhil({ body: '' }));
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('Empty body');
  });
});

describe('validateAll', () => {
  it('detects duplicate IDs', () => {
    const phils = [makePhil({ id: 'dup' }), makePhil({ id: 'dup' })];
    const results = validateAll(phils);
    const treeResult = results.find(r => r.id === '_tree');
    expect(treeResult?.errors[0]).toContain('Duplicate');
  });

  it('warns on too many alwaysApply', () => {
    const phils = Array.from({ length: 5 }, (_, i) => makePhil({ id: `rule-${i}` }));
    const results = validateAll(phils);
    const treeResult = results.find(r => r.id === '_tree');
    expect(treeResult?.warnings.some(w => w.includes('alwaysApply'))).toBe(true);
  });

  it('validates all bundled templates', () => {
    const phils = loadDirectory(TEMPLATES_DIR);
    const results = validateAll(phils);
    const errors = results.flatMap(r => r.errors);
    expect(errors).toHaveLength(0);
  });
});
