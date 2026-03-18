import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { init, listTemplates, readTemplate } from '../init.js';
import { mkdtempSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const WORKSPACE_TMP = resolve(import.meta.dirname, '..', '..', '.tmp-test');

describe('listTemplates', () => {
  it('returns at least 5 bundled templates', () => {
    const templates = listTemplates();
    expect(templates.length).toBeGreaterThanOrEqual(5);
    expect(templates).toContain('system');
    expect(templates).toContain('data-display');
  });
});

describe('readTemplate', () => {
  it('reads a known template', () => {
    const content = readTemplate('system');
    expect(content).toContain('description:');
    expect(content).toContain('System Philosophy');
  });

  it('throws for unknown template', () => {
    expect(() => readTemplate('nonexistent-template-xyz')).toThrow('not found');
  });
});

describe('init', () => {
  let tmpDir: string;

  beforeEach(() => {
    mkdirSync(WORKSPACE_TMP, { recursive: true });
    tmpDir = mkdtempSync(join(WORKSPACE_TMP, 'test-'));
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('creates generic rules directory with all templates', () => {
    const result = init({ projectRoot: tmpDir, target: 'generic' });
    expect(result.dir).toContain('agent/philosophies');
    expect(result.files.length).toBeGreaterThanOrEqual(5);
    expect(existsSync(result.dir)).toBe(true);
    const files = readdirSync(result.dir);
    expect(files).toContain('system.mdc');
    expect(files).toContain('data-display.mdc');
  });

  it('does not overwrite existing files', () => {
    init({ projectRoot: tmpDir, target: 'generic' });
    const result2 = init({ projectRoot: tmpDir, target: 'generic' });
    expect(result2.files).toHaveLength(0);
  });

  it('supports selecting specific templates', () => {
    const result = init({ projectRoot: tmpDir, target: 'generic', templates: ['system', 'testing'] });
    expect(result.files.length).toBe(2);
    const files = readdirSync(result.dir);
    expect(files).toContain('system.mdc');
    expect(files).toContain('testing.mdc');
    expect(files).not.toContain('aesthetics.mdc');
  });
});
