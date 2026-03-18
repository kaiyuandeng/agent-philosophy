/** Frontmatter fields for a philosophy file. */
export interface PhilosophyMeta {
  description: string;
  globs?: string;
  alwaysApply?: boolean;
}

/** A single philosophy rule loaded from disk. */
export interface Philosophy {
  /** Filename without extension (e.g., "system-philosophy"). */
  id: string;
  /** Absolute or relative path to the .mdc file. */
  path: string;
  /** Parsed YAML frontmatter. */
  meta: PhilosophyMeta;
  /** Markdown body after frontmatter. */
  body: string;
  /** First H1 heading extracted from body, if present. */
  title: string | null;
}

/** A row in the philosophy tree manifest. */
export interface TreeEntry {
  id: string;
  activates: string;
  governs: string;
}

/** Validation result for a single philosophy file. */
export interface ValidationResult {
  id: string;
  path: string;
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/** Supported output directories for different editors. */
export type EditorTarget = 'cursor' | 'vscode' | 'generic';

/** Map editor targets to their conventional rule directories. */
export const EDITOR_DIRS: Record<EditorTarget, string> = {
  cursor:  '.cursor/rules',
  vscode:  '.vscode/agent-rules',
  generic: '.agent/philosophies',
};

/** Supported philosophy file extensions. */
export const PHILOSOPHY_EXTENSIONS = ['.mdc', '.md'] as const;
