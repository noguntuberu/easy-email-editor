# Go-Mailer Email Editor — Comprehensive Design Specification

> This document is written for a design or engineering agent with zero prior context. Every element, state, interaction, measurement, colour value, animation, and configuration option is described explicitly. Do not infer or assume defaults. Follow every instruction exactly.

---

## 1. FOUNDATIONS

### 1.1 Design Philosophy

This editor follows an Apple-influenced philosophy of **canvas-first, chrome-last**. The email being composed is the hero of the screen. All editor controls appear only when needed and disappear when not. There are no permanent sidebars. The user should feel like they are writing a document, not operating software.

Three principles govern every decision:
1. **Show controls only in context.** No panel is permanently visible. Toolbars appear when a block is selected. The block tray appears only when the user requests it. The config panel opens only when a block is clicked.
2. **One primary action at a time.** The user's focus is never split between competing panels.
3. **Every transition is animated.** Nothing snaps. Everything slides, fades, or springs.

---

### 1.2 Colour Tokens

Define these as CSS custom properties on `:root`. Use these exact values everywhere. Do not use any colour not listed here unless explicitly specified.

```
--cream:       #faf8f5       — page background
--paper:       #ffffff       — email canvas background
--ink:         #1a1814       — primary text, darkest UI elements
--ink-2:       #3d3a35       — secondary text, input values
--ink-3:       #7a7570       — tertiary text, labels, placeholders
--ink-4:       #b5b1ac       — muted text, section labels, hints
--ink-5:       #e2deda       — light borders, dividers, slider track
--ink-6:       #f0ede9       — input backgrounds, chip backgrounds, surface fills
--blue:        #43a5ff       — primary accent, selection rings, links, active states
--blue-dark:   #1e2f44       — email header block background
--green:       #03896c       — CTA button fill, success state, audience badge
--green-light: rgba(3,137,108,0.08) — audience badge background
--amber:       #ffaa2b       — defined but not used in current UI (reserved)
--border:      rgba(26,24,20,0.08)  — default border everywhere
--border-2:    rgba(26,24,20,0.13) — slightly stronger border for emphasis
```

### 1.3 Border Radius Tokens

```
--r:    10px   — default radius (inputs, drop-hint, send checks)
--r-lg: 16px   — medium radius (dropdown panel, column cards, image placeholder, tray chips)
--r-xl: 22px   — large radius (email canvas corners, tray, send sheet)
```

### 1.4 Size Tokens

```
--bar-h:    54px   — top bar height
--config-w: 300px  — right config panel width when open
```

### 1.5 Typography

Import from Google Fonts:
```
Fraunces: italic + non-italic, optical size 9–144, weights 300, 400, 500
DM Sans: weights 300, 400, 500, 600
```

Apply globally:
- `font-family: 'DM Sans', sans-serif` on `body`
- `-webkit-font-smoothing: antialiased` on `body`
- `font-family: 'Fraunces', serif` applied locally to display elements (logo, headings inside the email, panel titles, tray title, send sheet title)

**Never use Inter, Roboto, Arial, or any system font.** DM Sans is the UI font. Fraunces is the display/editorial font.

### 1.6 Animations

Define these keyframes globally:

```css
@keyframes upIn {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes dropDown {
  from { opacity: 0; transform: translateY(-6px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes popUp {
  from { opacity: 0; transform: translateY(4px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
```

---

## 2. PAGE LAYOUT

### 2.1 Overall Structure

The page is split into exactly three layers stacked by z-index:

1. **Fixed top bar** — 54px tall, spans full width, z-index 900
2. **Stage** — fixed, fills remaining viewport below top bar (top: 54px, left: 0, right: 0, bottom: 0), z-index below top bar, display: flex, overflow: hidden
3. **Overlays** — context bar, block tray, send sheet, toast — all `position: fixed`, z-index 700–9999

Inside the Stage, there are exactly two children laid out as a flex row:
- **Canvas scroll area** — `flex: 1`, scrollable vertically
- **Config panel** — `width: 0` by default, animates to `300px` when open

There are no left sidebars. There is no permanently visible right panel. Every editor control either floats or slides.

### 2.2 Page Background

Background colour: `--cream` (`#faf8f5`).

Apply a subtle noise texture as a pseudo-element on the canvas scroll area:
- `position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: 0.022`
- Background image: inline SVG feTurbulence filter with `baseFrequency="0.85"`, `numOctaves="4"`, `stitchTiles="stitch"`, rendered as a rect
- `background-size: 256px 256px`

This texture is barely visible — it exists only to give the cream surface warmth and prevent it looking flat on high-DPI screens.

---

## 3. TOP BAR

### 3.1 Structure and Appearance

- `position: fixed; top: 0; left: 0; right: 0`
- Height: `54px`
- Background: `rgba(250,248,245,0.9)` — semi-transparent cream
- `backdrop-filter: blur(24px) saturate(1.5)` — frosted glass effect. Apply `-webkit-backdrop-filter` as well.
- `border-bottom: 1px solid var(--border)`
- `display: flex; align-items: center; padding: 0 20px; gap: 10px`
- `z-index: 900`
- `transition: background 0.4s`

**State — sent-flash:** When the user confirms send, add class `sent-flash` which changes background to `rgba(3,137,108,0.07)` — a barely-visible green wash. Remove after 3 seconds.

### 3.2 Logo

- Text content: `Go` followed by an `<em>` containing `·` followed by `Mailer`
- Font: Fraunces, weight 500, size 16px
- Colour: `--ink` for "Go" and "Mailer"
- `<em>` colour: `--blue` (`#43a5ff`), font-style: italic
- `letter-spacing: -0.3px`
- `flex-shrink: 0` — never wraps or shrinks
- Not a link. Not interactive.

### 3.3 Separator

Immediately after the logo:
- `width: 1px; height: 18px; background: var(--border-2); flex-shrink: 0`

### 3.4 Campaign Name Input

- An `<input type="text">` directly in the top bar
- Default value: `"Black Friday 2025"`
- Font: DM Sans, size 13px, weight 500, colour `--ink-2`
- Background: transparent. Border: none. Outline: none.
- `cursor: text`
- Has a `border-bottom: 1px solid transparent` that transitions to `border-bottom-color: var(--blue)` on `:focus`
- `transition: border-color 0.15s`
- `padding: 2px 0`
- `spellcheck="false"`
- Sits between the separator and the spacer

### 3.5 Spacer

A `<div style="flex: 1">` that pushes actions to the right.

### 3.6 Action Buttons

All buttons in the top bar are "pill buttons" — `border-radius: 100px`.

