import { loadDirectory, discoverRulesDir } from './loader.js';
import { validateAll } from './validator.js';
import { buildTree, renderTreeText, renderTreeMarkdown, detectOverlaps } from './tree.js';
import { init, listTemplates } from './init.js';
import type { EditorTarget } from './schema.js';

const HELP = `
agent-philosophy — A nested philosophy system for AI coding agents.

Usage:
  philosophy init [--target cursor|vscode|generic] [--templates t1,t2]
  philosophy tree [--format text|markdown]
  philosophy validate
  philosophy list
  philosophy help

Commands:
  init       Seed philosophy files into your project
  tree       Print the philosophy tree manifest
  validate   Check all philosophy files for issues
  list       List available templates
  help       Show this help message

Options:
  --target   Editor target (default: cursor)
  --format   Output format for tree (default: text)
  --dir      Explicit rules directory (auto-detected if omitted)
`.trim();

function parseArgs(argv: string[]): { command: string; flags: Record<string, string> } {
  const command = argv[0] ?? 'help';
  const flags: Record<string, string> = {};
  for (let i = 1; i < argv.length; i++) {
    if (argv[i].startsWith('--') && i + 1 < argv.length) {
      flags[argv[i].slice(2)] = argv[++i];
    }
  }
  return { command, flags };
}

export function run(argv: string[] = process.argv.slice(2)): void {
  const { command, flags } = parseArgs(argv);
  const cwd = process.cwd();

  switch (command) {
    case 'init': {
      const target = (flags.target ?? 'cursor') as EditorTarget;
      const templates = flags.templates?.split(',').map(s => s.trim());
      const result = init({ projectRoot: cwd, target, templates });
      if (result.files.length === 0) {
        console.log(`Philosophy directory exists: ${result.dir} (no new files written)`);
      } else {
        console.log(`Initialized ${result.files.length} philosophies in ${result.dir}:`);
        for (const f of result.files) console.log(`  + ${f}`);
      }
      break;
    }

    case 'tree': {
      const dir = flags.dir ?? discoverRulesDir(cwd);
      if (!dir) { console.error('No rules directory found. Run `philosophy init` first.'); process.exit(1); }
      const phils = loadDirectory(dir);
      if (phils.length === 0) { console.log('No philosophy files found.'); break; }
      const entries = buildTree(phils);
      const format = flags.format ?? 'text';
      console.log(format === 'markdown' ? renderTreeMarkdown(entries) : renderTreeText(entries));

      const overlaps = detectOverlaps(phils);
      if (overlaps.length > 0) {
        console.log('\nWarnings:');
        for (const w of overlaps) console.log(`  ⚠  ${w}`);
      }
      break;
    }

    case 'validate': {
      const dir = flags.dir ?? discoverRulesDir(cwd);
      if (!dir) { console.error('No rules directory found.'); process.exit(1); }
      const phils = loadDirectory(dir);
      const results = validateAll(phils);
      let hasErrors = false;

      for (const r of results) {
        if (r.errors.length === 0 && r.warnings.length === 0) {
          console.log(`  ✓  ${r.id}`);
          continue;
        }
        for (const e of r.errors) { console.error(`  ✗  ${r.id}: ${e}`); hasErrors = true; }
        for (const w of r.warnings) console.warn(`  ⚠  ${r.id}: ${w}`);
      }

      if (hasErrors) {
        console.error('\nValidation failed.');
        process.exit(1);
      } else {
        console.log(`\n${phils.length} philosophies validated.`);
      }
      break;
    }

    case 'list': {
      const templates = listTemplates();
      console.log(`Available templates (${templates.length}):`);
      for (const t of templates) console.log(`  ${t}`);
      break;
    }

    case 'help':
    default:
      console.log(HELP);
  }
}
