export type {
  PhilosophyMeta,
  Philosophy,
  TreeEntry,
  ValidationResult,
  EditorTarget,
} from './schema.js';

export {
  EDITOR_DIRS,
  PHILOSOPHY_EXTENSIONS,
} from './schema.js';

export {
  parseFrontmatter,
  loadPhilosophy,
  loadDirectory,
  discoverRulesDir,
} from './loader.js';

export {
  validate,
  validateAll,
} from './validator.js';

export {
  buildTree,
  renderTreeMarkdown,
  renderTreeText,
  detectOverlaps,
} from './tree.js';

export {
  init,
  listTemplates,
  readTemplate,
} from './init.js';