**Default pill button style:**
- `display: inline-flex; align-items: center; gap: 5px`
- Font: DM Sans, size 12px, weight 500
- Padding: `6px 13px`
- Background: transparent
- Border: `1px solid var(--border-2)`
- Colour: `--ink-3`
- `border-radius: 100px`
- `transition: all 0.16s`
- On hover: `background: white; color: var(--ink); box-shadow: 0 2px 10px rgba(0,0,0,0.08); border-color: transparent`

**Icon-only pill buttons (Undo ↩ and Redo ↪):**
- `width: 30px; height: 30px; padding: 0; border-radius: 50%; justify-content: center`
- Same default state and hover as above
- Content: Unicode arrows `↩` and `↪`

**Preview button:**
- Default pill button style
- Label: `"Preview"` when in edit mode, `"Edit"` when in preview mode
- When switching to preview mode, `font-weight: 600` is applied inline
- Triggers `togglePreview()` on click

**Save button:**
- Default pill button style
- Label: `"Save"`
- On click: shows toast `"Draft saved"`

**Send button:**
- Dark variant: `background: var(--ink); color: white; border-color: transparent; font-weight: 600`
- On hover: `background: var(--ink-2); box-shadow: 0 4px 16px rgba(0,0,0,0.2)`
- Label: `"Send →"`
- On click: opens send sheet

**Button order left to right:** Undo icon · Redo icon · Preview · Save · Send

---

## 4. CAMPAIGN META SECTION

### 4.1 Container

- `width: 600px; max-width: 100%`
- `margin-bottom: 18px`
- Horizontally centred in the canvas scroll area
- `position: relative; z-index: 1`
- Entrance animation: `upIn 0.45s ease both` — fades up from 14px below

### 4.2 Meta Row Structure

Each field is a `.meta-row`:
- `display: flex; align-items: center`
- `padding: 10px 0`
- `border-bottom: 1px solid var(--border)`
- `gap: 10px`
- The last row has no `border-bottom`

There are exactly 4 rows: Subject, Preview, From, To.

### 4.3 Row Label (meta-key)

Every row has a label on the left:
- Font: DM Sans, size 10px, weight 700
- Letter-spacing: 0.07em
- Text-transform: uppercase
- Colour: `--ink-4`
- `min-width: 68px; flex-shrink: 0`

Labels are: `SUBJECT`, `PREVIEW`, `FROM`, `TO`

### 4.4 Plain Text Inputs (Subject and Preview rows)

- `flex: 1`
- Font: DM Sans, size 14px, weight 400, colour `--ink-2`
- Background: transparent. Border: none. Outline: none.
- Placeholder colour: `--ink-5`
- Default values:
  - Subject: `🎉 40% off — today only, {{first_name}}`
  - Preview: `Your exclusive Black Friday offer, inside.`

### 4.5 Smart Dropdown (From and To rows)

Both From and To use the same dropdown component with different data. The From and To rows each contain a `.meta-dropdown` div plus, in the To row only, an audience badge.

#### 4.5.1 Dropdown Trigger

- `display: flex; align-items: center; gap: 8px; cursor: pointer`
- `padding: 2px 0; border-radius: 6px`
- `transition: background 0.12s`
- On hover: `background: rgba(26,24,20,0.04)`, padding expands to `4px 6px` with a `-2px` negative margin to keep visual alignment

The trigger contains three children left to right:

**Avatar circle:**
- `width: 22px; height: 22px; border-radius: 50%`
- `display: flex; align-items: center; justify-content: center`
- `font-size: 10px; font-weight: 700; flex-shrink: 0`
- Background and colour are set per-item (e.g., blue tint background with blue text for "GM")

**Text stack:**
- `flex: 1; min-width: 0`
- Name line: font-size 13px, weight 500, colour `--ink-2`, `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`
- Sub line: font-size 11px, colour `--ink-4`, margin-top 1px, same overflow treatment

**Chevron:**
- `▾` character, font-size 10px, colour `--ink-4`, `flex-shrink: 0`
- `transition: transform 0.2s`
- When dropdown is open (parent has `.open` class): `transform: rotate(180deg)`

#### 4.5.2 Dropdown Panel

- `position: absolute; top: calc(100% + 8px); left: -10px`
- `width: 320px; background: white`
- `border: 1px solid var(--border-2); border-radius: var(--r-lg)`
- `box-shadow: 0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)`
- `z-index: 500; overflow: hidden`
- Default: `display: none`
- When parent has `.open` class: `display: block`
- Entrance animation: `dropDown 0.18s cubic-bezier(0.32,0.72,0,1) both`

**Panel anatomy top to bottom:**

1. **Search bar:** `padding: 10px 12px; border-bottom: 1px solid var(--border)`. Contains an input: `width: 100%; background: var(--ink-6); border: none; border-radius: 8px; padding: 7px 10px; font-size: 13px`. Placeholder colour: `--ink-4`.

2. **Section label:** `font-size: 10px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: var(--ink-4); padding: 10px 12px 5px`. Example: `"Verified senders"` or `"Contact lists"`.

3. **Items:** each item is `display: flex; align-items: center; gap: 10px; padding: 9px 12px; cursor: pointer; transition: background 0.1s`. On hover: `background: var(--ink-6)`. When active (selected): `background: rgba(67,165,255,0.07)`.

   Each item contains:
   - Avatar: `width: 30px; height: 30px; border-radius: 50%; font-size: 12px; font-weight: 700; flex-shrink: 0` — background and colour vary per item
   - Info stack: name (13px, weight 500, `--ink-2`) and meta (11px, `--ink-4`, margin-top 1px)
   - Check mark `✓`: colour `--blue`, font-size 13px, font-weight 600. `opacity: 0` normally. `opacity: 1` when item has `.active` class.

4. **Divider (optional):** `height: 1px; background: var(--border); margin: 4px 0`

5. **Footer action:** `padding: 10px 12px; border-top: 1px solid var(--border); color: var(--blue); font-size: 12px; font-weight: 600; cursor: pointer`. On hover: `background: rgba(67,165,255,0.04)`. Example text: `"+ Add new sender"` or `"+ Create segment"`.

#### 4.5.3 From Dropdown Data

Three verified sender options:
1. Initials `GM`, bg `rgba(67,165,255,0.12)`, colour `#1575bf`, name `"Go-Mailer Team"`, email `hi@go-mailer.com` — **default selected**
2. Initial `N`, bg `rgba(3,137,108,0.12)`, colour `#03896c`, name `"Nathan (Founder)"`, email `nathan@go-mailer.com`
3. Initial `S`, bg `rgba(255,170,43,0.15)`, colour `#b37700`, name `"Go-Mailer Support"`, email `support@go-mailer.com`

Footer: `"+ Add new sender"`

#### 4.5.4 To Dropdown Data

