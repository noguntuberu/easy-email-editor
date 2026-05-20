# Email Template Authoring Guide for Agents

A reference for Node.js agents (LLM-driven or otherwise) that need to **produce
JSON email templates** consumable by `@go-mailer/easy-email-editor`.

The editor stores templates as a single JSON tree. This document describes that
tree: the root shape, every block type, the rules for nesting, what attributes
each block accepts, and how to assemble valid output.

---

## 1. The template is a tree of blocks

A template is **one root block of type `page`**. Every other block lives inside
it as a descendant. Each block has the shape:

```ts
{
  type: string,           // block-type identifier (see §3)
  data: {
    value: { ... }        // content / runtime data (text, image list, etc.)
  },
  attributes: { ... },    // visual / structural attributes (MJML attrs)
  children: IBlockData[]  // nested blocks; may be empty []
}
```

Three rules apply to **every** block:

1. `type`, `data.value`, `attributes`, and `children` are always present.
   Use `{}` / `[]` if there is nothing to put in them.
2. **Attribute keys are kebab-case strings**: `background-color`, not
   `backgroundColor`. Values are always strings (`"20px"`, `"#ffffff"`,
   `"center"`, etc.). Never numbers.
3. The set of types you may put inside a given parent is **fixed** — see
   the parent matrix in §4.

---

## 2. Build templates the way a user does

> **Read this section first.** It is the recommended workflow. Sections 3+
> are reference material you only need when the recipes here don't cover
> a request.

A human using the GoMailer editor has three things in the left panel:

| Panel section | What it contains | When to use it |
|---|---|---|
| **Content** | Single widgets — Text, Image, Button, Divider, Spacer, Hero, Wrapper, Navbar, Accordion, **Video** (custom) | Filling existing rows with content |
| **Presets** | Pre-built section/footer recipes — Logo + Tagline, Logo + Nav, Hero Banner, Single Product, Products (3-up), Testimonial, Footer | Building entire rows in one shot |
| **Layout** | Empty 1- / 2- / 3- / 4-column section skeletons | When no preset fits and you need a custom row |

The user **drags items from these three lists into the canvas**, top to
bottom, then clicks each one to edit its content. Mirror that exact
sequence:

### Step 1 — Start from the empty page

Always begin with the page skeleton in §2.1 below. It is the default
state of a brand-new email in the editor (one section, one column, one
empty text block). **Replace the placeholder text block** with your real
content; do not append to it.

#### 2.1 The default empty page

```json
{
  "type": "page",
  "data": {
    "value": {
      "breakpoint": "480px",
      "headAttributes": "",
      "font-size": "14px",
      "font-weight": "400",
      "line-height": "1.7",
      "headStyles": [],
      "fonts": [],
      "responsive": true,
      "font-family": "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "text-color": "#000000"
    }
  },
  "attributes": { "width": "600px" },
  "children": [ /* sections / wrappers go here, in visual order */ ]
}
```

### Step 2 — Compose top-to-bottom from the three palettes

For each visual row of the email (header → hero → body → footer), pick
**one** source in this order of preference:

1. **A preset from §9** — if a recipe matches the user's intent
   ("add a header", "add a product card", "add a footer"), drop the
   recipe's JSON into `page.children` verbatim, then customise the text
   / images / links inside it.
2. **A custom block from §8** — for editor-registered types like
   `go-mailer-video`, drop the block inside a `column` of an existing
   section.
3. **A layout skeleton + content widgets** — when no preset fits, start
   from one of the layout skeletons in §2.2 and fill its columns with
   content widgets from §2.3.

**Do not invent block types.** Every block you emit must come from one
of these three sources. The user has the same constraint — they cannot
make up widgets either.

#### 2.2 Layout skeletons (the "Layout" panel)

These are empty rows. Pick one, then add widgets inside each column.

