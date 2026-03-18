import type { Philosophy, TreeEntry } from './schema.js';

/** Build a manifest tree from loaded philosophies. */
export function buildTree(phils: Philosophy[]): TreeEntry[] {
  return phils.map(p => ({
    id: p.id,
    activates: p.meta.alwaysApply ? 'Always' : (p.meta.globs ?? 'Never (misconfigured)'),
    governs: p.meta.description,
  }));
}

/** Render the tree as a markdown table. */
export function renderTreeMarkdown(entries: TreeEntry[]): string {
  const lines = [
    '| Rule | Activates | Governs |',
    '|------|-----------|---------|',
    ...entries.map(e =>
      `| \`${e.id}.mdc\` | ${e.activates} | ${e.governs} |`
    ),
  ];
  return lines.join('\n');
}

/** Render the tree as a compact text summary. */
export function renderTreeText(entries: TreeEntry[]): string {
  const maxId = Math.max(...entries.map(e => e.id.length), 4);
  const maxAct = Math.max(...entries.map(e => e.activates.length), 9);

  const header = `${'Rule'.padEnd(maxId)}  ${'Activates'.padEnd(maxAct)}  Governs`;
  const sep = `${'─'.repeat(maxId)}  ${'─'.repeat(maxAct)}  ${'─'.repeat(40)}`;

  const rows = entries.map(e =>
    `${e.id.padEnd(maxId)}  ${e.activates.padEnd(maxAct)}  ${e.governs}`
  );

  return [header, sep, ...rows].join('\n');
}

/** Check that no two always-apply rules cover the same concern. */
export function detectOverlaps(phils: Philosophy[]): string[] {
  const warnings: string[] = [];
  const alwaysApply = phils.filter(p => p.meta.alwaysApply);

  if (alwaysApply.length > 3) {
    warnings.push(`${alwaysApply.length} rules set to alwaysApply — every conversation loads all of them. Consider scoping some with globs.`);
  }

  const globbed = phils.filter(p => p.meta.globs);
  for (let i = 0; i < globbed.length; i++) {
    for (let j = i + 1; j < globbed.length; j++) {
      const a = globbed[i], b = globbed[j];
      const aGlobs = new Set(a.meta.globs!.split(',').map(g => g.trim()));
      const bGlobs = new Set(b.meta.globs!.split(',').map(g => g.trim()));
      const overlap = [...aGlobs].filter(g => bGlobs.has(g));
      if (overlap.length > 0) {
        warnings.push(`"${a.id}" and "${b.id}" share globs: ${overlap.join(', ')}. Intentional?`);
      }
    }
  }

  return warnings;
}