Section label `"Contact lists"` contains:
1. Emoji `👥`, bg `rgba(3,137,108,0.1)`, colour `#03896c`, name `"All contacts"`, meta `"4,200 subscribers"` — **default selected**
2. Emoji `🛍`, bg `rgba(255,170,43,0.12)`, colour `#b37700`, name `"Nigerian E-commerce"`, meta `"1,840 subscribers"`
3. Emoji `💳`, bg `rgba(67,165,255,0.1)`, colour `#1575bf`, name `"Fintech clients"`, meta `"620 subscribers"`

Section label `"Segments"` contains:
4. Emoji `📬`, bg `rgba(67,165,255,0.1)`, colour `#1575bf`, name `"Opened last 30 days"`, meta `"2,100 subscribers · smart segment"`

Footer: `"+ Create segment"`

#### 4.5.5 Audience Badge

Sits to the right of the To dropdown trigger inside the meta-row:
- `display: inline-flex; align-items: center; gap: 5px`
- `background: var(--green-light); color: var(--green)`
- `font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 100px; flex-shrink: 0`
- Default text: `"4,200 people"`
- Updates when a new list is selected from the To dropdown

#### 4.5.6 Dropdown Behaviour

- Only one dropdown can be open at a time. Opening one closes the other.
- Clicking anywhere outside all dropdowns closes them. Attach a `document`-level click listener that checks if the click target is inside `.meta-dropdown`.
- When an item is selected in From: remove `.active` from all items in that panel, add `.active` to clicked item, update the trigger's avatar (bg, colour, text), name, and sub text. Close the panel. Show toast.
- When an item is selected in To: same pattern. Additionally update the audience badge text, the send sheet recipient text, and the send button count. Extract numeric characters from the meta string (e.g., `"1,840 subscribers"` → `"1,840"`) for the badge.

---

## 5. EMAIL CANVAS

### 5.1 Canvas Scroll Area

- `flex: 1; overflow-y: auto; overflow-x: hidden`
- `display: flex; flex-direction: column; align-items: center`
- `padding: 40px 20px 180px` — 180px bottom padding gives room above the FAB
- `background: var(--cream)`
- `transition: filter 0.3s`
- When the block tray is open (class `.tray-open` applied): `filter: brightness(0.97)` — a very subtle dimming
- Thin scrollbar: `scrollbar-width: thin; scrollbar-color: var(--ink-5) transparent`

### 5.2 Email Canvas Box

- `width: 600px; max-width: 100%`
- `background: var(--paper)` (`#ffffff`)
- `border-radius: var(--r-xl)` (22px) — this rounds the top and bottom corners of the whole email document
- Multi-layer shadow: `0 1px 3px rgba(0,0,0,0.04), 0 8px 32px rgba(0,0,0,0.08), 0 32px 80px rgba(0,0,0,0.06)`
- `overflow: visible` — important: blocks extend slightly outside so selection rings are visible
- `position: relative; z-index: 1`
- Entrance animation: `upIn 0.5s 0.07s ease both` — 0.07s delay (slightly after meta section)
- `transition: box-shadow 0.3s`

---

## 6. EMAIL BLOCKS

### 6.1 Block Wrapper

Every block inside the email canvas is a `<div class="eblock">`:
- `position: relative; cursor: pointer`
- Has a `::after` pseudo-element used as the selection ring:
  - `position: absolute; inset: 0; border: 2px solid transparent; pointer-events: none; z-index: 10; transition: border-color 0.12s; border-radius: 2px`
  - On hover: `border-color: rgba(67,165,255,0.2)` — a very faint blue ring
  - When block has class `.sel`: `border-color: var(--blue)` — a solid blue ring
- On click: calls `selBlock(event, this, blockName, blockType)` where `blockName` is the display name (e.g., "Hero") and `blockType` is the internal key (e.g., "hero")

### 6.2 Add Strip (Between Blocks)

Between every pair of adjacent blocks there is a `.add-strip`:
- `height: 0; overflow: visible`
- `display: flex; align-items: center; justify-content: center`
- `position: relative; z-index: 20`
- `pointer-events: none; opacity: 0; transition: opacity 0.18s`
- Becomes `opacity: 1; pointer-events: auto` when:
  - The immediately preceding `.eblock` is hovered (`eblock:hover + .add-strip`)
  - Or the strip itself is hovered (`.add-strip:hover`)
- Contains one button (the add strip button):
  - `width: 26px; height: 26px`
  - `background: white; border: 1.5px solid var(--blue); border-radius: 50%`
  - `display: flex; align-items: center; justify-content: center`
  - `font-size: 15px; color: var(--blue); font-weight: 300`
  - `box-shadow: 0 2px 8px rgba(67,165,255,0.2)`
  - `transform: translateY(-13px)` — positions it overlapping the boundary between two blocks
  - `transition: all 0.15s`
  - Content: `+` character
  - On hover: `transform: translateY(-13px) scale(1.18); box-shadow: 0 4px 16px rgba(67,165,255,0.35)`
  - On click: opens block tray

### 6.3 Drop Hint

The last element inside the email canvas (after all blocks):
- `height: 44px`
- `display: flex; align-items: center; justify-content: center`
- `font-size: 12px; color: var(--ink-4); gap: 5px`
- `border: 1.5px dashed transparent`
- `margin: 6px 16px; border-radius: var(--r)`
- `transition: all 0.15s`
- Text: `"+ Drop a block here"`
- When a drag enters the canvas (`.hot` class): `border-color: var(--blue); background: rgba(67,165,255,0.04); color: var(--blue)`

### 6.4 Default Block Set

The email canvas starts with these blocks in order. Each is separated by an add strip.

1. **Header** (`eb-hdr`)
2. **Hero** (`eb-hero`)
3. **2 Columns** (`eb-cols`)
4. **Divider** (`eb-div`)
5. **Button** (`eb-cta`)
6. **Footer** (`eb-ftr`)

---

## 7. BLOCK CONTENT STYLES

Each block type has specific interior styling. All interior content is white unless noted.

### 7.1 Header Block

Class `.b-hdr`:
- `background: var(--blue-dark)` (`#1e2f44`)
- `padding: 18px 36px`
- `display: flex; align-items: center; justify-content: space-between`

Logo (`.b-hdr-logo`):
- Font: Fraunces, weight 500, size 17px, colour white, letter-spacing -0.3px
- The `·` separator is in an `<em>` with `color: var(--blue); font-style: italic`

Navigation (`.b-hdr-nav`):
- `display: flex; gap: 18px`
- Each link: font-size 12px, colour `rgba(255,255,255,0.5)`, no underline
- Links: `Products`, `Pricing`, `Blog`

### 7.2 Hero Block

Class `.b-hero`:
- `padding: 52px 48px 44px; text-align: center`
- `background: linear-gradient(165deg, #f4f9ff 0%, #fffefb 60%)`
- `border-bottom: 1px solid var(--border)`