**One column (full width)**

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "padding": "20px 0px", "background-color": "#ffffff" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px", "vertical-align": "top" },
      "children": [ /* widgets */ ]
    }
  ]
}
```

**Two columns (50 / 50)** — duplicate the column with `"width": "50%"`.
Other splits offered by the panel: `33/67`, `67/33`, `25/75`, `75/25`.

**Three columns** — three columns with `"width": "33.33%"` each. Other
splits: `25/25/50`, `50/25/25`.

**Four columns** — four columns at `"width": "25%"`.

#### 2.3 Content widgets (the "Content" panel)

These go **inside a `column`** (or inside a `hero`). They are the leaf
nodes of the tree — they have no children of their own (except the
`accordion` family, which is a self-contained sub-tree).

| Drag this widget | Emit this `type` | Required user input |
|---|---|---|
| Text | `text` | `data.value.content` (HTML allowed) |
| Image | `image` | `attributes.src` |
| Button | `button` | `data.value.content`, `attributes.href` |
| Divider | `divider` | — (uses defaults) |
| Spacer | `spacer` | `attributes.height` |
| Social | `social` | `data.value.elements[]` (each needs `src` + `href`) |
| Navbar | `navbar` | `data.value.links[]` (each needs `content` + `href`) |
| Accordion | `accordion` (+ `accordion-element` children) | one title + one text per element |
| Hero | `hero` | `attributes.background-url` + child widgets |
| Wrapper | `wrapper` | child sections |
| **Video** (custom) | `go-mailer-video` | `attributes.src` + `attributes.href` |

Full attribute lists for each are in §3.

### Step 3 — Fill in the user's actual content

Once the structural tree is in place, walk through every block and
replace placeholder text, images, and links with the real values the
caller provided. Anything not supplied stays at the preset / widget
default — **never invent URLs, prices, or names**.

### Step 4 — Validate before returning

Run the §7 checklist. The most common mistakes are:

* Camel-case attribute keys (`backgroundColor` instead of `background-color`).
* Missing `children: []` on leaf widgets.
* Putting a content widget directly under `section` instead of wrapping
  it in a `column`.
* Inventing block types that aren't in the three palettes.

### Worked example — "Welcome email with logo, hero, two-column intro, and footer"

```json
{
  "type": "page",
  "data": {
    "value": {
      "breakpoint": "480px", "headAttributes": "", "font-size": "14px",
      "font-weight": "400", "line-height": "1.7", "headStyles": [],
      "fonts": [], "responsive": true,
      "font-family": "-apple-system, BlinkMacSystemFont, sans-serif",
      "text-color": "#000000"
    }
  },
  "attributes": { "width": "600px" },
  "children": [
    /* Row 1: preset 9.1 — Logo + Tagline header */
    /* Row 2: preset 9.3 — Hero Banner with CTA  */
    /* Row 3: layout 2-col (50/50) — image left, text right (pattern in §5) */
    /* Row 4: preset 9.7 — Footer wrapper        */
  ]
}
```

The agent's job is to drop those four sub-trees into `children` in
order, then fill each one with the supplied logo URL, hero copy,
intro text, and CTA targets.

---

## 2.5 Skeleton of the smallest valid template (legacy reference)

This is the same as §2.1 above plus a single hello-world text block — kept
here so existing examples in §3 can refer back to it.

```json
{
  "type": "page",
  "data": {
    "value": {
      "breakpoint": "480px",
      "headAttributes": "",
      "font-size": "14px",
      "font-weight": "400",
      "line-height": "1.7",
      "headStyles": [],
      "fonts": [],
      "responsive": true,
      "font-family": "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "text-color": "#000000"
    }
  },
  "attributes": {
    "width": "600px"
  },
  "children": [
    {
      "type": "section",
      "data": { "value": {} },
      "attributes": {
        "padding": "20px 0px 20px 0px",
        "background-color": "#ffffff"
      },
      "children": [
        {
          "type": "column",
          "data": { "value": {} },
          "attributes": {
            "padding": "0px",
            "vertical-align": "top",
            "background-color": "#ffffff"
          },
          "children": [
            {
              "type": "text",
              "data": { "value": { "content": "Hello, world." } },
              "attributes": {
                "padding": "10px 25px",
                "align": "left"
              },
              "children": []
            }
          ]
        }
      ]
    }
  ]
}
```

That tree is what you submit to the editor / API. **Do not wrap it in any
envelope.** The whole file is one `page` object.

---

## 3. Block catalogue

There are two namespaces of types:

* **Basic types** — `page`, `section`, `column`, etc. Use these in raw JSON.
  Always lowercase.
* **Advanced types** — `advanced_text`, `advanced_image`, etc. These are
  thin UI wrappers around the basic types. **Agents should emit basic
  types only.** Advanced versions only matter inside the editor's
  attribute panel.

Below: every basic type, its purpose, where it can appear, and what its
`data.value` and `attributes` accept. Attributes marked **(req)** are
expected by MJML even if the editor will compute defaults.

---

### `page` — root

The single root of the document.

* **Children:** `wrapper`, `section`, `hero`, `raw`
* **`data.value`:**
  | key | type | notes |
  |---|---|---|
  | `breakpoint` | `string` | mobile breakpoint, e.g. `"480px"` |
  | `responsive` | `boolean` | usually `true` |
  | `font-family` | `string` | document-wide default font stack |
  | `font-size` | `string` | e.g. `"14px"` |
  | `font-weight` | `string` | e.g. `"400"` |
  | `line-height` | `string` | e.g. `"1.7"` |
  | `text-color` | `string` | hex |
  | `content-background-color` | `string?` | applied to all sections/wrappers |
  | `headAttributes` | `string` | raw MJML head fragment, usually `""` |
  | `headStyles` | `[]` | extra `<mj-style>` blocks |
  | `fonts` | `[{name, href}]` | web-font links |
  | `extraHeadContent` | `string?` | raw HTML for `<head>` |
  | `user-style` | `{content, inline?: "inline"}?` | custom CSS |
* **`attributes`:**
  | key | required | example |
  |---|---|---|
  | `width` | yes | `"600px"` |
  | `background-color` | no | hex — but the editor strips this visually |

---

### `wrapper` — full-width container, often unused

Lets you group several sections under one shared frame.

* **Parents:** `page`
* **Children:** `section`
* **`data.value`:** `{}` (none)
* **`attributes`:**
  | key | example | notes |
  |---|---|---|
  | `padding` | `"20px 0px 20px 0px"` | shorthand |
  | `background-color` | hex | |
  | `border` | `"none"` or `"1px solid #ccc"` | |
  | `border-radius` | `"8px"` | |
  | `direction` | `"ltr"` \| `"rtl"` | |
  | `text-align` | `"left"` \| `"center"` \| `"right"` | |
  | `full-width` | `"full-width"` | escape page width |

---

### `section` — horizontal row, holds columns

The most common block. One section = one row.

* **Parents:** `page`, `wrapper`
* **Children:** `column`, `group`
* **`data.value`:** `{}` — there is also an internal `noWrap` flag, you can
  omit it.
* **`attributes`:**
  | key | example | notes |
  |---|---|---|
  | `padding` | `"20px 0px"` | |
  | `background-color` | hex | |
  | `background-url` | URL | image background |
  | `background-repeat` | `"repeat"` \| `"no-repeat"` | |
  | `background-size` | `"cover"` \| `"auto"` \| `"100%"` | |
  | `background-position` | `"top center"` etc. | |
  | `border` | `"none"` or CSS shorthand | |
  | `border-radius` | `"12px"` | |
  | `direction` | `"ltr"` \| `"rtl"` | |
  | `text-align` | `"center"` | |
  | `full-width` | `"full-width"` | |

---

### `column` — vertical stack inside a section

Holds the actual content widgets.

* **Parents:** `section`, `group`
* **Children:** `text`, `image`, `button`, `divider`, `spacer`, `social`,
  `navbar`, `accordion`, `carousel`, `table`, `raw`
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example |
  |---|---|
  | `padding` | `"0px"` |
  | `background-color` | hex |
  | `border` | `"none"` |
  | `border-radius` | `"8px"` |
  | `vertical-align` | `"top"` \| `"middle"` \| `"bottom"` |
  | `width` | `"50%"`, `"200px"` — share of section width |

When a section has *N* columns, set each column's `width` so the percents
sum to 100%, OR omit `width` entirely and let MJML divide evenly.

---

### `group` — keep columns side-by-side on mobile

Wrap two or more columns in a `group` if they should NOT stack vertically
on small screens.

* **Parents:** `section`
* **Children:** `column`
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example |
  |---|---|
  | `vertical-align` | `"top"` |
  | `direction` | `"ltr"` |
  | `background-color` | hex |
  | `width` | `"50%"` |

---

### `text` — paragraph / heading

* **Parents:** `column`, `hero`
* **`data.value`:**
  | key | type | notes |
  |---|---|---|
  | `content` | `string` | **HTML allowed** — `<h1>`, `<p>`, `<a>`, `<strong>`, `<em>`, `<br>`, `<ul>`, `<li>` |
* **`attributes`:**
  | key | example |
  |---|---|
  | `padding` | `"10px 25px"` |
  | `align` | `"left"` \| `"center"` \| `"right"` \| `"justify"` |
  | `color` | hex |
  | `font-family` | font stack |
  | `font-size` | `"16px"` |
  | `font-weight` | `"400"` \| `"700"` |
  | `font-style` | `"normal"` \| `"italic"` |
  | `line-height` | `"1.5"` |
  | `letter-spacing` | `"0.5px"` |
  | `text-decoration` | `"underline"` \| `"none"` |
  | `text-transform` | `"uppercase"` \| `"lowercase"` \| `"capitalize"` |
  | `container-background-color` | hex (fills the cell behind the text) |
  | `height` | `"auto"` or fixed px |

For headings, write `<h1 style="margin:0">…</h1>` inside `content` rather
than relying on attributes.

---

### `image`

* **Parents:** `column`, `hero`
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example |
  |---|---|
  | `src` | `"https://…/foo.png"` (**required**) |
  | `alt` | `"Product photo"` |
  | `href` | URL — wraps the image in a link |
  | `target` | `"_blank"` |
  | `width` | `"600px"` or `"100%"` |
  | `height` | `"auto"` or fixed px |
  | `align` | `"center"` |
  | `padding` | `"0px"` |
  | `border` | `"none"` |
  | `container-background-color` | hex |

---

### `button`

* **Parents:** `column`, `hero`
* **`data.value`:**
  | key | type |
  |---|---|
  | `content` | button label, plain text or short HTML |
* **`attributes`:**
  | key | example |
  |---|---|
  | `href` | URL (**required** for it to do anything) |
  | `target` | `"_blank"` |
  | `background-color` | hex |
  | `color` | hex (text colour) |
  | `font-size` | `"14px"` |
  | `font-weight` | `"600"` |
  | `border-radius` | `"6px"` |
  | `border` | `"none"` |
  | `padding` | outer cell padding |
  | `inner-padding` | actual button padding (`"12px 24px"`) |
  | `align` | `"left"` \| `"center"` \| `"right"` |
  | `text-align` | `"center"` |
  | `width` | `"200px"` (omit for auto) |
  | `height` | px or omit |
  | `container-background-color` | hex |

---

### `divider` — horizontal rule

* **Parents:** `column`, `hero`
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example |
  |---|---|
  | `border-color` | hex |
  | `border-style` | `"solid"` \| `"dashed"` \| `"dotted"` |
  | `border-width` | `"1px"` |
  | `width` | `"100%"` or `"50%"` |
  | `align` | `"left"` \| `"center"` \| `"right"` |
  | `padding` | `"10px 0"` |
  | `container-background-color` | hex |

---

### `spacer` — vertical empty space

* **Parents:** `column`, `hero`
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example |
  |---|---|
  | `height` | `"20px"` (**required**) |
  | `padding` | `"0px"` |
  | `container-background-color` | hex |

---

### `social` — row of social-network icons

* **Parents:** `column`, `hero`
* **`data.value`:**
  ```ts
  {
    elements: Array<{
      src: string,         // icon URL (required)
      href?: string,       // link URL
      target?: string,     // usually "_blank"
      content?: string,    // label next to icon (omit for icon-only)
      alt?: string,
      'background-color'?: string,
      'border-radius'?: string,
      // …per-element overrides of the section attributes
    }>
  }
  ```
* **`attributes`:**
  | key | example |
  |---|---|
  | `mode` | `"horizontal"` \| `"vertical"` |
  | `align` | `"center"` |
  | `icon-size` | `"24px"` |
  | `icon-height` | `"24px"` |
  | `icon-padding` | `"0px"` |
  | `text-padding` | `"4px 4px 4px 0"` |
  | `padding` | outer container padding |
  | `inner-padding` | spacing between icons |
  | `color` | label colour |
  | `font-size` | label size |
  | `border-radius` | applied to icon backgrounds |
  | `container-background-color` | hex |

---

### `navbar` — horizontal menu of links

* **Parents:** `column`, `hero`
* **`data.value`:**
  ```ts
  {
    links: Array<{
      content: string,   // link text (required)
      href?: string,
      target?: string,
      color?: string,
      'font-size'?: string,
      'font-weight'?: string,
      padding?: string
    }>
  }
  ```
* **`attributes`:**
  | key | example |
  |---|---|
  | `align` | `"center"` |
  | `hamburger` | `"hamburger"` to enable mobile collapse |
  | `ico-color` | hamburger icon colour |
  | `ico-font-size` | `"30px"` |
  | `ico-padding` | `"10px"` |
  | `ico-align` | `"center"` |

---

### `hero` — full-width banner with overlaid content

* **Parents:** `page`, `wrapper`
* **Children:** `text`, `image`, `button`, `divider`, `spacer`, `social`,
  `navbar`, `raw` (any column-level widget)
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example |
  |---|---|
  | `mode` | `"fluid-height"` \| `"fixed-height"` (**required**) |
  | `height` | `"400px"` (only when fixed-height) |
  | `background-color` | hex |
  | `background-url` | URL |
  | `background-position` | `"center center"` |
  | `background-width` | `"100%"` |
  | `background-height` | `"400px"` |
  | `padding` | `"60px 0"` |
  | `vertical-align` | `"top"` \| `"middle"` \| `"bottom"` |
  | `border-radius` | hex |

---

### `accordion` — collapsible sections

* **Parents:** `column`, `hero`
* **Children:** one or more `accordion-element`
* `accordion-element`'s children are exactly: one `accordion-title` and
  one `accordion-text`.

```json
{
  "type": "accordion",
  "data": { "value": {} },
  "attributes": {},
  "children": [
    {
      "type": "accordion-element",
      "data": { "value": {} },
      "attributes": {},
      "children": [
        {
          "type": "accordion-title",
          "data": { "value": { "content": "Question?" } },
          "attributes": {},
          "children": []
        },
        {
          "type": "accordion-text",
          "data": { "value": { "content": "<p>Answer.</p>" } },
          "attributes": {},
          "children": []
        }
      ]
    }
  ]
}
```

---

### `carousel` — image carousel (advanced; use sparingly)

* **Parents:** `column`, `hero`
* **`data.value`:**
  ```ts
  {
    images: Array<{ src: string, href?: string, target?: string, alt?: string }>
  }
  ```
* **`attributes`:** styling controls (`border-radius`, `tb-color`,
  `tb-border` for thumbnails, etc.). Most clients (Outlook, Gmail) fall
  back to the first image.

---

### `table` — basic static table

* **Parents:** `column`, `hero`
* **`data.value`:** `{ content: "<tr><td>…</td></tr>…" }` — raw table-row
  HTML.
* **`attributes`:**
  | key | example |
  |---|---|
  | `align` | `"left"` |
  | `cellpadding` | `"4"` |
  | `cellspacing` | `"0"` |
  | `width` | `"100%"` |
  | `font-size` | `"13px"` |
  | `color` | hex |

---

### `raw` — escape hatch, raw HTML/MJML

Use only when no other block expresses what you need.

* **Parents:** `page`, `wrapper`, `section`, `group`, `column`, `hero`
* **`data.value`:** `{ content: "<!-- any HTML or MJML -->" }`
* **`attributes`:** `{}`

---

## 4. Parent → child matrix (cheat-sheet)

| Parent  | Allowed children                                                                                                |
|---------|-----------------------------------------------------------------------------------------------------------------|
| page    | `wrapper`, `section`, `hero`, `raw`                                                                             |
| wrapper | `section`, `hero`, `raw`                                                                                        |
| section | `column`, `group`, `raw`                                                                                        |
| group   | `column`                                                                                                        |
| column  | `text`, `image`, `button`, `divider`, `spacer`, `social`, `navbar`, `accordion`, `carousel`, `table`, `raw`     |
| hero    | same as `column`                                                                                                |
| accordion          | `accordion-element`                                                                                  |
| accordion-element  | `accordion-title` + `accordion-text` (one of each)                                                   |

If you place a block inside an invalid parent, the editor will refuse to
render it.

---

## 5. Practical patterns

### A two-column "image left, text right" row

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "padding": "20px 0", "background-color": "#ffffff" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "width": "50%", "vertical-align": "middle", "padding": "0px" },
      "children": [
        {
          "type": "image",
          "data": { "value": {} },
          "attributes": {
            "src": "https://…/photo.jpg",
            "alt": "Photo",
            "width": "300px",
            "padding": "0px"
          },
          "children": []
        }
      ]
    },
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "width": "50%", "vertical-align": "middle", "padding": "20px" },
      "children": [
        {
          "type": "text",
          "data": { "value": { "content": "<h2 style=\"margin:0 0 8px\">Title</h2><p style=\"margin:0\">Body copy.</p>" } },
          "attributes": { "padding": "0px", "color": "#1a1814", "font-size": "14px", "line-height": "1.6" },
          "children": []
        },
        {
          "type": "spacer",
          "data": { "value": {} },
          "attributes": { "height": "16px" },
          "children": []
        },
        {
          "type": "button",
          "data": { "value": { "content": "Learn more" } },
          "attributes": {
            "href": "https://example.com",
            "background-color": "#6366f1",
            "color": "#ffffff",
            "border-radius": "6px",
            "padding": "0px",
            "inner-padding": "12px 24px",
            "font-size": "14px",
            "font-weight": "600",
            "align": "left"
          },
          "children": []
        }
      ]
    }
  ]
}
```

