import { mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { EditorTarget } from './schema.js';
import { EDITOR_DIRS } from './schema.js';

const TEMPLATES_DIR = resolve(import.meta.dirname ?? __dirname, '..', 'templates');

/** Get available template names. */
export function listTemplates(): string[] {
  if (!existsSync(TEMPLATES_DIR)) return [];
  return readdirSync(TEMPLATES_DIR)
    .filter(f => f.endsWith('.mdc'))
    .map(f => f.replace(/\.mdc$/, ''));
}

/** Read a template's raw content. */
export function readTemplate(name: string): string {
  const filePath = join(TEMPLATES_DIR, `${name}.mdc`);
  if (!existsSync(filePath)) {
    throw new Error(`Template "${name}" not found. Available: ${listTemplates().join(', ')}`);
  }
  return readFileSync(filePath, 'utf-8');
}

export interface InitOptions {
  projectRoot: string;
  target: EditorTarget;
  templates?: string[];
}

/** Initialize a philosophy tree in a project. */
export function init(options: InitOptions): { dir: string; files: string[] } {
  const { projectRoot, target, templates: templateNames } = options;
  const dir = join(projectRoot, EDITOR_DIRS[target]);
  mkdirSync(dir, { recursive: true });

  const names = templateNames ?? listTemplates();
  const files: string[] = [];

  for (const name of names) {
    const content = readTemplate(name);
    const outPath = join(dir, `${name}.mdc`);
    if (!existsSync(outPath)) {
      writeFileSync(outPath, content, 'utf-8');
      files.push(outPath);
    }
  }

  return { dir, files };
}