Eyebrow badge (`.b-hero-badge`):
- `display: inline-flex; align-items: center; gap: 5px`
- Font: 10px, weight 700, letter-spacing 0.07em, uppercase
- Colour: `#1575bf`; background: `rgba(67,165,255,0.1)`
- `padding: 5px 13px; border-radius: 100px; margin-bottom: 20px`

Headline (`h1`):
- Font: Fraunces, size 32px, weight 400, colour `--ink`
- `line-height: 1.18; letter-spacing: -0.7px; margin-bottom: 14px`
- `<em>` inside h1: `font-style: italic; color: var(--blue)`

Body paragraph:
- Font: 15px, weight 300, colour `--ink-3`
- `line-height: 1.72; max-width: 370px; margin: 0 auto 26px`

CTA button (`.b-cta`):
- `display: inline-block; background: var(--ink); color: white`
- Font: 13px, weight 600
- `padding: 13px 30px; border-radius: 100px; text-decoration: none`

### 7.3 Text Block

Class `.b-text`:
- `padding: 26px 48px; border-bottom: 1px solid var(--border)`
- Paragraph: font-size 15px, weight 300, colour `--ink-2`, line-height 1.78

### 7.4 Image Block

Class `.b-image`:
- `padding: 28px 48px; background: #f9f8f6; border-bottom: 1px solid var(--border)`
- `display: flex; justify-content: center`

Placeholder (`.b-img-ph`):
- `width: 100%; max-width: 440px; height: 170px`
- `border: 1.5px dashed var(--ink-5); border-radius: var(--r-lg)`
- `display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px`
- Colour: `--ink-4`, font-size 13px
- Contains 🖼 emoji at 26px and label `"Click to upload or drop an image"`

### 7.5 2-Column Block

Class `.b-cols`:
- `padding: 30px 36px`
- `display: grid; grid-template-columns: 1fr 1fr; gap: 14px`
- `border-bottom: 1px solid var(--border)`

Each column (`.b-col`):
- `background: #f9f8f6; border-radius: var(--r-lg); padding: 20px 16px`

Column icon (`.b-col-ico`): font-size 20px, margin-bottom 10px

Column heading `h4`:
- Font: Fraunces, size 14px, weight 400, colour `--ink`
- `margin-bottom: 5px; letter-spacing: -0.2px`

Column paragraph: font-size 12px, weight 300, colour `--ink-3`, line-height 1.6

### 7.6 Divider Block

Class `.b-div`:
- `padding: 10px 48px; border-bottom: 1px solid var(--border)`
- Contains `<hr>` with `border: none; border-top: 1px solid var(--border-2)`

### 7.7 Button Block

Class `.b-btn`:
- `padding: 26px 48px; text-align: center; border-bottom: 1px solid var(--border)`

Button (`.b-btn-pill`):
- `display: inline-block; background: var(--green); color: white`
- Font: 14px, weight 600
- `padding: 14px 34px; border-radius: 100px; text-decoration: none`

### 7.8 Social Block

Class `.b-social`:
- `padding: 18px 48px; border-bottom: 1px solid var(--border)`
- `display: flex; align-items: center; justify-content: center; gap: 10px`

Each social icon (`.b-soc`):
- `width: 34px; height: 34px; border-radius: 50%`
- `border: 1px solid var(--border-2)`
- `display: flex; align-items: center; justify-content: center`
- Font: Fraunces, size 12px, weight 600, colour `--ink-3`
- Four icons: `𝕏`, `in`, `ig`, `fb`

### 7.9 Footer Block

Class `.b-footer`:
- `background: #f9f8f6; padding: 26px 48px; text-align: center`

Paragraph: font-size 11px, colour `--ink-4`, line-height 1.9

Links inside paragraph: `color: var(--blue); text-decoration: none; border-bottom: 1px solid rgba(67,165,255,0.25)`

---

## 8. CONTEXT BAR (FLOATING BLOCK TOOLBAR)

### 8.1 Appearance

The context bar is a floating pill that appears above the currently selected block. It is `position: fixed` and is repositioned dynamically via JavaScript.

- `background: var(--ink)` — dark pill
- `border-radius: 100px`
- `padding: 5px 7px; gap: 2px`
- `box-shadow: 0 4px 20px rgba(0,0,0,0.22), 0 1px 4px rgba(0,0,0,0.1)`
- `display: none` by default. `display: flex; align-items: center` when class `.show` is applied.
- Entrance animation: `popUp 0.18s cubic-bezier(0.34,1.56,0.64,1) both`

### 8.2 Positioning Logic

When a block is selected:
1. Get the block's bounding rect using `getBoundingClientRect()`
2. Position the context bar so it appears centred above the block: `left = rect.left + rect.width/2 - barWidth/2`
3. Clamp left to stay 12px from either edge: `left = Math.max(12, Math.min(left, window.innerWidth - barWidth - 12))`
4. Top: `Math.max(62, rect.top - 42)` — 42px above the block's top edge, never closer than 62px to the top of the viewport
5. Re-run positioning on scroll

### 8.3 Content

Left to right:
1. **Label** (`.ctx-lbl`): block type name, e.g., `"HERO"`. Font: 10px, weight 700, letter-spacing 0.06em, uppercase. Colour: `rgba(255,255,255,0.3)`. Padding: `0 8px`.
2. **Separator**: `width: 1px; height: 14px; background: rgba(255,255,255,0.1); margin: 0 2px`
3. **Move up button** `↑`: triggers `mv('up')`
4. **Move down button** `↓`: triggers `mv('dn')`
5. **Separator**
6. **Duplicate button** `⧉`: triggers `dupSel()`
7. **Delete button** `✕`: class `.red`; triggers `delSel()`

### 8.4 Button Styles

Each button (`.cb`):
- `width: 28px; height: 28px; border: none; background: transparent`
- `color: rgba(255,255,255,0.55); border-radius: 100px; cursor: pointer; font-size: 11px`
- On hover: `background: rgba(255,255,255,0.1); color: white`
- Delete button additionally: on hover `background: rgba(255,80,80,0.25); color: #ff9090`

---

## 9. BLOCK SELECTION BEHAVIOUR

### 9.1 Selecting a Block

When a user clicks on a block:
1. If another block was previously selected, remove `.sel` from it
2. Store reference to clicked block as `sel`, store block type key as `selType`
3. Add `.sel` to clicked block
4. Update context bar label to block's display name
5. Call `posCtx(el)` to position context bar above block
6. Add `.show` to context bar
7. Call `openConfig(blockName, blockType)` to open/update the config panel

### 9.2 Deselecting

Clicking directly on the canvas scroll area (not on a block) deselects:
1. Remove `.sel` from current block
2. Clear `sel` and `selType`
3. Remove `.show` from context bar
4. Close the config panel (call `closeConfig()`)

Clicking the config panel close button also deselects.

### 9.3 In Preview Mode