### A hero banner with overlay text + CTA

```json
{
  "type": "hero",
  "data": { "value": {} },
  "attributes": {
    "mode": "fixed-height",
    "height": "320px",
    "background-url": "https://…/hero.jpg",
    "background-color": "#1a1814",
    "background-position": "center center",
    "padding": "0px",
    "vertical-align": "middle"
  },
  "children": [
    {
      "type": "text",
      "data": { "value": { "content": "<h1 style=\"margin:0;color:#fff;font-size:36px\">Big idea</h1>" } },
      "attributes": { "align": "center", "padding": "20px" },
      "children": []
    },
    {
      "type": "button",
      "data": { "value": { "content": "Get started" } },
      "attributes": {
        "href": "https://example.com",
        "background-color": "#ffffff",
        "color": "#1a1814",
        "border-radius": "6px",
        "inner-padding": "12px 28px",
        "align": "center"
      },
      "children": []
    }
  ]
}
```

### A footer with social row and small print

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "padding": "30px 0", "background-color": "#f5f3f0" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px" },
      "children": [
        {
          "type": "social",
          "data": {
            "value": {
              "elements": [
                { "src": "https://…/twitter.png", "href": "https://twitter.com/co" },
                { "src": "https://…/instagram.png", "href": "https://instagram.com/co" },
                { "src": "https://…/linkedin.png", "href": "https://linkedin.com/company/co" }
              ]
            }
          },
          "attributes": { "mode": "horizontal", "align": "center", "icon-size": "24px", "padding": "0px" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "© 2026 Company. All rights reserved." } },
          "attributes": { "align": "center", "color": "#7a7570", "font-size": "11px", "padding": "12px 25px 0" },
          "children": []
        }
      ]
    }
  ]
}
```

---

## 6. Merge tags / personalisation

Anywhere a string is allowed (text content, button label, href, image
`alt`, etc.) you can embed merge tags using **double curly braces**:

```
Hello {{ user.first_name }},
```

The editor and Go-Mailer's renderer will substitute these at send time
from the recipient's data. If a merge tag may be missing, write a default
inline:

```
Hello {{ user.first_name | default: "there" }},
```

Do not invent merge tag names. Only use names that the consuming system
exposes via its merge-tag dictionary.

---

## 7. Output checklist

Before returning JSON to the caller, verify:

1. The root is `{"type":"page", …}` with **no enclosing object or array**.
2. Every block has the four required keys (`type`, `data`, `attributes`,
   `children`) — even if `children: []`.
3. All `attributes` keys are kebab-case strings; all values are strings.
4. Every parent type matches the child types it is allowed to hold (§4).
5. All `image.attributes.src` and `button.attributes.href` are absolute
   URLs (`https://…`).
