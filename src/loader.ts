import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import type { Philosophy, PhilosophyMeta } from './schema.js';
import { PHILOSOPHY_EXTENSIONS } from './schema.js';

const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;
const HEADING_RE = /^#\s+(.+)$/m;

/** Parse YAML-like frontmatter (simple key: value, no nested objects). */
export function parseFrontmatter(raw: string): { meta: PhilosophyMeta; body: string } {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) {
    return { meta: { description: '' }, body: raw };
  }

  const [, yaml, body] = match;
  const meta: Record<string, unknown> = {};

  for (const line of yaml.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value: unknown = line.slice(colonIdx + 1).trim();
    if (value === 'true') value = true;
    else if (value === 'false') value = false;
    meta[key] = value;
  }

  return {
    meta: {
      description: String(meta.description ?? ''),
      ...(meta.globs != null ? { globs: String(meta.globs) } : {}),
      ...(meta.alwaysApply != null ? { alwaysApply: Boolean(meta.alwaysApply) } : {}),
    },
    body: body.trim(),
  };
}

/** Load a single philosophy file. */
export function loadPhilosophy(filePath: string): Philosophy {
  const raw = readFileSync(filePath, 'utf-8');
  const { meta, body } = parseFrontmatter(raw);
  const ext = extname(filePath);
  const id = basename(filePath, ext);
  const titleMatch = body.match(HEADING_RE);

  return {
    id,
    path: filePath,
    meta,
    body,
    title: titleMatch ? titleMatch[1].trim() : null,
  };
}

/** Load all philosophy files from a directory. */
export function loadDirectory(dirPath: string): Philosophy[] {
  if (!existsSync(dirPath)) return [];

  const files = readdirSync(dirPath)
    .filter(f => PHILOSOPHY_EXTENSIONS.some(ext => f.endsWith(ext)))
    .sort();

  return files.map(f => loadPhilosophy(join(dirPath, f)));
}

/** Discover the rules directory for a project root. Checks cursor, vscode, generic. */
export function discoverRulesDir(projectRoot: string): string | null {
  const candidates = [
    join(projectRoot, '.cursor', 'rules'),
    join(projectRoot, '.vscode', 'agent-rules'),
    join(projectRoot, '.agent', 'philosophies'),
  ];

  for (const dir of candidates) {
    if (existsSync(dir)) return dir;
  }

  return null;
}