When preview mode is active:
- All `.eblock` elements: `cursor: default; pointer-events: none` — they cannot be clicked
- All `.add-strip` elements: `display: none`
- Drop hint: `display: none`
- FAB: `opacity: 0; pointer-events: none`
- Context bar: hidden (desel is called when entering preview)

---

## 10. RIGHT CONFIG PANEL

### 10.1 Container

- `display: flex; flex-direction: column`
- `background: white`
- `border-left: 1px solid var(--border)`
- `flex-shrink: 0`
- Default `width: 0; overflow: hidden`
- When class `.open` is applied: `width: var(--config-w)` (300px)
- `transition: width 0.32s cubic-bezier(0.32,0.72,0,1)` — slides in from the right edge, pushing nothing (the canvas scroll area is `flex: 1` and compresses)

### 10.2 Panel Header

`padding: 16px 18px 12px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 8px; flex-shrink: 0`

**Title:** Font Fraunces, size 16px, weight 400, colour `--ink`, `flex: 1`, `letter-spacing: -0.2px`. Displays the block's display name (e.g., `"Hero"`, `"Button"`).

**Close button:**
- `width: 24px; height: 24px; border-radius: 50%; border: none`
- `background: var(--ink-6); color: var(--ink-3); cursor: pointer; font-size: 12px`
- On hover: `background: var(--ink-5); color: var(--ink)`
- On click: calls `closeConfig()` which removes `.open` from panel and calls `desel()`

### 10.3 Panel Tabs

`display: flex; border-bottom: 1px solid var(--border); flex-shrink: 0`

Two tabs: `"Content"` and `"Style"`.

Each tab (`.cp-tab`):
- `flex: 1; text-align: center`
- Font: 11px, weight 600, letter-spacing 0.04em, colour `--ink-4`
- `padding: 9px 4px 8px; cursor: pointer`
- `border-bottom: 2px solid transparent`
- `transition: color 0.13s, border-color 0.13s`
- Active state (`.on`): `color: var(--blue); border-bottom-color: var(--blue)`
- `"Content"` tab is active by default

Clicking a tab: remove `.on` from both tabs, add `.on` to clicked tab, re-render the panel body for the current block's content in the selected tab.

### 10.4 Panel Body

`flex: 1; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--ink-5) transparent`

The body is completely replaced each time a block is selected or the tab changes. Content is injected as HTML.

### 10.5 Panel Section

Each logical group inside the body is a `.cp-section`:
- `padding: 16px 18px; border-bottom: 1px solid var(--border)`
- Last section has no `border-bottom`

**Section label** (`.cp-sec-label`):
- Font: 9px, weight 800, letter-spacing 0.09em, uppercase, colour `--ink-4`
- `margin-bottom: 12px`

### 10.6 Panel Row

`.cp-row`: `display: flex; align-items: center; gap: 8px; margin-bottom: 10px`
Last row in section: `margin-bottom: 0`

**Row label** (`.cp-label`): font-size 12px, colour `--ink-3`, `flex: 1`, `white-space: nowrap`

### 10.7 Config Panel Input Controls

#### Full-width text input (`.cp-input.full`)
- `width: 100%; margin-bottom: 8px`
- Background: `--ink-6`; border: `1px solid var(--border)`; border-radius: 8px
- `padding: 6px 9px; font-size: 12px; color: --ink-2; outline: none`
- On focus: `border-color: rgba(67,165,255,0.5); background: white`
- `transition: border-color 0.13s`

#### Small text input (`.cp-input.sm`)
- Same as above but `width: 80px`

#### Textarea (`.cp-textarea`)
- Same base style as input
- `width: 100%; resize: none; height: 72px; line-height: 1.5; padding: 8px 10px`
- Alternate heights used in context: 54px (smaller), 100px (larger)
- On focus: same border/background change as input

#### Colour swatches (`.swatches` + `.sw`)
Group of coloured squares. Container: `display: flex; gap: 5px`.

Each swatch (`.sw`):
- `width: 22px; height: 22px; border-radius: 5px`
- `border: 1.5px solid var(--border); cursor: pointer; flex-shrink: 0`
- `transition: transform 0.12s, border-color 0.12s`
- On hover: `transform: scale(1.15)`
- Active state (`.on`): `border-color: var(--blue); outline: 2px solid rgba(67,165,255,0.3); outline-offset: 1px`
- Clicking a swatch: remove `.on` from all siblings, add `.on` to clicked swatch (radio behaviour)

#### Icon toggle buttons (`.icon-row` + `.ib`)
Group of small icon buttons. Container: `display: flex; gap: 4px`.

Each button (`.ib`):
- `width: 28px; height: 28px; border: 1px solid var(--border)`
- `border-radius: 6px; background: var(--ink-6); color: --ink-3; font-size: 12px; cursor: pointer`
- On hover and when `.on`: `background: rgba(67,165,255,0.08); border-color: rgba(67,165,255,0.35); color: var(--blue)`
- Format buttons (B/I/U): toggle behaviour — clicking toggles `.on` on/off individually
- Alignment buttons: radio behaviour — clicking removes `.on` from siblings, adds to self

#### Slider (`.sl-row`)
`display: flex; align-items: center; gap: 8px; width: 100%`

Input range:
- `flex: 1; -webkit-appearance: none; height: 3px`
- Track colour: `--ink-5`; `border-radius: 2px`
- Thumb: `width: 14px; height: 14px; border-radius: 50%; background: var(--blue); box-shadow: 0 1px 4px rgba(67,165,255,0.4)`
- `oninput` updates sibling value display

Value display (`.sl-val`): `font-size: 11px; font-weight: 600; color: --ink-4; min-width: 30px; text-align: right`

#### Chip select (`.chip-row` + `.chip`)
Group of pill-shaped option chips. Container: `display: flex; gap: 4px; flex-wrap: wrap`.

Each chip (`.chip`):
- `font-size: 11px; font-weight: 600; padding: 5px 10px`
- `border: 1px solid var(--border); border-radius: 100px`
- `background: --ink-6; color: --ink-3; cursor: pointer; transition: all 0.12s`
- On hover and `.on`: `background: rgba(67,165,255,0.08); border-color: rgba(67,165,255,0.35); color: var(--blue)`
- Radio behaviour within the group

#### Live button preview (`.btn-preview`)
Used in the Button block's Content tab to show what the CTA looks like:
- `width: 100%; padding: 11px`
- `background: var(--green); color: white`
- Font: DM Sans, 13px, weight 600, letter-spacing 0.01em
- `border-radius: 100px; border: none; cursor: default; text-align: center; margin-top: 10px`

---

## 11. BLOCK CONFIGURATION CONTENT

### 11.1 Hero Block — Content Tab

