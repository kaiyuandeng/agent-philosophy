import type { Philosophy, ValidationResult } from './schema.js';

const MAX_BODY_LINES = 500;
const MAX_BODY_WORDS = 2000;

/** Validate a single philosophy against best practices. */
export function validate(phil: Philosophy): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!phil.meta.description) {
    errors.push('Missing `description` in frontmatter — readers need to know what this rule does.');
  }

  if (!phil.meta.alwaysApply && !phil.meta.globs) {
    errors.push('Must set either `alwaysApply: true` or `globs:` — rule will never activate.');
  }

  if (phil.meta.alwaysApply && phil.meta.globs) {
    warnings.push('Both `alwaysApply` and `globs` set — `alwaysApply` takes precedence, `globs` is ignored.');
  }

  if (!phil.title) {
    warnings.push('No H1 heading found — add a `# Title` for readability.');
  }

  if (!phil.body.trim()) {
    errors.push('Empty body — a philosophy with no content provides no guidance.');
  }

  const lines = phil.body.split('\n').length;
  if (lines > MAX_BODY_LINES) {
    warnings.push(`Body is ${lines} lines (recommended max ${MAX_BODY_LINES}). Large rules consume context tokens.`);
  }

  const words = phil.body.split(/\s+/).filter(Boolean).length;
  if (words > MAX_BODY_WORDS) {
    warnings.push(`Body is ${words} words (recommended max ${MAX_BODY_WORDS}). Consider splitting into focused rules.`);
  }

  const duplicateHeadings = findDuplicateHeadings(phil.body);
  if (duplicateHeadings.length > 0) {
    warnings.push(`Duplicate headings: ${duplicateHeadings.join(', ')}`);
  }

  return {
    id: phil.id,
    path: phil.path,
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/** Validate an array of philosophies and check cross-file issues. */
export function validateAll(phils: Philosophy[]): ValidationResult[] {
  const results = phils.map(validate);

  const ids = phils.map(p => p.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length > 0) {
    results.push({
      id: '_tree',
      path: '',
      valid: false,
      errors: [`Duplicate philosophy IDs: ${[...new Set(dupes)].join(', ')}`],
      warnings: [],
    });
  }

  const alwaysApplyCount = phils.filter(p => p.meta.alwaysApply).length;
  if (alwaysApplyCount > 3) {
    results.push({
      id: '_tree',
      path: '',
      valid: true,
      errors: [],
      warnings: [`${alwaysApplyCount} rules set to alwaysApply — consider scoping some to globs to reduce context token usage.`],
    });
  }

  return results;
}

function findDuplicateHeadings(body: string): string[] {
  const headings = body.split('\n')
    .filter(l => /^#{1,3}\s/.test(l))
    .map(l => l.replace(/^#+\s*/, '').trim());

  const seen = new Set<string>();
  const dupes: string[] = [];
  for (const h of headings) {
    if (seen.has(h)) dupes.push(h);
    seen.add(h);
  }
  return dupes;
}
