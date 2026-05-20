# GoMailer Email Editor — Integration Guide

> **Package versions:** `@go-mailer/easy-email-core` · `@go-mailer/easy-email-editor` · `@go-mailer/easy-email-extensions`

---

## Table of Contents

1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Installation](#3-installation)
4. [Minimal Integration](#4-minimal-integration)
5. [GoMailerLayout (recommended)](#5-gomailer-layout-recommended)
6. [Working with Email Data](#6-working-with-email-data)
7. [AI Assistant Integration](#7-ai-assistant-integration)
8. [Custom Blocks](#8-custom-blocks)
9. [Merge Tags & Personalisation](#9-merge-tags--personalisation)
10. [Hooks Reference](#10-hooks-reference)
11. [Event System](#11-event-system)
12. [TypeScript Types](#12-typescript-types)

---

## 1. Overview

The GoMailer Email Editor is a drag-and-drop MJML email builder built on React.
It is split into three packages so you only pay for what you use:

| Package | Purpose |
|---|---|
| `@go-mailer/easy-email-core` | Block definitions, MJML rendering, type system |
| `@go-mailer/easy-email-editor` | Canvas, drag & drop engine, hooks, providers |
| `@go-mailer/easy-email-extensions` | UI layouts, attribute panels, presets, AI hooks |

The editor renders the email preview inside a **Shadow DOM** so its styles are fully
isolated from the host application.

---

## 2. Architecture

```
Host Application
└── <EmailEditorProvider data={template}>   ← state, form, undo/redo
    └── <ExtensionProvider categories={…}>  ← block palette config
        └── <GoMailerLayout>                ← full UI (panels, canvas, toolbar)
            └── <EmailEditor>              ← Shadow DOM canvas
```

**Data flow:**

```
IEmailTemplate (JSON)
   ↕ (react-final-form)
EmailEditorProvider
   ↕ (useBlock / useEditorContext)
GoMailerLayout / your custom UI
   ↕ (onSubmit callback)
Your backend
```

The email is stored internally as a **JSON block tree** (`IEmailTemplate.content`).
It is converted to MJML and then to HTML on the fly for preview.
You always save and load the JSON tree — never raw HTML.

---

## 3. Installation

```bash
# pnpm (recommended)
pnpm add @go-mailer/easy-email-core \
         @go-mailer/easy-email-editor \
         @go-mailer/easy-email-extensions

# npm
npm install @go-mailer/easy-email-core \
            @go-mailer/easy-email-editor \
            @go-mailer/easy-email-extensions
```

### Peer dependencies

```bash
pnpm add react@^18 react-dom@^18
```

### Required font (Google Fonts or self-hosted)

The editor UI uses **Inter** as its primary typeface. Add it to your HTML `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

---

## 4. Minimal Integration

The only thing you need to provide is an initial `IEmailTemplate` value and a
`height` prop. Everything else is optional.

```tsx
import React from 'react';
import { EmailEditorProvider } from '@go-mailer/easy-email-editor';
import { GoMailerLayout } from '@go-mailer/easy-email-extensions';
import { BlockManager, BasicType, AdvancedType } from '@go-mailer/easy-email-core';

// A blank starting template
const BLANK_TEMPLATE = {
  subject: 'My first email',
  subTitle: '',
  content: BlockManager.getBlockByType(BasicType.PAGE)!.create({}),
};

export function EmailPage() {
  const handleSave = (values: typeof BLANK_TEMPLATE) => {
    console.log('Save JSON:', JSON.stringify(values.content));
  };

  return (
    <EmailEditorProvider
      data={BLANK_TEMPLATE}
      onSubmit={handleSave}
      height="calc(100vh - 60px)"  // required: sets editor canvas height
    >
      {(formState, formApi) => (
        <GoMailerLayout>
          <button onClick={() => formApi.submit()}>Save</button>
        </GoMailerLayout>
      )}
    </EmailEditorProvider>
  );
}
```

### `EmailEditorProvider` props

| Prop | Type | Required | Description |
|---|---|---|---|
| `data` | `IEmailTemplate` | ✅ | Initial email JSON |
| `height` | `string` | ✅ | CSS height for the editor container (e.g. `"800px"`, `"calc(100vh - 60px)"`) |
| `onSubmit` | `(values: IEmailTemplate) => void` | — | Called when the form is submitted |
| `validationSchema` | `(values) => object \| undefined` | — | react-final-form validate function |
| `autoComplete` | `boolean` | — | Auto-wrap dropped blocks in required parents (default: `true`) |
| `mergeTags` | `object` | — | Merge tag tree for personalisation popover |
| `mergeTagGenerate` | `(tag: string) => string` | — | How to render a merge tag in HTML (e.g. `{{first_name}}`) |
| `onUploadImage` | `(file: Blob) => Promise<string>` | — | Image upload handler; return the public URL |
| `fontList` | `{ value: string; label: string }[]` | — | Custom font list for the font-family picker |
| `onAddCollection` | `(block: IBlockData) => Promise<void>` | — | Save a block to a collection |
| `onRemoveCollection` | `(block: IBlockData) => Promise<void>` | — | Remove a block from a collection |
| `collections` | `IBlockData[]` | — | Saved blocks shown in the palette |

---

## 5. GoMailer Layout (recommended)

`GoMailerLayout` is the **plug-and-play** layout component. It provides:

- **Left panel** — block palette (Content / Presets / Layout tabs) with drag-and-drop
- **Centre canvas** — dot-grid stage, floating mode toolbar (Edit / Desktop / Mobile), undo/redo
- **Right panel** — attribute editor that slides in when a block is selected
- **Interactive overlays** — hover labels, focus dashed outline, block action toolbar (duplicate, delete, select parent, save to collection)

```tsx
import { GoMailerLayout } from '@go-mailer/easy-email-extensions';

<GoMailerLayout
  showSourceCode={false}  // show MJML/JSON source tabs (default: false)
  jsonReadOnly={false}    // make the JSON tab read-only  (default: false)
  mjmlReadOnly={true}     // make the MJML tab read-only  (default: true)
>
  {/* Optional: inject extra UI (e.g. a Save button) as children */}
  <MyToolbar />
</GoMailerLayout>
```

### Visual design system

| Token | Value | Used for |
|---|---|---|
| Background | `#e8e4e0` + 22 px dot grid | Stage background |
| Surface | `#ffffff` | Panels, cards |
| Border | `rgba(26,24,20,0.09)` | Subtle dividers |
| Accent / focus | `#6366f1` (indigo-500) | Active states, selection ring |
| Selected outline | `3px dashed #6366f1` | Selected block on canvas |
| Hover outline | `3px dashed rgba(99,102,241,0.6)` | Hovered block on canvas |
| Page outline | `3px dashed rgba(26,24,20,0.22)` | Root page boundary |
| Font | Inter, DM Sans, -apple-system | All UI text |

### Built-in preset blocks

The Presets tab ships with ready-to-use sections:

| Preset | Description |
|---|---|
| Header / Hero | Full-width hero banner with headline and CTA button |
| Single Product | Centred single-product card (image, title, price, button) |
| Products (3-up) | Three product cards side by side |
| Quote | Pull-quote with decorative line |
| Video | Clickable thumbnail that links to a video URL |
| Navbar | Top navigation bar (white background, logo + links) |

### VideoBlock (custom block)

`GoMailerLayout` automatically registers the `go-mailer-video` custom block.
It renders as a clickable thumbnail image linked to any URL —
compatible with all email clients.

In the attribute panel users set:
- **Thumbnail image** — the visible image src
- **Video link** — the href when the image is clicked
- **Width** — block width in px

---

## 6. Working with Email Data

### Loading a saved email

Pass the stored JSON as the `data` prop. The editor re-initialises whenever
`data` changes (using `enableReinitialize`).

```tsx
const [template, setTemplate] = useState<IEmailTemplate>(savedJson);

<EmailEditorProvider data={template} …>
```

### Saving

```tsx
<EmailEditorProvider
  data={template}
  onSubmit={(values) => {
    // values.content is the full IEmailTemplate
    await api.saveEmail(values);
  }}
>
  {(_, formApi) => (
    <>
      <GoMailerLayout />
      <button onClick={() => formApi.submit()}>Save</button>
    </>
  )}
</EmailEditorProvider>
```

### Accessing state imperatively (inside the provider)

```tsx
import { useBlock, useEditorContext } from '@go-mailer/easy-email-editor';

function MyComponent() {
  const { values } = useEditorContext().formState;  // full IEmailTemplate
  const { focusBlock, addBlock, removeBlock } = useBlock();
}
```

### Generating HTML for sending

Use `@go-mailer/easy-email-core`'s rendering utilities to convert the JSON to HTML:

```tsx
import { JsonToMjml } from '@go-mailer/easy-email-editor';
import mjml2html from 'mjml-browser';

function getEmailHtml(content: IEmailTemplate['content']): string {
  const mjml = JsonToMjml({
    data: content,
    mode: 'production',
    context: content,
  });
  const { html } = mjml2html(mjml, { validationLevel: 'skip' });
  return html;
}
```

---

## 7. AI Assistant Integration

Three hooks (exported from the packages) give an AI assistant complete,
structured read access to everything visible in the editor — including the
currently **highlighted text**.

### Quick start

```tsx
import { useAIContext } from '@go-mailer/easy-email-extensions';

// Must be mounted inside <EmailEditorProvider>
function AIPanel() {
  const ctx = useAIContext();

  return (
    <div>
      <p>Focused block: {ctx.focusIdx}</p>
      <p>Highlighted: "{ctx.selectedText}"</p>
      <p>Full email text:</p>
      <pre>{ctx.emailPlainText}</pre>
    </div>
  );
}
```

### `useAIContext()` — full reference

Returned object (`AIEmailContext`):

| Field | Type | Description |
|---|---|---|
| `emailTemplate` | `IEmailTemplate` | Complete email JSON (content tree, subject, subTitle) |
| `pageData` | `IPage` | Root page block |
| `focusIdx` | `string` | Dot-path of the selected block, e.g. `"content.children.[0].children.[1]"` |
| `focusBlock` | `IBlockData \| null` | The raw selected block node |
| `focusBlockPlainText` | `string` | Plain text extracted from the selected block |
| `selection` | `{ text: string; blockIdx: string }` | Live text-selection info |
| `selectedText` | `string` | Shorthand — the highlighted string, `""` if none |
| `blockSummaries` | `AIBlockSummary[]` | Flat list of every block in the email |
| `emailPlainText` | `string` | Entire email as plain text (all blocks joined) |

`AIBlockSummary` fields:

| Field | Type | Description |
|---|---|---|
| `idx` | `string` | Block path in the JSON tree |
| `type` | `string` | MJML type, e.g. `"advanced_text"`, `"advanced_image"` |
| `title` | `string \| undefined` | Block title if set |
| `plainText` | `string` | Plain-text content (HTML tags stripped) |
| `alt` | `string` | Image alt text |
| `href` | `string` | Link / button URL |

### Sending context to an LLM

```tsx
function AIAssistant() {
  const ctx = useAIContext();

  const ask = async (userQuestion: string) => {
    const systemPrompt = `
You are an email design assistant.
The user is editing an email with the following content:

---
Subject: ${ctx.emailTemplate.subject}
---
${ctx.emailPlainText}
---

${ctx.selectedText
  ? `The user has highlighted: "${ctx.selectedText}"`
  : 'No text is currently highlighted.'}

${ctx.focusBlockPlainText
  ? `The selected block contains: "${ctx.focusBlockPlainText}"`
  : ''}
    `.trim();

    const response = await fetch('/api/ai', {
      method: 'POST',
      body: JSON.stringify({ system: systemPrompt, user: userQuestion }),
    });
    return response.json();
  };
}
```

### Lower-level hooks (from `easy-email-editor`)

If you need finer control:

```tsx
import {
  useEditorContent,   // full state object (without plain-text extractions)
  useSelectedText,    // just the text selection
} from '@go-mailer/easy-email-editor';

const { text, blockIdx } = useSelectedText();
// text     → the highlighted string
// blockIdx → the focusIdx of the block that owns the selection
```

---

## 8. Custom Blocks

Register a custom block before rendering the editor. `GoMailerLayout` already
registers `go-mailer-video` for you — this pattern shows how to add your own.

```tsx
import {
  BlockManager,
  createCustomBlock,
  BasicType,
  IBlockData,
} from '@go-mailer/easy-email-core';
import {
  BlockAttributeConfigurationManager,
} from '@go-mailer/easy-email-extensions';

// 1. Define the block type key
export const MyBlockType = 'my-custom-block';

// 2. Define the data shape
export type IMyBlock = IBlockData<
  { 'background-color': string },
  { content: string }
>;

// 3. Create the block
export const MyBlock = createCustomBlock<IMyBlock>({
  name: 'My Block',
  type: MyBlockType,
  validParentType: [BasicType.COLUMN, 'advanced_column'],
  create: (payload) => ({
    type: MyBlockType,
    data: { value: { content: 'Hello!' } },
    attributes: { 'background-color': '#ffffff' },
    children: [],
    ...payload,
  }),
  render: ({ data }) => (
    <div style={{ background: data.attributes['background-color'] }}>
      {data.data.value.content}
    </div>
  ),
});

// 4. Register (idempotent — safe to call multiple times)
BlockManager.registerBlocks({ [MyBlockType]: MyBlock });

// 5. Register its attribute panel (optional)
import { MyBlockPanel } from './MyBlockPanel';
BlockAttributeConfigurationManager.add({ [MyBlockType]: MyBlockPanel });

// 6. Add to the block palette
const categories = [
  {
    label: 'Custom',
    active: true,
    blocks: [{ type: MyBlockType }],
  },
];

<GoMailerLayout categories={categories} />
```

---

## 9. Merge Tags & Personalisation

Merge tags let users insert personalisation tokens (e.g. `{{first_name}}`)
into their email content.

```tsx
const mergeTags = {
  contact: {
    label: 'Contact',
    children: {
      first_name: { label: 'First name', value: '{{contact.first_name}}' },
      last_name:  { label: 'Last name',  value: '{{contact.last_name}}' },
      email:      { label: 'Email',      value: '{{contact.email}}' },
    },
  },
};

<EmailEditorProvider
  data={template}
  mergeTags={mergeTags}
  mergeTagGenerate={(tag) => `{{${tag}}}`}
>
```

---

## 10. Hooks Reference

All hooks must be called **inside** `<EmailEditorProvider>`.

### From `@go-mailer/easy-email-editor`

| Hook | Returns | Description |
|---|---|---|
| `useBlock()` | `{ focusBlock, addBlock, moveBlock, copyBlock, removeBlock, setValueByIdx, undo, redo, … }` | All block mutation operations + undo/redo |
| `useEditorContext()` | `{ formState, formHelpers, pageData, initialized }` | Raw form state and the root page node |
| `useFocusIdx()` | `{ focusIdx, setFocusIdx }` | The dot-path of the currently selected block |
| `useHoverIdx()` | `{ hoverIdx, setHoverIdx }` | The dot-path of the hovered block |
| `useActiveTab()` | `{ activeTab, setActiveTab }` | Current preview mode (`EDIT` / `PC` / `MOBILE`) |
| `useEditorProps()` | `PropsProviderProps` | The props passed to `<EmailEditorProvider>` |
| `useSelectedText()` | `{ text: string, blockIdx: string }` | Live text selection inside the canvas |
| `useEditorContent()` | `EditorContent` | Aggregated: template + focusBlock + selection |
| `useFocusBlockLayout()` | `{ top, left, width, height, … }` | Bounding box of the focused block in the DOM |

### From `@go-mailer/easy-email-extensions`

| Hook | Returns | Description |
|---|---|---|
| `useAIContext()` | `AIEmailContext` | Complete AI-ready context (template + plain text + selection) |
| `usePersonalization()` | personalization helpers | Merge tag utilities |
| `useAddToCollection()` | `{ modal, setModalVisible }` | "Save block" dialog control |

---

## 11. Event System

Subscribe to editor lifecycle events without prop-drilling.

```tsx
import { EventManager, EventType } from '@go-mailer/easy-email-editor';

// Listen
const handler = ({ currentTab, nextTab }) => {
  console.log(`Tab changing from ${currentTab} to ${nextTab}`);
  return true; // return false to cancel the transition
};
EventManager.on(EventType.ACTIVE_TAB_CHANGE, handler);

// Unlisten (e.g. in useEffect cleanup)
EventManager.off(EventType.ACTIVE_TAB_CHANGE, handler);
```

| Event | Payload | Description |
|---|---|---|
| `EventType.FOCUS_IDX_CHANGE` | — | Fired when the selected block changes |
| `EventType.ADD_BLOCK` | — | Fired after a block is added |
| `EventType.REMOVE_BLOCK` | — | Fired after a block is removed |
| `EventType.ACTIVE_TAB_CHANGE` | `{ currentTab, nextTab }` | Fires before tab changes; return `false` to cancel |
| `EventType.SELECTION_CHANGE` | — | Fired when the user's text selection changes |

---

## 12. TypeScript Types

Key types exported from `@go-mailer/easy-email-core`:

```ts
// The top-level email object you save/load
interface IEmailTemplate {
  content: IPage;   // root block (type: 'page')
  subject: string;
  subTitle: string;
}

// A single block node in the tree
interface IBlockData<Attr = any, Data = any> {
  type: string;
  title?: string;
  data: {
    value: Data;
    hidden?: boolean | string;
  };
  attributes: Attr & { 'css-class'?: string };
  children: IBlockData[];
}

// Selection state
interface TextSelectionInfo {
  text: string;      // the highlighted string, '' if none
  blockIdx: string;  // focusIdx path of the owning block, '' if unknown
}

// Full aggregated editor state
interface EditorContent {
  emailTemplate: IEmailTemplate;
  pageData: IPage;
  focusIdx: string;
  focusBlock: IBlockData | null;
  selection: TextSelectionInfo;
}

// AI-ready context (superset of EditorContent)
interface AIEmailContext extends EditorContent {
  blockSummaries: AIBlockSummary[];
  emailPlainText: string;
  focusBlockPlainText: string;
  selectedText: string;
}

interface AIBlockSummary {
  idx: string;
  type: string;
  title?: string;
  plainText: string;
  alt: string;
  href: string;
}
```

---

*For maintenance notes and package internals, see [MAINTENANCE.md](./MAINTENANCE.md).*