Sections:
1. Label `"Eyebrow badge"` → single full-width input, value `"🎉 Black Friday Offer"`
2. Label `"Headline"` → textarea (72px), value `"Your customers miss hearing from you."`
3. Label `"Body text"` → textarea (72px), value of the body paragraph
4. Label `"Button"` → two full-width inputs: button text (value `"Start sending today →"`) and URL (value `"https://go-mailer.com"`)

### 11.2 Hero Block — Style Tab

Sections:
1. Label `"Background"` → row with label `"Color"` and 4 swatches: `#f4f9ff` (active), `#fff`, `#f0faf7`, `#1e2f44`
2. Label `"Headline"` → row `"Style"` with 2 icon buttons: Fraunces label (Ff), Aa (active). Row `"Align"` with 3 alignment icon buttons: left square, centre (active), two squares.
3. Label `"Button style"` → row `"Color"` with 4 swatches: `#1a1814`, `#43a5ff`, `#03896c` (active), `#ffaa2b`. Row `"Shape"` with chip row: Pill (active), Rounded, Square.

### 11.3 Button Block — Content Tab

Sections:
1. Label `"Button text"` → full-width input, value `"Claim your 40% Black Friday discount →"`
2. Label `"Link URL"` → full-width input, value `"https://go-mailer.com/pricing"`. Row `"Open in"` with chips: `New tab` (active), `Same tab`.
3. Label `"Preview"` → live button preview element showing the button as it will appear.

### 11.4 Button Block — Style Tab

Sections:
1. Label `"Color"` → row `"Background"` with 4 swatches (`#1a1814`, `#43a5ff`, `#03896c` active, `#ffaa2b`). Row `"Text"` with 2 swatches (white active, `#1a1814`).
2. Label `"Shape"` → chip row: Pill (active), Rounded, Square.
3. Label `"Size"` → two slider rows: `"Padding H"` (min 12, max 60, value 34, suffix `px`) and `"Padding V"` (min 8, max 28, value 14, suffix `px`).

### 11.5 Text Block — Content Tab

Sections:
1. Label `"Content"` → textarea (100px height), value is the block's paragraph content.
2. Label `"Formatting"` → row `"Style"` with B (active)/I/U toggles. Row `"Align"` with 3 alignment icons (left active).

### 11.6 Text Block — Style Tab

Sections:
1. Label `"Typography"` → row `"Size"` with chips 12, 15 (active), 17, 20. Row `"Color"` with 3 swatches: `#3d3a35` (active), `#7a7570`, `#43a5ff`. Row `"Line height"` with slider (min 1.2, max 2.2, step 0.05, value 1.78).
2. Label `"Spacing"` → label `"Padding"` then slider (min 0, max 60, value 26, suffix `px`).

### 11.7 Columns Block — Content Tab

Sections:
1. Label `"Column 1"` → three inputs: emoji/icon field (value `"📬"`), title field (value `"96% Inbox Delivery"`), textarea (54px, content text).
2. Label `"Column 2"` → three inputs: emoji/icon field (value `"⚡"`), title field (value `"Send in Minutes"`), textarea (54px, content text).

### 11.8 Columns Block — Style Tab

Sections:
1. Label `"Layout"` → chips: `50 / 50` (active), `60 / 40`, `40 / 60`.
2. Label `"Column background"` → 4 swatches: `#f9f8f6` (active), `#f0f7ff`, `#fff`, `#1e2f44`.
3. Label `"Gap"` → slider (min 0, max 40, value 14, suffix `px`).

### 11.9 Header Block — Content Tab

Sections:
1. Label `"Logo text"` → full-width input, value `"Go·Mailer"`.
2. Label `"Navigation links"` → three full-width inputs for link labels: `"Products"`, `"Pricing"`, `"Blog"`.

### 11.10 Header Block — Style Tab

Sections:
1. Label `"Background"` → 4 swatches: `#1e2f44` (active), `#43a5ff`, `#03896c`, `#fff`.
2. Label `"Logo color"` → 3 swatches: `#fff` (active), `#1e2f44`, `#43a5ff`.

### 11.11 Image Block — Content Tab

Sections:
1. Label `"Image"` → a dashed border drop zone (`border: 1.5px dashed var(--ink-5); border-radius: 10px; padding: 20px; text-align: center; cursor: pointer; color: var(--ink-4); font-size: 13px`) containing 🖼 emoji at 24px and text `"Click to upload"`.
2. Label `"Alt text"` → full-width input with placeholder `"Describe the image…"`.
3. Label `"Link"` → full-width input with placeholder `"https://…"`.

### 11.12 Image Block — Style Tab

Sections:
1. Label `"Width"` → chips: Full (active), Large, Medium, Small.
2. Label `"Alignment"` → chips: Left, Center (active), Right.
3. Label `"Border radius"` → slider (min 0, max 32, value 12, suffix `px`).

### 11.13 Divider Block — Content Tab

Section:
1. Label `"Style"` → chips: Solid (active), Dashed, Dotted.

### 11.14 Divider Block — Style Tab

Sections:
1. Label `"Color"` → 3 swatches: `rgba(26,24,20,0.13)` (active), `#43a5ff`, `#03896c`.
2. Label `"Thickness"` → slider (min 1, max 6, value 1, suffix `px`).
3. Label `"Spacing"` → slider (min 0, max 48, value 10, suffix `px`).

### 11.15 Footer Block — Content Tab

Sections:
1. Label `"Company info"` → two full-width inputs: `"Go-Mailer Limited"` and `"Ibadan, Nigeria"`.
2. Label `"Links"` → three full-width inputs: `"Unsubscribe"`, `"View in browser"`, `"Privacy Policy"`.

### 11.16 Footer Block — Style Tab

Sections:
1. Label `"Background"` → 3 swatches: `#f9f8f6` (active), `#fff`, `#1e2f44`.
2. Label `"Font size"` → chips: 11 (active), 12, 13.

### 11.17 Social Block — Content Tab

Section:
1. Label `"Networks"` → 4 rows, each with a label and small input:
   - `𝕏 / Twitter` → input placeholder `"@handle"`
   - `LinkedIn` → input placeholder `"URL"`
   - `Instagram` → input placeholder `"@handle"`
   - `Facebook` → input placeholder `"URL"`

### 11.18 Social Block — Style Tab

Sections:
1. Label `"Icon style"` → chips: Circle (active), Square, Logo only.
2. Label `"Size"` → slider (min 24, max 48, value 34, step 2, suffix `px`).

---

## 12. BLOCK MANIPULATION

### 12.1 Moving a Block

Called by the ↑ and ↓ buttons in the context bar.

Move up: find the closest `.eblock` sibling before `sel`. If found, insert `sel` before that sibling in the DOM. After a 30ms timeout, re-run `posCtx(sel)` to update the context bar position. Show toast `"Block moved"`.

Move down: find the closest `.eblock` sibling after `sel`. If found, find that sibling's next sibling (`ns`), insert the found sibling before `sel`, then insert `sel` before `ns`. Re-position context bar. Show toast `"Block moved"`.