6. `column.attributes.width` percentages within a section sum to 100%
   (or are all omitted).
7. `spacer.attributes.height` is set.
8. Output is **valid JSON** — no trailing commas, no comments, no JS
   shorthand.

If unsure about a block, prefer omitting an attribute over guessing —
the editor will fall back to its registered default.

---

## 8. Custom blocks shipped with GoMailerLayout

The host app registers extra block types beyond the MJML basics. These are
fully first-class — emit them just like any other type.

### `go-mailer-video` — clickable video thumbnail

A click-through "play button" image (no inline player; email clients
don't allow `<video>`). Renders as an `image` linked to the video URL.

* **Parents:** `column`
* **`data.value`:** `{}`
* **`attributes`:**
  | key | example | notes |
  |---|---|---|
  | `src` | `"https://…/thumbnail.jpg"` | thumbnail image (**required**) |
  | `href` | `"https://youtu.be/…"` | video URL (opens in new tab) |
  | `width` | `"600px"` or `"100%"` | rendered width |
  | `container-background-color` | hex | cell behind the thumbnail |

```json
{
  "type": "go-mailer-video",
  "data": { "value": {} },
  "attributes": {
    "src": "https://files.example.com/video-thumb.jpg",
    "href": "https://youtu.be/dQw4w9WgXcQ",
    "width": "600px",
    "container-background-color": "#ffffff"
  },
  "children": []
}
```

### Other custom blocks

If the integrating application has registered additional types via
`BlockManager.registerBlocks(...)`, they will be listed in the editor's
custom-blocks panel. Ask the integrator for their schemas; the rules
remain the same — `type`, `data.value`, `attributes`, `children`.

---

## 9. Predefined presets (recipes you can reproduce)

The editor's "Presets" panel shows ready-made compositions of standard
blocks. There are **no new types** here — each preset is just a `section`
(or `wrapper`) tree the agent can emit verbatim. Use these as templates
when the user asks for a familiar layout like "header", "product card",
or "footer".

### 9.1 Header — Logo + Tagline (centered)

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "background-color": "#ffffff", "padding": "28px 0px 20px" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px 24px" },
      "children": [
        {
          "type": "image",
          "data": { "value": {} },
          "attributes": { "src": "https://…/logo.png", "width": "140px", "padding": "0px 0px 8px", "align": "center" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;font-weight:700;font-size:18px;margin:0;\">Company Name</p>" } },
          "attributes": { "padding": "0px 24px 4px", "font-size": "18px" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;color:#6b6660;margin:0;\">Your tagline or one-line description</p>" } },
          "attributes": { "padding": "0px 24px 0px", "font-size": "13px", "color": "#6b6660" },
          "children": []
        }
      ]
    }
  ]
}
```

### 9.2 Header — Logo + Nav

Two columns, vertically aligned middle. Use when the user wants a
top-of-email navigation bar.

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "background-color": "#ffffff", "padding": "16px 0px" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px 12px 0px 24px", "vertical-align": "middle", "width": "40%" },
      "children": [
        {
          "type": "image",
          "data": { "value": {} },
          "attributes": { "src": "https://…/logo.png", "width": "120px", "padding": "0px", "align": "left" },
          "children": []
        }
      ]
    },
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px", "vertical-align": "middle", "width": "60%" },
      "children": [
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:right;margin:0;\"><a href=\"#\" style=\"color:#1a1814;text-decoration:none;font-weight:500;margin-left:20px;\">Home</a><a href=\"#\" style=\"color:#1a1814;text-decoration:none;font-weight:500;margin-left:20px;\">Features</a><a href=\"#\" style=\"color:#1a1814;text-decoration:none;font-weight:500;margin-left:20px;\">Pricing</a></p>" } },
          "attributes": { "padding": "0px 24px 0px 12px", "font-size": "13px" },
          "children": []
        }
      ]
    }
  ]
}
```

