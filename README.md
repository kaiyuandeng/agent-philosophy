# agent-philosophy

**Structured rules for AI coding agents.** Define, validate, and share the philosophies that guide how AI writes your code.

<p align="center">
  <img src="./dining-philosophers.png" alt="The Dining Philosophers — watercolor" width="600" />
  <br />
  <em>Five philosophers, five forks, one shared table — coordination through shared principles.</em>
</p>

---

Works with **[Cursor](https://cursor.sh)**, **VS Code** (Copilot, Continue, Cody), and any editor that reads markdown frontmatter. Zero dependencies.

[![npm version](https://img.shields.io/npm/v/agent-philosophy)](https://www.npmjs.com/package/agent-philosophy)
[![license](https://img.shields.io/npm/l/agent-philosophy)](./LICENSE)

## The Problem

AI agents hallucinate style, ignore conventions, and forget hard-won lessons between conversations. Prompt engineering helps, but it's ad-hoc, unversioned, and scattered across chat history.

## The Solution

Encode your intent as **philosophy files** — scoped, composable, versionable markdown rules that tell agents *what you care about* before they write a single line:

```
.cursor/rules/
  system.mdc          ← Architecture & performance (always active)
  aesthetics.mdc      ← Visual style, typography (active for UI files)
  data-display.mdc    ← Tufte principles (active for dashboards)
  testing.mdc         ← Test strategy & coverage (active for test files)
  operations.mdc      ← Health, CI/CD, workflow (always active)
```

Each rule activates **only when relevant files are open**, keeping context tokens low and signal high.

## Quick Start

```bash
npx agent-philosophy init
```

That's it. Five philosophy files land in `.cursor/rules/`. Your agent reads them automatically.

```bash
npx agent-philosophy tree       # see the manifest
npx agent-philosophy validate   # check for issues
npx agent-philosophy list       # browse templates
```

## Install

```bash
# Global CLI
npm install -g agent-philosophy

# Project dependency
npm install --save-dev agent-philosophy
```

## How Philosophy Files Work

A `.mdc` file is markdown with YAML frontmatter:

```markdown
---
description: Architecture and performance standards
globs: src/**/*.ts, server/**/*.ts
alwaysApply: false
---

# System Philosophy

## 1. Robust
- Small pure functions over monoliths
- Every module independently testable

## 2. Performant
- 90fps floor, zero-alloc hot loops
- Measure before optimizing, benchmark after
```

### Frontmatter Fields

| Field | Type | Effect |
|-------|------|--------|
| `description` | `string` | What the rule governs — shown in `tree` output |
| `globs` | `string` | Comma-separated file patterns — rule activates when matching files are open |
| `alwaysApply` | `boolean` | If `true`, rule is active in every conversation regardless of open files |

> **Scoping matters.** Your data-display rules shouldn't fire when editing game physics. Your aesthetics rules shouldn't load for server code. Scoped activation = less noise, fewer tokens, better results.

## CLI Reference

```bash
# Initialize with a specific editor
npx agent-philosophy init                          # Cursor (default)
npx agent-philosophy init --target vscode          # .vscode/agent-rules/
npx agent-philosophy init --target generic         # .agent/philosophies/

# Cherry-pick templates
npx agent-philosophy init --templates system,testing

# Manifest
npx agent-philosophy tree
npx agent-philosophy tree --format markdown

# Lint your rules
npx agent-philosophy validate

# See all bundled templates
npx agent-philosophy list
```

### Example `tree` output

```
Rule          Activates     Governs
────────────  ────────────  ──────────────────────────────────
system        Always        Architecture, performance, quality
aesthetics    src/ui/**     Visual style, typography, rendering
data-display  src/dash/**   Tufte: data-ink ratio, no chartjunk
testing       **/*.test.*   Coverage strategy, test organization
operations    Always        Service health, CI/CD, workflow
```

## Programmatic API

```typescript
import {
  loadDirectory,
  validateAll,
  buildTree,
  renderTreeMarkdown,
  init,
  listTemplates,
} from 'agent-philosophy';

// Load & validate
const rules = loadDirectory('.cursor/rules');
const issues = validateAll(rules).flatMap(r => r.errors);

// Generate a manifest
const tree = buildTree(rules);
console.log(renderTreeMarkdown(tree));

// Scaffold rules in a new project
init({ projectRoot: './my-project', target: 'cursor' });
```

## Bundled Templates

| Template | Default Scope | Inspired By |
|----------|---------------|-------------|
| **system** | Always | Clean Architecture, SOLID, performance engineering |
| **aesthetics** | UI & rendering files | Bauhaus, design tokens, procedural art |
| **data-display** | Dashboards & metrics | Edward Tufte, *The Visual Display of Quantitative Information* |
| **testing** | Test files | Vitest conventions, system-grouped coverage |
| **operations** | Always | SRE practices, living documentation |

Templates are starting points. Fork them, extend them, version them with your code.

## Write Your Own

```markdown
---
description: REST API conventions for backend routes
globs: server/src/routes/**/*.ts
alwaysApply: false
---

# API Philosophy

## URL Design
- Resources are nouns: `/users`, not `/getUsers`
- Nest naturally: `/users/:id/orders`

## Errors
- Structured: `{ code, message, details }`
- 4xx for client mistakes, 5xx for ours
```

Run `npx agent-philosophy validate` to lint it.

## Design Principles

1. **Scoped activation** — rules fire only when relevant, reducing noise and token cost
2. **Composable** — each philosophy is independent; add, remove, or override without side effects
3. **Versionable** — plain text in your repo, evolving alongside your codebase
4. **Editor-agnostic** — Cursor, VS Code, or any tool that reads markdown frontmatter
5. **Zero dependencies** — the CLI is a thin wrapper over the programmatic API

## Related

- [Cursor Rules](https://docs.cursor.com/context/rules-for-ai) — the convention this package extends
- [Tufte's Principles](https://www.edwardtufte.com/tufte/books_vdqi) — inspiration for the data-display template
- [The Dining Philosophers Problem](https://en.wikipedia.org/wiki/Dining_philosophers_problem) — coordination through shared principles

## License

MIT