### 12.2 Duplicating a Block

1. Clone the selected block's DOM node deeply
2. Assign a new unique ID (`'eb-' + Date.now()`)
3. Remove `.sel` from the clone
4. Update the clone's `onclick` attribute to reference the new ID
5. Create a new `.add-strip` with a `+` button
6. Insert the clone immediately after `sel` in the DOM
7. Insert the new add strip immediately after the clone
8. Show toast `"Block duplicated"`

### 12.3 Deleting a Block

1. Get the immediately following sibling (the add strip)
2. Apply `transition: opacity 0.16s, transform 0.16s` to `sel`
3. Set `opacity: 0; transform: scale(0.98)` on `sel`
4. After 180ms: remove `sel` from DOM, remove the following add strip if it has class `.add-strip`
5. Call `desel()` to clear selection and close config panel
6. Show toast `"Block removed"`

### 12.4 Adding a New Block

Triggered by clicking any block type in the block tray or any add strip button:

1. Create new `.eblock` div with unique ID
2. Set `onclick` to call `selBlock` with the block's name and type
3. Set innerHTML to the block's template HTML
4. Create a new `.add-strip`
5. Set `opacity: 0; transform: translateY(8px)` on the new block
6. Insert block before the drop hint, insert add strip before the drop hint
7. In the next animation frame, set `transition: opacity 0.22s, transform 0.22s` then `opacity: 1; transform: translateY(0)`
8. Show toast `"{BlockName} added"`

---

## 13. FLOATING ACTION BUTTON (FAB)

### 13.1 Appearance

- `position: fixed; bottom: 24px; left: 50%`
- `transform: translateX(-50%)` — horizontally centred
- `display: flex; align-items: center; gap: 9px`
- `background: var(--ink); color: white`
- Font: DM Sans, 13px, weight 500
- `padding: 11px 18px 11px 14px` — slightly less left padding to balance the icon circle
- `border-radius: 100px`
- `box-shadow: 0 4px 20px rgba(26,24,20,0.28), 0 1px 4px rgba(0,0,0,0.12)`
- `cursor: pointer; z-index: 700; border: none`
- `transition: all 0.2s cubic-bezier(0.34,1.56,0.64,1)` — spring easing for bounce effect

### 13.2 Hover State

`transform: translateX(-50%) scale(1.04); box-shadow: 0 8px 28px rgba(26,24,20,0.32)`

Note: the `translateX(-50%)` must be preserved in the hover transform or the button will shift right.

### 13.3 Interior

Left: icon circle
- `width: 22px; height: 22px; border-radius: 50%`
- `background: rgba(255,255,255,0.15)`
- `display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 300`
- Content: `+` character

Right: text label `"Add block"`

### 13.4 In Preview Mode

`opacity: 0; pointer-events: none` — hidden when preview is active.

---

## 14. BLOCK TRAY

### 14.1 Backdrop

`position: fixed; inset: 0; z-index: 800; background: transparent; pointer-events: none; transition: background 0.3s`

When open: `background: rgba(26,24,20,0.12); pointer-events: auto`

Clicking the backdrop calls `closeTray()`.

### 14.2 Tray Panel

- `position: fixed; bottom: 0; left: 50%`
- `transform: translateX(-50%) translateY(102%)` — starts fully hidden below viewport
- `width: 640px; max-width: calc(100vw - 24px)`
- `background: rgba(255,255,255,0.97)`
- `backdrop-filter: blur(32px); -webkit-backdrop-filter: blur(32px)`
- `border: 1px solid var(--border-2); border-bottom: none`
- `border-radius: var(--r-xl) var(--r-xl) 0 0` — rounded at top only
- `box-shadow: 0 -8px 40px rgba(0,0,0,0.1)`
- `z-index: 820; padding: 0 22px 32px`
- `transition: transform 0.36s cubic-bezier(0.32,0.72,0,1)`
- When open: `transform: translateX(-50%) translateY(0)` — slides up into view

### 14.3 Tray Interior

**Handle bar:** `width: 34px; height: 4px; background: var(--ink-5); border-radius: 2px; margin: 11px auto 18px; cursor: grab`

**Title:** Font Fraunces, size 16px, weight 400, colour `--ink`, `margin-bottom: 16px; letter-spacing: -0.2px`. Text: `"Add a block"`

**Section label (`.tray-sec`):** `font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 10px`

Two sections: `"Content"` and `"Structure"`.

**Grid (`.tray-grid`):** `display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; margin-bottom: 20px`

### 14.4 Tray Chip

Each block type card (`.tray-chip`):
- `display: flex; flex-direction: column; align-items: center; gap: 7px`
- `padding: 13px 6px 10px; border-radius: var(--r-lg)`
- `border: 1px solid var(--border); background: white`
- `cursor: pointer; transition: all 0.16s; text-align: center`
- On hover: `border-color: rgba(67,165,255,0.4); background: rgba(67,165,255,0.04); transform: translateY(-2px); box-shadow: 0 4px 14px rgba(67,165,255,0.1)`
- On active (mousedown): `transform: scale(0.97)`
- On click: call `addBlock(type)` then `closeTray()`

Icon area (`.t-ico`): `width: 38px; height: 30px; border-radius: 7px; background: var(--ink-6); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 13px; color: var(--ink-3)`

Label (`.t-lbl`): `font-size: 9px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--ink-4)`

### 14.5 Content Section Block Types

| Block | Icon area style | Icon content | Label |
|---|---|---|---|
| Hero | `background: #1e2f44; color: #43a5ff; font-size: 10px; font-weight: 700; font-family: Fraunces` | `HERO` | HERO |
| Text | `font-size: 17px; font-family: Fraunces; color: #7a7570` | `T` | TEXT |
| Image | default | `🖼` | IMAGE |
| Button | `background: #03896c; color: #fff; font-size: 8px; font-weight: 800; letter-spacing: 0.04em` | `CTA` | BUTTON |
| Social | default, font-size 13px | `👥` | SOCIAL |

### 14.6 Structure Section Block Types

| Block | Icon area style | Icon content | Label |
|---|---|---|---|
| 2 Col | 2-col CSS grid, two coloured rectangles | CSS divs | 2 COL |
| Divider | flex column, 26px wide 1px line | `border-top` line | DIVIDER |
| Header | `background: #1e2f44; color: rgba(255,255,255,0.5); font-size: 8px; font-weight: 800` | `HDR` | HEADER |
| Footer | `background: var(--ink-6); color: var(--ink-4); font-size: 8px; font-weight: 800` | `FTR` | FOOTER |

The 2-column icon: `display: grid; grid-template-columns: 1fr 1fr; gap: 3px; padding: 5px` containing two divs with `background: var(--border-2); border-radius: 2px`.

---

