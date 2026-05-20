# GoMailer Email Editor — Maintenance Guide

> Internal reference for developers maintaining or extending this codebase.

---

## Table of Contents

1. [Repository Structure](#1-repository-structure)
2. [Package Internals](#2-package-internals)
3. [Dev Environment](#3-dev-environment)
4. [Style System](#4-style-system)
5. [Canvas & Shadow DOM](#5-canvas--shadow-dom)
6. [Interactive Overlays](#6-interactive-overlays)
7. [Preset Blocks](#7-preset-blocks)
8. [VideoBlock Custom Block](#8-videoblock-custom-block)
9. [AI Context Hooks](#9-ai-context-hooks)
10. [Block Data Model](#10-block-data-model)
11. [Adding New Features](#11-adding-new-features)
12. [Publishing Packages](#12-publishing-packages)
13. [Known Quirks](#13-known-quirks)

---

## 1. Repository Structure

```text
easy-email-editor/
├── packages/
│   ├── easy-email-core/         ← block definitions, MJML rendering
│   │   └── src/
│   │       ├── blocks/          ← standard/ and advanced/ block types
│   │       ├── typings/         ← IBlockData, IBlock, etc.
│   │       └── utils/           ← BlockManager, createCustomBlock, …
│   │
│   ├── easy-email-editor/       ← canvas, drag & drop, hooks, providers
│   │   └── src/
│   │       ├── components/      ← EmailEditor, providers, UI primitives
│   │       ├── hooks/           ← useBlock, useEditorContent, useSelectedText, …
│   │       ├── styles/          ← block-shadowDom-interactive.css (injected into Shadow DOM)
│   │       └── utils/           ← EventManager, contenteditable helpers, …
│   │
│   └── easy-email-extensions/   ← layouts, attribute panels, presets
│       └── src/
│           ├── GoMailerLayout/  ← GoMailerLayout.tsx, index.module.scss, PresetBlocks.tsx
│           │   └── VideoBlock/  ← custom Video block + attribute panel
│           ├── InteractivePrompt/ ← hover/focus overlays, Toolbar
│           ├── AttributePanel/  ← block property editor
│           ├── ShortcutToolbar/ ← block palette, preset thumbnails
│           └── hooks/           ← useAIContext, usePersonalization, useAddToCollection
│
├── demo/                        ← local development app (not shipped)
├── INTEGRATION.md               ← this file's sibling (integration guide)
└── MAINTENANCE.md               ← this file
```

---

## 2. Package Internals

### `easy-email-core`

- **BlockManager** — registry for all block types. Use `BlockManager.registerBlocks({})` to add custom blocks.
- **`createCustomBlock`** — factory for external custom block definitions.
- **`createBlock`** — factory for internal standard blocks.
- **`AdvancedType` / `BasicType`** — string enums of all block types.
- **`JsonToMjml`** — converts the JSON tree to an MJML string.

### `easy-email-editor`

- **`EmailEditorProvider`** — wraps `react-final-form`. The `data` prop becomes `initialValues`. State is accessed through hooks, not props.
- **Shadow DOM** — the canvas renders inside `#VisualEditorEditMode`'s `shadowRoot`. Helper: `getShadowRoot()`.
- **`useBlock`** — single hook for all mutations (add, move, copy, remove, undo, redo). Always use this; never mutate form state directly.
- **`EventManager`** — static pub/sub. Listeners on `ACTIVE_TAB_CHANGE` can return `false` to cancel the transition.
- **`useSelectedText`** — subscribes to `document.selectionchange`. Works across the Shadow DOM boundary because modern browsers surface text selections from shadow content through `document.getSelection()`.

### `easy-email-extensions`

- **`GoMailerLayout`** — the canonical layout. It composes `ExtensionProvider`, `InteractivePrompt`, `MergeTagBadgePrompt`, `Blocks` palette, `AttributePanel`, and the canvas toolbar.
- **`InteractivePrompt`** — renders `HoverTooltip` and `FocusTooltip` inside the Shadow DOM using portals.
- **`useAIContext`** — collects `useEditorContent()` output, walks the block tree to extract plain text, and returns a clean `AIEmailContext`.

---

## 3. Dev Environment

### Requirements

- **Node 18** (required — v12 will break vite builds)
- **pnpm** workspace

### First-time setup

```bash
nvm use 18
pnpm install
```

### Running the demo

```bash
cd demo
nvm use 18
pnpm run dev        # → http://localhost:3000
```

The demo's `vite.config.ts` contains **path aliases** that point the three
package imports straight at their `src/` folders:

```ts
// demo/vite.config.ts (relevant section)
alias: {
  '@go-mailer/easy-email-core':       path.resolve('../packages/easy-email-core/src'),
  '@go-mailer/easy-email-editor':     path.resolve('../packages/easy-email-editor/src'),
  '@go-mailer/easy-email-extensions': path.resolve('../packages/easy-email-extensions/src'),
}
```

This means **all changes to package `src/` hot-reload instantly** — no build step needed during development.

### Running tests

```bash
# From workspace root
pnpm run test           # all packages

# Or per-package
cd packages/easy-email-core && pnpm run test
```

---

## 4. Style System

### Design tokens (not CSS variables — use these values directly)

| Role | Value |
| --- | --- |
| Stage background | `#e8e4e0` |
| Dot-grid dot colour | `rgba(26,24,20,0.14)` |
| Dot-grid spacing | `22px × 22px` |
| Panel background | `#ffffff` |
| Panel radius | `16px` |
| Panel shadow | `0 4px 24px rgba(26,24,20,0.10)` |
| Border subtle | `rgba(26,24,20,0.09)` |
| Text primary | `#1a1814` |
| Text secondary | `#6b6660` |
| Text muted | `#b5b1ac` |
| Accent / focus | `#6366f1` |
| Focus ring | `0 0 0 3px rgba(99,102,241,0.12)` |
| Canvas selected | `3px dashed #6366f1` |
| Canvas hover | `3px dashed rgba(99,102,241,0.6)` |
| Page boundary | `3px dashed rgba(26,24,20,0.22)` |

### File locations

| File | Scope | Purpose |
| --- | --- | --- |
| `packages/easy-email-extensions/src/GoMailerLayout/index.module.scss` | Host DOM | Main layout styles (panels, canvas, toolbar, presets) |
| `packages/easy-email-editor/src/styles/block-shadowDom-interactive.css` | **Shadow DOM** | Canvas block outlines, page boundary, contenteditable resets |
| `packages/easy-email-extensions/src/index.scss` | Host DOM | Global resets for Arco Design components |

> ⚠️ **Shadow DOM isolation** — styles in `index.module.scss` do **not** reach inside the canvas. Block-level visual feedback (outlines, selection ring) must go in `block-shadowDom-interactive.css`.

### Arco Design overrides

The extension package overrides Arco Design components (collapse, input, select, etc.)
using `:global { .arco-* { … } }` blocks inside the SCSS modules.
These are intentionally verbose because Arco injects high-specificity inline styles.
Always use `!important` when overriding Arco defaults.

---

## 5. Canvas & Shadow DOM

The email preview canvas lives inside a Shadow DOM attached to `#VisualEditorEditMode`.

```text
document
└── #VisualEditorEditMode   (id set in easy-email-editor)
    └── #shadow-root
        └── .node-type-page   ← the email "paper"
            └── .email-block  ← each draggable block
```

**Accessing the shadow root:**

```ts
import { getShadowRoot } from '@go-mailer/easy-email-editor';
const root = getShadowRoot(); // returns the ShadowRoot
```

**Block node lookup:**

```ts
import { getBlockNodeByIdx } from '@go-mailer/easy-email-editor';
const el = getBlockNodeByIdx(focusIdx); // returns HTMLElement | null
```

**CSS classes on block elements:**

- `.email-block` — every block wrapper
- `.node-type-<BlockType>` — e.g. `.node-type-page`, `.node-type-advanced_text`
- `.node-contenteditable-idx-<dotPath>` — maps a DOM node back to its JSON path
- `.node-contenteditable-type-<type>` — marks the content-editable type

---

## 6. Interactive Overlays

### HoverTooltip (`InteractivePrompt/components/HoverTooltip.tsx`)

- Renders on block hover (skips `BasicType.PAGE`)
- Dark frosted pill anchored top-right of the hovered block
- Shows block type name in `10px uppercase Inter`
- Also renders a `3px dashed` hover outline

### FocusTooltip (`InteractivePrompt/components/FocusTooltip.tsx`)

- Renders on block selection
- Shows a `3px dashed var(--selected-color)` outline (hidden for the page block)
- Move handle: bare icon, no background circle

### Toolbar (`InteractivePrompt/components/Toolbar.tsx`)

- Rendered when a non-text, non-page block is selected
- Dark frosted pill (`rgba(22,20,17,0.82)` + `blur(6px)`) anchored `bottom: 100%, right: 0`
  → sits above the top-right corner of the selected block
- Contents (left to right):
  1. Block name label (dim white, `10px` uppercase)
  2. Thin vertical divider
  3. **Select parent** (`icon-layer`)
  4. **Duplicate** (`icon-copy`)
  5. **Save to collection** (`icon-collection`)
  6. **Delete** (`icon-delete`) — red on hover
- Each icon has a dark tooltip that appears below on hover

**Why `FocusTooltip` width is `100%`:**
The outer container must be `width: 100%` (not `0`) so that `right: 0` on the
toolbar pill aligns to the block's right edge rather than its left. This was a
non-obvious fix — do not revert it to `0%`.

---

## 7. Preset Blocks

**File:** `packages/easy-email-extensions/src/GoMailerLayout/PresetBlocks.tsx`

Each preset is defined as:

1. A **payload** object — a complete `IBlockData` subtree (sections, columns, child blocks)
2. A **thumbnail** SVG component — a 56×44 px miniature rendered in the palette
3. A `<PresetCard>` entry wired up in the exported `presetBlocks` array

### Adding a new preset

```tsx
// 1. Define the payload (copy the pattern from existing ones)
const myPresetPayload: IBlockData = {
  type: AdvancedType.SECTION,
  data: { value: {} },
  attributes: { /* … */ },
  children: [ /* columns → blocks */ ],
};

// 2. Define the thumbnail (56×44 SVG)
const ThumbMyPreset = () => (
  <svg width="56" height="44" viewBox="0 0 56 44" fill="none">
    {/* simple shape representation */}
  </svg>
);

// 3. Add to the presetBlocks export array at the bottom of the file
<PresetCard
  key="my-preset"
  label="My Preset"
  type={AdvancedType.SECTION}
  payload={myPresetPayload}
  thumbnail={<ThumbMyPreset />}
/>
```

### Thumbnail conventions

- Size: `56 × 44` px viewBox
- Palette background: `#e8e4e0`  → use `#f4f2ef` / `#faf9f7` for card fills
- Neutral element colour: `#e8e4e0` (light) / `#c8c4c0` (mid) / `#1a1814` (dark)
- Keep shapes simple — they render at roughly 60 × 50 CSS px

---

## 8. VideoBlock Custom Block

**Files:**

- `packages/easy-email-extensions/src/GoMailerLayout/VideoBlock/index.tsx` — block definition
- `packages/easy-email-extensions/src/GoMailerLayout/VideoBlock/Panel.tsx` — attribute panel

**Type key:** `'go-mailer-video'` (constant `VideoBlockType`)

Registration happens once at module load time inside `GoMailerLayout.tsx`:

```ts
BlockManager.registerBlocks({ [VideoBlockType]: VideoBlock });
BlockAttributeConfigurationManager.add({ [VideoBlockType]: VideoPanel });
```

`BlockManager.registerBlocks` is idempotent — calling it again with the same key
is a no-op, so React Strict Mode double-invocation is safe.

**Rendering approach:** The block renders as a standard MJML `<mj-image>` with an
`href` attribute. This ensures maximum email-client compatibility — no `<video>` tags,
no JavaScript. The thumbnail image is what recipients see; clicking opens the video URL.

---

## 9. AI Context Hooks

### Hook chain

```text
useAIContext()  [easy-email-extensions]
  └── useEditorContent()  [easy-email-editor]
        ├── useEditorContext()   → full IEmailTemplate via react-final-form
        ├── useFocusIdx()       → focusIdx string
        └── useSelectedText()   → { text, blockIdx }
```

### `useSelectedText` implementation notes

- Subscribes to `document.selectionchange` (fires for all selection changes, including inside Shadow DOM in modern browsers)
- Walks up the DOM from `sel.anchorNode` looking for a `node-contenteditable-idx-*` class to find the owning block path
- Falls back to `shadowRoot.getSelection?.()` for browsers that expose it (non-standard, currently Firefox only)
- Returns `{ text: '', blockIdx: '' }` whenever the selection is collapsed or empty

### `useAIContext` plain-text extraction

The `htmlToPlainText` helper in `useAIContext.ts` does a lightweight HTML strip:

- `<br>` / `</p>` → newlines
- All other tags removed
- Common HTML entities decoded
- Collapses 3+ consecutive newlines to 2

This is intentionally simple. If you need semantic-aware extraction (e.g. preserving
list structure), replace `htmlToPlainText` with a proper HTML parser.

---

## 10. Block Data Model

### Path indexing

Every block in the tree has a **dot-path index** (`focusIdx`), e.g.:

```text
content                           ← page (root)
content.children.[0]              ← first section
content.children.[0].children.[0] ← first column
content.children.[0].children.[0].children.[0] ← first block in that column
```

Use `lodash.get(emailTemplate, focusIdx)` to retrieve any block by path.
The editor's `useBlock().setValueByIdx(idx, newVal)` is the safe way to update.

### Block type hierarchy

```text
Page
└── Section (or Wrapper)
    └── Column
        └── Text | Image | Button | Divider | Spacer | Navbar | Hero | Accordion | VideoBlock | …
```

Advanced blocks (`AdvancedType.*`) wrap standard blocks and add iteration/condition logic.
The actual MJML type they compile to is the same as their standard counterpart.

### Text block content

Text blocks store their content as an **HTML string** in `block.data.value.content`:

```ts
const textBlock = get(emailTemplate, focusIdx);
const html: string = textBlock.data.value.content;
// e.g. "<p>Hello <strong>world</strong></p>"
```

---

## 11. Adding New Features

### New hook (editor-level)

1. Create `packages/easy-email-editor/src/hooks/useMyHook.ts`
2. Export it from `packages/easy-email-editor/src/index.tsx`
3. If it needs to be available in `useAIContext`, call it inside `useEditorContent` or `useAIContext` directly

### New UI in GoMailerLayout

Edit `packages/easy-email-extensions/src/GoMailerLayout/GoMailerLayout.tsx`.
Styles go in `index.module.scss` using the existing CSS Module convention.

### New Arco Design component override

Add to the relevant `:global { … }` block in `index.module.scss`.
Always include `!important` — Arco uses inline styles at high specificity.

### New canvas behaviour (Shadow DOM)

Edit `packages/easy-email-editor/src/styles/block-shadowDom-interactive.css`.
This file is injected into the Shadow DOM, so host-app styles do not interfere.

### New EventType

1. Add the enum value to `EventType` in `packages/easy-email-editor/src/utils/EventManager.ts`
2. Add an overload to `EventManager.on` and `EventManager.exec` if the event carries a typed payload
3. Dispatch with `EventManager.exec(EventType.MY_EVENT, payload)`

---

## 12. Publishing Packages

Each package has its own `package.json` with a `build` script.

```bash
# Build all three packages
cd packages/easy-email-core && pnpm run build
cd packages/easy-email-editor && pnpm run build
cd packages/easy-email-extensions && pnpm run build
```

Built output goes to each package's `lib/` directory.

**Version bumping:**
The packages use independent versions. Bump them manually in each `package.json`
before publishing, then tag the commit:

```bash
git tag core@5.0.4
git tag editor@5.0.4
git tag extensions@5.0.5
git push --tags
```

**Inter-package dependencies:**

- `easy-email-editor` depends on `easy-email-core`
- `easy-email-extensions` depends on both `easy-email-core` and `easy-email-editor`

Always build and publish `easy-email-core` first, then `easy-email-editor`,
then `easy-email-extensions`.

---

## 13. Known Quirks

### `FocusTooltip` container width must be `100%`

The `FocusTooltip` outer wrapper is set to `width: 100%` and `pointerEvents: none`.
If this is ever changed to `width: 0`, the toolbar pill (which uses `right: 0` and
`bottom: 100%`) will anchor to the block's left edge instead of its right — making
it appear far off-screen. Do not revert.

### `EmailEditorProvider` re-initialises on `data` prop change

The provider uses `enableReinitialize`. If you pass a new object reference on every
render, the editor will reset and lose unsaved changes. Memoize the initial data:

```tsx
const template = useMemo(() => loadedData, [loadedData.id]);
```

### Arco Design locale

`GoMailerLayout` wraps everything in `<ConfigProvider locale={enUS}>`.
If your app already has an Arco `ConfigProvider`, nest them — the innermost one wins.

### Shadow DOM and `document.getSelection()`

`document.getSelection()` returns selections inside Shadow DOM in Chrome/Edge/Safari.
Firefox also supports this in recent versions. The `useSelectedText` hook relies on
this behaviour — if browser support becomes an issue, consider using a
`selectionchange` listener inside the shadow root instead.

### `BlockManager.registerBlocks` is global

Block registration is **global and permanent** for the lifetime of the page.
There is no unregister API. This is fine for normal use but means you cannot
hot-swap block definitions without a full page reload.

### `react-final-form` subscription

`EmailEditorProvider` uses `subscription={{ submitting: true, pristine: true }}`
on its top-level `<Form>`. This means the provider itself will not re-render on
every keystroke — child components get updates via their own `useFormState` calls.
Do not add more fields to this subscription without profiling first.