### 9.3 Hero Banner (dark background + CTA)

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "background-color": "#1a1814", "padding": "48px 0px 40px" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px 24px" },
      "children": [
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;font-weight:700;font-size:28px;line-height:1.25;margin:0;color:#ffffff;\">Big Headline That Grabs Attention</p>" } },
          "attributes": { "padding": "0px 32px 12px", "font-size": "28px", "color": "#ffffff" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;color:#c8c4c0;margin:0;\">Supporting subtitle text that explains your key value proposition.</p>" } },
          "attributes": { "padding": "0px 32px 20px", "font-size": "15px", "color": "#c8c4c0" },
          "children": []
        },
        {
          "type": "button",
          "data": { "value": { "content": "Get Started" } },
          "attributes": {
            "href": "https://example.com",
            "background-color": "#6366f1",
            "color": "#ffffff",
            "font-size": "13px",
            "inner-padding": "10px 24px",
            "padding": "0px",
            "align": "center",
            "border-radius": "6px"
          },
          "children": []
        }
      ]
    }
  ]
}
```

### 9.4 Single Product Card

A bordered card holding image, name, price, and CTA. Sits inside a
warm-tinted section so the card "floats".

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "padding": "16px 24px", "background-color": "#f7f5f2" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": {
        "padding": "0px",
        "border": "1px solid rgba(26,24,20,0.08)",
        "background-color": "#ffffff",
        "border-radius": "8px"
      },
      "children": [
        {
          "type": "image",
          "data": { "value": {} },
          "attributes": { "src": "https://…/product.jpg", "width": "100%", "padding": "0px", "align": "center" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;font-weight:600;margin:0;\">Product Name</p>" } },
          "attributes": { "padding": "12px 16px 4px", "font-size": "14px" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;color:#6b6660;margin:0;\">$29.99</p>" } },
          "attributes": { "padding": "0px 16px 12px", "font-size": "13px" },
          "children": []
        },
        {
          "type": "button",
          "data": { "value": { "content": "Buy Now" } },
          "attributes": {
            "href": "https://example.com/buy",
            "background-color": "#6366f1",
            "color": "#ffffff",
            "border-radius": "6px",
            "inner-padding": "10px 24px",
            "padding": "0px 0px 16px",
            "align": "center",
            "font-size": "13px",
            "font-weight": "600"
          },
          "children": []
        }
      ]
    }
  ]
}
```