## 15. SEND SHEET

### 15.1 Backdrop

`position: fixed; inset: 0; z-index: 980; background: transparent; pointer-events: none; transition: background 0.35s`

When open: `background: rgba(26,24,20,0.35); pointer-events: auto`

Clicking backdrop calls `closeSend()`.

### 15.2 Sheet Panel

- `position: fixed; bottom: 0; left: 50%`
- `transform: translateX(-50%) translateY(102%)`
- `width: 500px; max-width: calc(100vw - 24px)`
- `background: white; border-radius: var(--r-xl) var(--r-xl) 0 0`
- `padding: 0 30px 36px`
- `box-shadow: 0 -12px 48px rgba(0,0,0,0.14)`
- `z-index: 990; transition: transform 0.38s cubic-bezier(0.32,0.72,0,1)`
- When open: `transform: translateX(-50%) translateY(0)`

### 15.3 Sheet Interior

**Handle:** `width: 34px; height: 4px; background: var(--ink-5); border-radius: 2px; margin: 12px auto 26px`

**Title:** Font Fraunces, size 22px, weight 400, colour `--ink`, `margin-bottom: 5px; letter-spacing: -0.4px`. Text: `"Ready to send?"`

**Subtitle:** 13px, weight 300, colour `--ink-3`, `margin-bottom: 22px`. Text: `"Review the details before sending to your list."`

**Checks list:** `display: flex; flex-direction: column; gap: 8px; margin-bottom: 22px`

Each check row:
- `display: flex; align-items: center; gap: 10px`
- `padding: 11px 14px; border-radius: var(--r)`
- `background: var(--ink-6); border: 1px solid var(--border)`

| Emoji | Label | Value | Tick |
|---|---|---|---|
| 📧 | Subject line | `🎉 40% off — today only…` | ✓ |
| 👥 | Recipients | `4,200 contacts` (updates with To selection) | ✓ |
| 📬 | Deliverability | `96% inbox rate` | ✓ |
| 🔗 | Unsubscribe link | `Present in footer` | ✓ |

- Emoji: font-size 15px
- Label (`.sc-lbl`): 13px, weight 500, colour `--ink-2`, `flex: 1`
- Value (`.sc-val`): 12px, colour `--ink-3`
- Tick (`.sc-ok`): colour `--green`, 13px, weight 700

**Send button:**
- `width: 100%; padding: 15px; background: var(--ink); color: white`
- Font: DM Sans, 14px, weight 600, letter-spacing 0.01em
- `border: none; border-radius: var(--r-lg); cursor: pointer; transition: all 0.16s`
- On hover: `background: var(--ink-2); box-shadow: 0 6px 24px rgba(0,0,0,0.2)`
- Label: `"Send to 4,200 people"` — the number updates based on selected To list
- On click: call `closeSend()`, add `sent-flash` class to top bar, show toast `"✓ Sent — nice work."`, remove `sent-flash` after 3000ms

---

## 16. TOAST NOTIFICATION

Single element, `position: fixed; bottom: 82px; left: 50%`

- `transform: translateX(-50%) translateY(14px)` — default (off-screen)
- `background: var(--ink); color: white`
- `font-size: 12px; font-weight: 500; padding: 8px 16px; border-radius: 100px`
- `z-index: 9999; opacity: 0`
- `transition: opacity 0.18s, transform 0.18s; pointer-events: none`
- When class `.show` is applied: `opacity: 1; transform: translateX(-50%) translateY(0)`

**Showing a toast:**
1. Set `textContent` to the message
2. Add `.show`
3. Clear any existing timeout
4. Set a new timeout for 2400ms to remove `.show`

Toasts are used for: block moved, block duplicated, block removed, block added, sender changed, audience changed, draft saved, undo, redo, preview toggled, send confirmed.

---

## 17. KEYBOARD SHORTCUTS

Attach a `keydown` listener to `document`:

- **Escape:** call `desel()`, close tray, close send sheet
- **Ctrl+K / Cmd+K:** `preventDefault()`, open block tray
- **Backspace:** if a block is selected (`sel` is non-null) AND the focused element is not an INPUT, TEXTAREA, or contenteditable element — `preventDefault()`, call `delSel()`

---

## 18. PREVIEW MODE

Toggled by clicking the "Preview" button in the top bar.

**Entering preview mode:**
1. Set `cursor: default; pointer-events: none` on all `.eblock` elements — blocks are no longer clickable
2. Set `display: none` on all `.add-strip` elements
3. Set `display: none` on the drop hint
4. Call `desel()` — deselects any current block, hides context bar, closes config panel
5. Set `opacity: 0; pointer-events: none` on the FAB
6. Update Preview button: `textContent = "Edit"; font-weight: 600`
7. Show toast `"Viewing as subscriber"`

**Exiting preview mode:**
1. Clear `cursor` and `pointer-events` on all `.eblock`
2. Clear `display` on all `.add-strip` and drop hint
3. Clear `opacity` and `pointer-events` on FAB
4. Update Preview button: `textContent = "Preview"; font-weight = ""`
5. Show toast `"Back to editing"`

---

## 19. SCROLLBAR STYLING

Apply globally:
- `::-webkit-scrollbar { width: 4px }`
- `::-webkit-scrollbar-thumb { background: var(--ink-5); border-radius: 2px }`

For Firefox: `scrollbar-width: thin; scrollbar-color: var(--ink-5) transparent` on scrollable containers.

---

## 20. Z-INDEX STACK

From lowest to highest:

| Layer | Z-index |
|---|---|
| Email canvas | 1 |
| Canvas add strips | 20 |
| Top bar | 900 |
| FAB | 700 |
| Block tray backdrop | 800 |
| Block tray panel | 820 |
| Context bar | 999 |
| Send backdrop | 980 |
| Send sheet | 990 |
| Toast | 9999 |

---

## 21. STATE SUMMARY

The JavaScript must track:

- `sel` — reference to currently selected `.eblock` DOM node, or null
- `selType` — string key of the selected block's type (e.g., `"hero"`, `"button"`), or null
- `isPrev` — boolean, whether preview mode is active
- `activeCpTab` — string, either `"content"` or `"style"`, which config panel tab is currently showing

All interaction logic branches off these four variables.

---

## 22. RESPONSIVE BEHAVIOUR

The editor is designed for desktop viewports. At the 600px canvas width plus any config panel width, the minimum comfortable viewport is approximately 900px wide. Below that:

- The email canvas uses `max-width: 100%` so it compresses gracefully
- The tray and send sheet use `max-width: calc(100vw - 24px)` so they never overflow
- The campaign meta section uses `max-width: 100%`
- No mobile-specific breakpoints are defined in the current implementation

---

*End of specification. Every value, behaviour, and interaction described in this document is derived directly from the source code of the editor. Nothing has been inferred or approximated.*