### 9.5 Products (3-up)

Three identical product cards in one row. Repeat the column shown in
9.4 (with `width: "33.33%"`) three times inside one `section` whose
`background-color` is `#f7f5f2`.

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "padding": "20px 8px", "background-color": "#f7f5f2" },
  "children": [
    /* column-card */, /* column-card */, /* column-card */
  ]
}
```

Each `column-card` follows the structure from 9.4 but with
`"width": "33.33%"` and slightly tighter padding (`"padding": "8px"`,
`"font-size": "13px"` on the name, `"font-size": "12px"` on the price,
image `"width": "160px"`).

### 9.6 Testimonial / Quote

```json
{
  "type": "section",
  "data": { "value": {} },
  "attributes": { "background-color": "#f7f5f2", "padding": "32px 0px" },
  "children": [
    {
      "type": "column",
      "data": { "value": {} },
      "attributes": { "padding": "0px" },
      "children": [
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;font-size:18px;font-style:italic;line-height:1.5;margin:0;\">&ldquo;This product changed the way we work. Highly recommended!&rdquo;</p>" } },
          "attributes": { "padding": "0px 24px", "font-size": "18px", "color": "#1a1814" },
          "children": []
        },
        {
          "type": "text",
          "data": { "value": { "content": "<p style=\"text-align:center;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;margin:0;\">— Jane Doe, Acme Inc.</p>" } },
          "attributes": { "padding": "12px 24px 0px", "font-size": "11px", "color": "#6b6660" },
          "children": []
        }
      ]
    }
  ]
}
```

### 9.7 Footer (social row + unsubscribe + copyright)

The footer wraps **two sections** in a `wrapper` so the whole footer
shares one background colour.

```json
{
  "type": "wrapper",
  "data": { "value": {} },
  "attributes": { "background-color": "#f7f5f2", "padding": "0px" },
  "children": [
    {
      "type": "section",
      "data": { "value": {} },
      "attributes": { "padding": "24px 0px 16px" },
      "children": [
        {
          "type": "column",
          "data": { "value": {} },
          "attributes": { "padding": "0px" },
          "children": [
            {
              "type": "social",
              "data": {
                "value": {
                  "elements": [
                    { "src": "https://files.go-mailer.com/images/c78f66243558c6935e896aae5d6ca636_facebook.png", "href": "https://facebook.com/co", "target": "_blank", "content": "" },
                    { "src": "https://files.go-mailer.com/images/e5ad6e950e3d5b7e2a87a7ac5b67bcf5_instagram.png", "href": "https://instagram.com/co", "target": "_blank", "content": "" },
                    { "src": "https://files.go-mailer.com/images/6352d995b0c2a0f882503daa1d99a2e7_twitter.png", "href": "https://x.com/co", "target": "_blank", "content": "" },
                    { "src": "https://files.go-mailer.com/images/4fa462bb6559d22aa463e908d64bf9de_linkedin.png", "href": "https://linkedin.com/company/co", "target": "_blank", "content": "" }
                  ]
                }
              },
              "attributes": {
                "align": "center",
                "padding": "0px 0px 12px",
                "icon-size": "22px",
                "icon-padding": "0px",
                "inner-padding": "0px 4px",
                "mode": "horizontal"
              },
              "children": []
            },
            {
              "type": "divider",
              "data": { "value": {} },
              "attributes": { "padding": "0px 24px 8px", "border-width": "1px", "border-color": "rgba(26,24,20,0.12)" },
              "children": []
            },
            {
              "type": "text",
              "data": { "value": { "content": "<p style=\"text-align:center;\"><a href=\"#\" style=\"color:#6366f1;text-decoration:underline;\">Unsubscribe</a> &nbsp;·&nbsp; <a href=\"#\" style=\"color:#6b6660;text-decoration:none;\">Privacy Policy</a></p>" } },
              "attributes": { "padding": "0px 24px 4px", "font-size": "12px", "color": "#6b6660" },
              "children": []
            },
            {
              "type": "text",
              "data": { "value": { "content": "<p style=\"text-align:center;color:#9a9590;margin:0;\">© 2026 Company. All rights reserved.</p>" } },
              "attributes": { "padding": "0px 24px 16px", "font-size": "11px", "color": "#9a9590" },
              "children": []
            }
          ]
        }
      ]
    }
  ]
}
```

---

## 10. Logo, image, and asset URLs

Presets in the editor use placeholder SVGs. **Agents must replace them
with real URLs** wherever a brand-aware image is needed (logo, hero,
product photos, social icons). Two safe sources:

* **`https://files.go-mailer.com/images/…`** — Go-Mailer's CDN. The
  social-icon URLs in the footer recipe (9.7) are stable and can be
  used for Facebook / Instagram / X / LinkedIn / TikTok rows.
* **Customer-provided URLs** — passed in by the calling system; trust
  them verbatim once validated as `https://` HTTPS URLs.

If no real URL is available, omit the `src`/`href` and let the editor
show its placeholder; do not fabricate URLs.
