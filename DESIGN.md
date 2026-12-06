# DESIGN.md — Board and Card

**Site title:** Board and Card — A Study Model in Four Views
**Running head:** Board and Card
**`<title>`:** Board and Card — A Study Model in Four Views
**Meta description:** Four photographs of an architectural study model in tan board and dark card, shown as taken and described only by what can be seen.

This is the authoritative spec. It was synthesised from three competing directions. The winner is **"Monograph in Board and Card"**, with a few grafts from **"N.T.S."** and **"Raking Light"**. Scores are in §14. If anything here conflicts with a proposal, this document wins.

Build target: one static page. Hand-written HTML, CSS and vanilla JS. No framework, no smooth-scroll or animation library, no build step beyond a one-off image-crop script.

---

## 1. Concept

This is a monograph for an object with no known author.

The model uses two materials for two jobs:

- **Tan board** stands up as walls. Its cut edges show as a paler line.
- **Dark warm-gray card** lies flat as floors.

Two orthogonal systems are turned against each other until they collide. Where they meet, they leave triangular spaces. Parts are held out from one side, and a single circle is cut through a slab.

The site uses the same economy as the model:

- The ground is paper, a lightened version of the tablecloth white.
- Tan is used only for things that stand (vertical rules, wall strokes). Card gray is used only for things that lie flat (horizontal rules, the one floor plate).
- A second, rotated grid appears only as hairlines. Its angle is **not measured from the model**. It is the diagonal of the photographs' own 3:4 frame: θ = atan(3/4) = 36.87°, a 3-4-5 rotation.

The four snapshots are the only primary evidence:

- Plates 1–4 are shown **whole and as taken**.
- The frontispiece and the details are crops, and every crop is labelled as one.
- Captions say only what can be seen.

A monograph normally prints its project data: maker, place, date, site, program and scale. This one prints **Unknown** for each. The data sits on a dark card floor plate with a circle cut through it, the way the model's lower terrace is cut.

**One recurring observation holds the site together: you can see the cloth through the model.** It shows through the glazing in Plate 2 and through the circle in Plates 3 and 4. There is no base, so the model stands directly on the cloth. The page plays the same role as the cloth. It is the surface the object is shown on, and at the end it shows through the cut in the last plane.

---

## 2. What we know (fact sheet for every writer and builder)

**Known (visible):**

- A physical study model with no roof.
- Tan board walls with visible paler cut edges, and dark warm-gray card floors.
- At least two orthogonal systems turned against each other, leaving triangular spaces.
- An upper box held out past the level beneath it, and a lighter, scuffed slab inside the upper box / over a lower level.
- Punched openings, one following a folded corner. Long glazed walls with thin mullions, and a recessed glazed level with mullions and transoms.
- An external stair that lands on the table, a sharp triangular wall plane, and a large rectangular room.
- A dark triangular opening where a floor appears cut away (view-01).
- A circle cut through the floor of a lower terrace.
- No base: the model stands directly on a white patterned tablecloth.
- Four smartphone photographs, 1500×2000. Views 1–3 are from above and view 4 is at eye level. Household furniture and a tissue box are behind the table in view-04, and a wooden tray edge is at the top right of views 2 and 3.

**Unknown (never invent):** maker, school, studio, client, award, place, site, date, program, scale, dimensions, orientation, the true angle between the grids, and whether any two photographed elements are the same element. Where two views appear to show one element, the copy must hedge.

**Fact traps found while reviewing the photos:**

- **The circle is not the model's only curve.** View-01 shows an irregular curved edge in a layer of floor card. Never write "the only curve".
- **The walls do not all stop at one height.** There are multiple levels and a double-height glazed wall. Never write "every wall stops at one height".
- **Not every window shows cloth.** The glazing in Plate 2 does; the openings in Plate 4 show dark interior. Never write "through every window".

---

## 3. Design principles

Each principle has a rationale and a rule that can be tested.

### 1. The photograph is evidence

**Rationale.** Nothing is known beyond four snapshots, so they are the record, not decoration. Grading or retouching them would be the visual equivalent of inventing an architect.

**Rule.**

- Plates 1–4 are the full, uncropped 1500×2000 frames.
- Only the frontispiece and the details are crops. Each crop is a pre-cut file whose caption begins "Frontispiece. Detail, from Plate n." or "Detail, from Plate n."
- At rest, no photograph has any of these: CSS `filter`, `mix-blend-mode`, opacity < 1, a mask, a gradient, a tint, an overlay, or text on top.
- Photos never translate, scale, parallax or fade. A one-shot `clip-path` reveal is their only motion.
- No `<img>` renders wider in CSS px than its source file's pixel width.

**Test.** A script asserts all of the following:

- `getComputedStyle(img).filter === 'none'`, and `opacity === '1'` after reveal.
- `img.getBoundingClientRect().width <= img.naturalWidth` for every `<img>`.
- Every `<img>` is inside a `<figure>` that has a `<figcaption>`.
- The plate files are byte-identical to `assets/img/view-0n.*`.

### 2. Say only what can be seen

**Rationale.** The monograph genre is built on facts we do not have. The voice earns authority by not inventing them, and by describing exactly what the plates show.

**Rule.**

- Copy contains no personal names, place names, institutions, years, dimensions, units, scales or room uses. Typeface names in the colophon are the one exception.
- Numbers are allowed only for plate and detail numbers, the folio, and "four" photographs (spelled out).
- Interpretation is always hedged: "reads as", "appears", "suggests".
- Every descriptive sentence can be ticked against a named plate.
- The Data block repeats "Unknown" flatly, without apology.

**Test.** Run these over `document.body.innerText`, excluding `#data dl dt` and the colophon typeface line:

- `/\b(1[5-9]\d\d|20\d\d)\b/` (years)
- `/\d+(\.\d+)?\s?(mm|cm|m|ft|in|°|deg|px)\b/` (measurements)
- `/\b1\s?:\s?\d+/` (scale ratios)
- `/\b(house|home|villa|residence|kitchen|bedroom|bathroom|living|dining|office|gallery|museum|client|studio|award|architect|stunning|bold|iconic|masterful|visionary|breathtaking)\b/i` (program and praise words)

All must return 0 matches. A reviewer then ticks every descriptive sentence against a plate.

### 3. Board stands, card lies

**Rationale.** In the model, colour follows posture: every standing plane is tan board and every lying plane is dark card. Making this the site's only colour logic builds the page the way the object is built, instead of just borrowing its colours.

**Rule.**

- **On Paper:** every vertical line (`border-left`/`border-right`, column rules, diagram wall strokes) is `--board`. Every horizontal line (`border-top`/`border-bottom`, link underlines, the running-head rule) is `--card`.
- **On the one Card ground (`#data`):** every line is `--edge`, because the cut edge catches the light.
- Filled areas that are not photographs may only be `--paper`, `--cloth` (placeholders, contact sheet, viewer) or `--card` (a floor).
- Tan tokens (`--board`, `--board-deep`, `--edge`) are **never a fill**.
- Exemption: true circles (`border-radius: 50%`) and photo-overlay lines (Principle 4).

**Test.** A script walks `document.querySelectorAll('*')` outside `#data`. It asserts:

- Every non-zero `border-left`/`border-right` colour is `rgb(140, 114, 81)`.
- Every non-zero `border-top`/`border-bottom` colour is `rgb(62, 54, 44)`.
- Inside `#data`, all non-zero border colours are `rgb(228, 203, 165)`.
- No `background-color` anywhere equals `--board`, `--board-deep` or `--edge`.

### 4. Edge, not shadow

**Rationale.** The model reads in depth because its cut edges catch the light as a paler line. Nothing on it is blurred, rounded or softened.

**Rule.**

- The stylesheet has no `box-shadow`, `text-shadow`, `filter`, `backdrop-filter`, `drop-shadow` or `blur`.
- The only gradient is the single `radial-gradient` mask in `#data`.
- `border-radius` appears only as `50%`, on true circles: the loupe, the Data hole ring, and the diagram's coincidence dots.
- Every rule and stroke is exactly 1 CSS px, with `vector-effect: non-scaling-stroke` on SVG. Focus outlines (2px, §10) are the only exception.
- **Photo-overlay lines** (annotation markers, the locator rectangle, the loupe ring) are always a **double hairline**: 1px `--ink` outside and 1px `--edge` inside. This keeps them ≥ 3:1 against any part of any photo, whether tan board, dark card or white cloth.

**Test.**

- `grep -E "box-shadow|text-shadow|filter:|backdrop-filter|blur\(" site.css` returns nothing.
- Every `border-radius` value found is `50%`.
- `grep -c "gradient(" site.css` returns 1 (plus its `-webkit-` duplicate).

### 5. Two grids, one honest angle

**Rationale.** The model is organised by orthogonal systems turned against each other, and their collision produces its triangular leftover spaces. The site needs a second grid as well, but an honest one. Perspective photos cannot measure the model's angle, so θ comes from the 3:4 plate's own diagonal.

**Rule.**

- All text and images sit on the orthogonal 12-column grid (grid A).
- The second grid (grid B) exists **only** as 1px SVG hairlines, rotated by `--theta: 36.87deg` (atan 3/4).
- Grid B appears in exactly two places:
  - the collision diagram (§9.2);
  - the knife-cut line, whose edge runs parallel to each plate's diagonal (§9.1).
- No element that contains text is rotated, and no text sits on grid B.
- Every rotation in CSS, SVG or JS is one of 0, ±36.87, ±53.13 degrees.
- Visible copy never states an angle for the model. The colophon explains where θ comes from, without a number.

**Test.**

- `grep -oE "rotate\([^)]*\)"` across CSS, JS and SVG returns only values in that set or `var(--theta)` / `var(--theta-c)`.
- A script asserts that no element whose computed `transform` is not `none` contains a non-empty text node.

### 6. Held from one side

**Rationale.** The upper box in Plate 4 and the lighter slab in Plate 1 project past the floors beneath them, held from one side. Plates behave the same way on the page: fixed to one viewport edge, free at the other, with the caption hanging off the free side.

**Rule.**

- At viewport widths of 900px and up, every full plate (`.plate`) and the frontispiece touch exactly one viewport edge: `(rect.left === 0) XOR (Math.round(rect.right) === innerWidth)`.
- Anchoring alternates: Frontispiece left, Plate 1 right, Plate 2 left, Plate 3 right, Plate 4 left.
- The caption block sits one gutter clear of the free edge, bottom-aligned with the plate.
- Below 900px, plates are full-bleed and captions follow beneath. This is the one documented exception.

**Test.** A Playwright run at 1440×900 and at 1024×768 checks the XOR rule for every `.plate` and for `.frontispiece img`.

### 7. Half the page is tablecloth

**Rationale.** In every photograph the model fills well under half the frame, and the rest is cloth. The page keeps the same share of empty surface. Whitespace here is the surface the object is shown on, not padding.

**Rule.**

- At 1440×900, when scrolled to each section id (and each `#plate-n`), the combined clipped bounding-box area of `img, p, h1, h2, h3, figcaption, dl, ol, svg` is ≤ 60% of the viewport.
- Running text never spans more than 5 of 12 columns or 62ch.
- Vertical space between sections and between plates is ≥ `max(24svh, 160px)`.
- No viewport-tall block holds more than one full plate.

**Test.** A Playwright script scrolls to each id, sums the rects clipped to the viewport, and asserts the total is ≤ 0.6 × 1440 × 900.

---

## 4. Colour tokens

Sampled from the photos (median values; see §14 notes), then tuned for contrast.

| Token | Hex | Role | Sampled from |
|---|---|---|---|
| `--paper` | `#F1F1EE` | Page ground. The cool white of the cloth, lifted two steps, so each photo reads as a slightly grayer plate on a page. | Cloth medians `#CCCFCF`–`#D5D4D0` |
| `--cloth` | `#DAD9D5` | Image placeholders while loading. Background of the contact sheet and the loupe viewer. | Cloth, views 2–4 |
| `--ink` | `#1C1610` | All display and body text. The outer ring of photo-overlay lines. Focus outline on Paper and Cloth. | Deepest shadow under the cantilever, view-04 |
| `--note` | `#655C52` | Captions, labels, running head, secondary text. Grid hairlines at `stroke-opacity: .35`. | Warm gray between card and board |
| `--board` | `#8C7251` | Vertical rules and borders, diagram wall strokes. Text only at ≥ 24px. | Lit face of the upper box, view-04 (`#8C7254`) |
| `--board-deep` | `#6E5638` | Tan text below 24px: plate numerals in lists, annotation letters, link hover. | Board in shade, views 2–3 |
| `--edge` | `#E4CBA5` | The cut-edge line: knife-cut line, inner ring of photo-overlay lines, all lines and labels on Card. | Brightest cut edges and lighter slab (`#D1B898`–`#ECD3AB`) |
| `--card` | `#3E362C` | Horizontal rules and borders, the `#data` floor-plate ground, the diagram's floor fill. | Floor card between shade `#362B1E` and lit `#544C40` |

`--note` is darkened from the proposal's `#6A6157` so that captions also pass AA on Cloth.

**Text contrast (WCAG 2.2, computed):**

| Foreground on background | Ratio | Allowed use |
|---|---|---|
| `--ink` on `--paper` | 15.84:1 | All text |
| `--ink` on `--cloth` | 12.69:1 | All text |
| `--note` on `--paper` | 5.79:1 | AA text at any size (captions 12px+) |
| `--note` on `--cloth` | 4.64:1 | AA text at any size |
| `--board-deep` on `--paper` | 6.08:1 | AA text at any size |
| `--board-deep` on `--cloth` | 4.87:1 | AA text at any size |
| `--board` on `--paper` | 4.00:1 | **Large text only** (≥ 24px). Never body or captions. |
| `--paper` on `--card` | 10.49:1 | Data values, all text |
| `--edge` on `--card` | 7.57:1 | Data labels, colophon, all text |
| `--edge` on `--paper` | 1.39:1 | **Never text.** Decorative line only. |

**Non-text contrast (1.4.11):**

- `--card` rules on Paper: 10.5:1.
- `--board` rules on Paper: 4.0:1.
- Photo-overlay double hairline: ≥ 3:1 on every photo region, because `--ink` covers light regions and `--edge` covers dark ones.
- Grid hairlines at .35 opacity are decorative and exempt.

**Lint:**

- Fail the build on any `--board` text under 24px.
- Fail on any `--edge` text outside `#data`.
- Fail on any text on `--cloth` that is not `--ink` or `--note`.

---

## 5. Type system

Two families. One weight of the display face, standing in for two materials.

| Role | Family (Fontsource) | Settings |
|---|---|---|
| Display | **Bodoni Moda** — `@fontsource-variable/bodoni-moda` (opsz 6–96, wght 400–900) | wght **400 only**, `font-optical-sizing: auto`, sentence case, never all caps, never italic, never bold, never below 38px |
| Text | **Inter** — `@fontsource-variable/inter` (wght 100–900; opsz 14–32 where the package ships the opsz file) | 400 body/caption, 500 labels and h3, `font-optical-sizing: auto`, `font-variant-numeric: tabular-nums lining-nums` on all numbers |
| Mono | None, on purpose | Folios, indices and numerals use Inter tabular figures. A third family would be ornament. |

**Font files and loading:**

- Self-host the Latin-subset variable `woff2` from each package in `assets/fonts/`. Use the full-axes (`opsz`) file if present; otherwise the `wght` file.
- Use `font-display: swap`.
- Preload Bodoni Moda only, because the title is the first text seen.
- Define metric-matched fallbacks to stop layout shift. Compute `size-adjust`, `ascent-override` and `descent-override` with a fallback-metrics tool:
  - `"Inter Fallback"` uses `local("Arial")`; expect `size-adjust` ≈ 107%.
  - `"Bodoni Fallback"` uses `local("Didot"), local("Bodoni 72"), local("Times New Roman")`.

**Why these two:** Bodoni's contrast between hairline and stem mirrors the model: a thick board face beside a hairline cut edge. At high optical sizes the hairlines are as thin as the cut lines in the photos. Inter's tabular figures keep plate lists and folios aligned to the column.

**Scale.** Perfect fourth (×1.333) on a 16px root, interpolated linearly from 360px to 1600px viewports. Line-heights snap to a 4px baseline with `line-height: round(nearest, <factor>em, 4px)`, falling back to the unitless factor.

| Token | Size `clamp()` | px @360 → @1600 | Line-height factor | Tracking | Family / weight | Used for |
|---|---|---|---|---|---|---|
| `--fs-display` | `clamp(3.5rem, 2.3387rem + 5.1613vw, 7.5rem)` | 56 → 120 | 0.92 | −0.015em | Bodoni 400 | Site title (h1) only |
| `--fs-numeral` | `clamp(3.125rem, 2.3992rem + 3.2258vw, 5.625rem)` | 50 → 90 | 1.0 | −0.015em | Bodoni 400 | Large plate numerals beside each plate |
| `--fs-h2` | `clamp(2.375rem, 1.8488rem + 2.3387vw, 4.1875rem)` | 38 → 67 | 1.04 | −0.015em | Bodoni 400 | The section titles |
| `--fs-data` | `2.375rem` (fixed) | 38 | 1.05 | −0.01em | Bodoni 400 | Data values ("Unknown") |
| `--fs-h3` | `clamp(1.375rem, 1.2661rem + 0.4839vw, 1.75rem)` | 22 → 28 | 1.15 | −0.01em | Inter 500 | Detail titles, "Plate" titles in contents |
| `--fs-lead` | `clamp(1.125rem, 1.0706rem + 0.2419vw, 1.3125rem)` | 18 → 21 | 1.35 | 0 | Inter 400 | Subtitle, section leads |
| `--fs-body` | `clamp(1rem, 0.9637rem + 0.1613vw, 1.125rem)` | 16 → 18 | 1.55 | 0 | Inter 400 | Essay, list descriptions |
| `--fs-small` | `clamp(0.875rem, 0.8387rem + 0.1613vw, 1rem)` | 14 → 16 | 1.5 | 0 | Inter 400 | Annotation key text, viewer controls |
| `--fs-caption` | `clamp(0.75rem, 0.7319rem + 0.0806vw, 0.8125rem)` | 12 → 13 | 1.4 | 0 | Inter 400, `--note` | Figcaptions, colophon |
| `--fs-label` | `0.6875rem` (fixed) | 11 | 16px | +0.08em, uppercase | Inter 500, `--note` | Running head, section labels, viewpoint labels, Data `dt` |

Bodoni is limited to the h1, the section titles, plate numerals and Data values, and is never smaller than 38px. Use `text-wrap: balance` on all headings. Use `hanging-punctuation: first` where supported.

---

## 6. Grid, spacing and the rotated angle

**Grid A (orthogonal, 12 columns, ≥ 900px):**

```css
:root {
  --head: 40px;
  --margin: clamp(20px, 5.5vw, 112px);
  --gutter: clamp(16px, 1.75vw, 32px);
  --content: min(1600px, 100% - 2 * var(--margin));   /* resolved on the grid container */
  --col: calc((var(--content) - 11 * var(--gutter)) / 12);
  --pitch: calc(var(--col) + var(--gutter));
  --theta: 36.87deg;     /* atan(3/4): the diagonal of the photographs' 3:4 frame. NOT measured from the model. */
  --theta-c: 53.13deg;   /* 90deg - theta: angle of the plate diagonal to the horizontal */
}
.grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter);
        width: min(1600px, 100% - 2 * var(--margin)); margin-inline: auto; }
```

At 1440×900 this gives: margin ≈ 79px, gutter ≈ 25px, column ≈ 84px, pitch ≈ 109px.

**Column roles:**

- **Essay text:** cols 8–12, max 62ch.
- **Section titles (h2):** start at col 1 or col 7, never span more than 6 columns.
- **Captions and annotation keys:** a block `calc(3 * var(--pitch) - var(--gutter))` wide (min 200px), one gutter clear of the plate's free edge, bottom-aligned with the plate. Build it with a figure-level grid, mirrored for right-anchored plates: `grid-template-columns: var(--plate-w) var(--gutter) <caption-w> 1fr`.
- **Details:** each crop spans 5–6 columns at most and renders at ≤ its native pixel width.

**Plate geometry:**

- `--plate-h: calc(100svh - var(--head))` from 1200px up, and `calc(88svh - var(--head))` from 900–1199px.
- `.plate img { width: min(calc(var(--plate-h) * 0.75), 62vw, 1500px); aspect-ratio: 3 / 4; height: auto; }`
- The plate is flush to one viewport edge. Leaving the margin on that side is the cantilever.

**Frontispiece geometry:**

- The 4:3 landscape crop is `width: min(56vw, 1500px)`, flush left, vertically centred in `100svh` below the head.
- The title block starts one gutter right of the photo, spans ≤ 5 columns, and is bottom-aligned with the photo's lower edge.

**Breakpoints:**

- **≥ 1200px:** the full system.
- **900–1199px:** plates are `88svh` tall and captions move beneath the plate's free side.
- **< 900px:**
  - 4-column grid with 20px margins and 16px gutters.
  - Plates and the frontispiece are full-bleed (`width: 100%`), with captions beneath.
  - The diagram shows its final state, not sticky.
  - The contact sheet becomes 2×2.

**Spacing.** Baseline is 4px. All vertical spacing is a multiple of 8px:

- `--sp-1` 8 · `--sp-2` 16 · `--sp-3` 24 · `--sp-4` 32 · `--sp-5` 48 · `--sp-6` 64 · `--sp-7` 96 · `--sp-8` 128
- `--gap-section: max(24svh, 160px)` between sections and between plates.

**Running head:**

- Fixed, 40px tall, on `--paper`, with a 1px `--card` bottom rule.
- Left: "Board and Card" in `--fs-label`. Right: the current section label and folio, e.g. "Plate 2 · 04 / 07", in Inter 11px tabular.
- A 1px `--board` vertical rule divides the two halves at the start of col 7.
- It is hidden while the frontispiece is ≥ 50% in view, by a class toggle with no animation. It is always shown when JS is absent.
- Anchors get `scroll-margin-top: var(--head)`.

**How the model's rotated grids are expressed:**

- The model's angle is **never measured or quoted**. Its angle is in fact unknowable from perspective photos.
- The site uses one design constant: `--theta` = atan(3/4) = 36.87°, plus its complement `--theta-c` = 53.13°. JS uses `const THETA = Math.atan2(3, 4)`.
- Rotating a square lattice by a 3-4-5 angle makes **one lattice point in five** coincide with the original grid (a Σ5 coincidence lattice). The diagram draws those shared points.
- The leftover spaces of that rotation are 3-4-5 right triangles, the same proportion as the photo frame.
- The knife-cut line runs parallel to each 3:4 plate's diagonal. That puts it at `--theta-c` to the horizontal, so every reveal enacts the second grid without a single `rotate()`.

---

## 7. Image treatment

**Sources** live in `assets/img/`:

- `view-0n.jpg|webp` at 1500×2000.
- `view-0n-sm.jpg|webp` at 800×1067.

Crops are cut **once** by a script (PIL or sharp) into `assets/img/crops/` as `.webp` (quality ≈ 80) and `.jpg` (quality ≈ 85). The crop rectangle *is* the file, so CSS never crops: no `object-fit: cover` and no `object-position`. That way overlays register exactly.

**Crop table.** Coordinates are source px from the 1500×2000 masters. Each was checked by eye.

| ID | File | Source | Rect (x0, y0, x1, y1) | Size | Shows |
|---|---|---|---|---|---|
| F | `frontispiece` | view-04 | 0, 300, 1500, 1425 | 1500×1125 (4:3) | The whole eye-level elevation: upper box held out, folded-corner window, recessed glazed level, lower floor plate, folded wall, circle-cut terrace. Below the tissue box and the chair. A dark sliver of furniture shadow at top-left is kept as found. |
| D1 | `d-circle` | view-03 | 400, 1150, 900, 1650 | 500×500 | The circle cut through the lower terrace, with cloth through it |
| D2 | `d-corner-window` | view-04 | 100, 450, 700, 950 | 600×500 | Punched openings, one following the folded corner of the upper box |
| D3 | `d-stair` | view-02 | 700, 950, 1200, 1450 | 500×500 | External stair: scored treads in dark card, landing on the cloth |
| D4 | `d-glazing` | view-02 | 300, 220, 850, 560 | 550×340 | Long glazed wall with thin mullions, with cloth through it |
| D5 | `d-slab` | view-01 | 780, 700, 1480, 1250 | 700×550 | The lighter, scuffed slab over the level below |
| D6 | `d-wedge` | view-01 | 560, 220, 1240, 640 | 680×420 | Walls closing to a triangular point at the back, with cloth at the tip |
| D7 | `d-meet` | view-03 | 760, 540, 1180, 900 | 420×360 | Walls on two directions running into each other, leaving sharp triangles (used in the essay) |

Also export an 800w version of F, and 50% versions of D1–D7 for screens under 600px.

**Markup:** every image uses `<picture>` with webp first and jpg fallback.

- Each `<img>` has `width` and `height` attributes equal to the file's pixels, plus `decoding="async"`.
- Everything except F has `loading="lazy"`.
- `sizes`:
  - Plates: `(min-width: 900px) 62vw, 100vw`.
  - F: `(min-width: 900px) 56vw, 100vw`.
- F has `fetchpriority="high"` and is preloaded with `<link rel="preload" as="image" imagesrcset=… imagesizes=…>`.
- Placeholder background is `--cloth` until load. No blur-up and no fade.

**Overlays.** Annotation markers and locator rectangles live in an absolutely positioned `<svg>` over the image, whose `viewBox` equals the image file's pixel box (`0 0 1500 2000` for plates). Coordinates are authored in **source pixels**, so they register at every width (grafted from N.T.S.).

- They are invisible at rest.
- A marker appears only while its letter key is hovered, focused or pressed.
- A debug flag (`?debug=markers`) shows all markers at once, for checking registration at 360, 768 and 1440px widths. The error must be ≤ 2 CSS px.

**Alt text** describes only visible content, in the caption voice. For example, Plate 1: "High view from above of a model made of tan board walls and dark gray card floors, standing on a white patterned tablecloth. A long bar of rooms runs across the middle; at right, a lighter slab projects past the floor beneath it; at the back, walls close to a triangular point."

Plates never carry text on top. All text sits beside or beneath them.

---

## 8. Motion

**Motion is a blade, not a bounce.** Only four things move:

1. hairlines (drawn with `stroke-dashoffset`);
2. `clip-path` (the knife cut, the diagram's floor fill, the contents rule);
3. grid B's rotation in the diagram;
4. the Data circle's radius (a registered custom property).

Photographs never translate, scale, parallax or fade.

| Token | Value |
|---|---|
| `--ease-blade` | `cubic-bezier(0.2, 0, 0, 1)` (all transitions and animations) |
| `--dur-cut` | 700ms (knife cut, floor-fill wipe) |
| `--dur-circle` | 900ms (Data circle) |
| `--dur-rotate` | 1200ms (grid B rotation) |
| `--dur-draw` | ≤ 1200ms total per line group; stagger ≤ 80ms; coincidence dots draw together in 600ms |
| `--dur-ui` | 160ms (contents rule, marker draw on key focus, link colour) |

**Scroll behaviour:**

- Native scroll only: no scroll-jacking, no snap, no pinning longer than the sticky diagram, no smooth-scroll library.
- `scroll-behavior: smooth` applies only inside `@media (prefers-reduced-motion: no-preference)`.
- All triggers use `IntersectionObserver`; no `animation-timeline` dependency.
- Each reveal (knife cut, Data circle) runs **once** and never reverses.
- The diagram steps are *state*, not reveals: they follow whichever paragraph is active, in both directions.

**Progressive enhancement:**

- Initial hidden states (clipped plates, closed circle) apply only under `html.js.motion-ok`. That class is set by an inline script when JS runs, `IntersectionObserver` exists, and `matchMedia('(prefers-reduced-motion: reduce)')` is false.
- Without it, everything renders in its final state.
- Elements already ≥ 35% visible at load (for example, after a deep link to `#plate-3`) render final with no animation.

**`prefers-reduced-motion: reduce`:**

- Every element renders in its final state.
- No clip animations, no rotation, no draws.
- The diagram shows step 3 statically.
- The Data circle is open.
- Annotation markers appear instantly.
- The loupe still works, because it follows input rather than animating.

The frontispiece (the LCP image) never animates.

---

## 9. Signature moments

### 9.1 The knife cut (Plates 1–4)

Each full plate is revealed once, the first time it is ≥ 35% visible (`IntersectionObserver` threshold 0.35). The reveal is an animated `clip-path` polygon whose leading edge is parallel to the plate's top-left→bottom-right diagonal. It sweeps from the bottom-left corner to the top-right corner over 700ms with `--ease-blade`.

- In normalised plate coordinates (u = x/w, v = y/h) the revealed region is u − v ≤ c, with c going from −1 to +1.
- The polygon keeps a constant vertex count, so it interpolates cleanly. Points outside the box are clipped by the box:

```css
@keyframes knife {
  from { clip-path: polygon(-200% -100%, 100% 200%, -200% 200%, -200% -100%); } /* c = -1 */
  to   { clip-path: polygon(0% -100%, 300% 200%, -200% 200%, -200% -100%); }    /* c = +1 */
}
html.js.motion-ok .plate:not(.is-cut) img { clip-path: polygon(-200% -100%, 100% 200%, -200% 200%, -200% -100%); }
html.js.motion-ok .plate.is-cutting img { animation: knife var(--dur-cut) var(--ease-blade) both; }
```

**The blade line:**

- An `<svg class="blade" viewBox="0 0 3 4" preserveAspectRatio="none" aria-hidden="true">` sits over the plate with `overflow: hidden`.
- It holds one `<line x1="-3" y1="-4" x2="6" y2="8" stroke="var(--edge)" vector-effect="non-scaling-stroke">`. That line passes through (0,0) and (3,4), so it is parallel to the diagonal.
- It is animated with `transform: translateX(-3px → 3px)` in user units (c = −1 → +1), with the same duration and easing.
- At the end its `opacity` drops to 0 in a single step. This is the only opacity change, and it is on a line, not a photo.

The photograph is cut open like board under a blade. It never moves or scales.

The knife cut is skipped for the frontispiece, under reduced motion, and without JS.

### 9.2 The collision diagram (section "Two grids")

A square SVG, sticky (`position: sticky; top: calc(var(--head) + 8svh)`) in cols 1–6 at ≥ 900px. Three short paragraphs scroll past in cols 8–12.

**Geometry**, in module units (1 module = 1 user unit; strokes are non-scaling):

- `viewBox="-2 -2 11 11"`.
- **Grid A:** lines at every integer x and y from −2 to 9. `stroke: var(--note); stroke-opacity: .35`.
- **Room A:** `<rect x="0" y="0" width="7" height="7">`, `stroke: var(--board)`, no fill.
- **Grid B and room B** are inside nested groups, so that a CSS rotate pivots on the room's centre:
  ```
  <g transform="translate(3.5 3.5)">
    <g class="rot">
      <g transform="translate(-3.5 -3.5)">
        [grid lines from −8 to 15]
        <rect class="floor" x="1" y="1" width="5" height="5"/>
      </g>
    </g>
  </g>
  ```
  - `.rot` takes `transform: rotate(0deg)` → `rotate(var(--theta))`, with default `transform-box: view-box` and `transform-origin: 0 0`.
  - Room B (`.floor`) has `stroke: var(--board)` and `fill: var(--card)`, hidden by `clip-path: inset(0 100% 0 0)` until step 3.
  - At θ, room B's corners land exactly on the grid-A points (3,0), (7,3), (4,7) and (0,4). It is inscribed in room A.
- **Residual triangles:** four `<polygon>`s, `(0,0 3,0 0,4)`, `(3,0 7,0 7,3)`, `(7,3 7,7 4,7)` and `(4,7 0,7 0,4)`, each with `stroke: var(--board)` and `fill: none`. They are drawn by `stroke-dashoffset` and stay Paper. These are the leftover spaces, each a 3-4-5 triangle.
- **Coincidence dots:** open circles, `r = 0.12`, `stroke: var(--ink)`, no fill, at every point (3,0) + a·(1,2) + b·(2,−1) inside the viewBox. This is the Σ5 lattice: one grid-B point in five lands on grid A. It includes all four corners of room B.

**Steps.** An `IntersectionObserver` with `rootMargin: "-50% 0px -50% 0px"` watches each paragraph.

| Step | Trigger | State |
|---|---|---|
| 1 | Section enters | Grid A and room A only. Grid B is coincident with grid A (rotation 0), so it is invisible. |
| 2 | ¶1 active ("two systems… turned… triangles") | `.rot` rotates 0 → `--theta` over 1200ms. When it finishes, the triangles draw (≤ 1200ms, 80ms stagger) and the dots draw together (600ms). |
| 3 | ¶2 active ("card lies flat as floors") | Room B's floor wipes in with Card: `clip-path: inset(0 100% 0 0)` → `inset(0)` over 700ms. A floor where two systems collide; the triangles stay empty Paper. |

¶3 leaves the diagram at step 3. Scrolling back up reverses the steps.

**Caption** (Inter caption, under the SVG): "Diagram of the idea, not a plan of the model."

**Accessibility:** `role="img"` with `aria-labelledby` pointing to a visually hidden description: "Two square grids. A second grid is turned against the first until one point in five coincides. A square room on the turned grid sits inside a square room on the first; the four leftover corners are triangles."

**Below 900px and under reduced motion:** the diagram is static at step 3, not sticky, and placed after ¶1. It is plain SVG with no library.

### 9.3 The circle loupe (section "Look closer")

**Contact sheet:**

- The four views are `-sm` webp images at equal height, `clamp(240px, 40svh, 420px)`, on a full-width `--cloth` band.
- Each is an `<a href="assets/img/view-0n.jpg">`, so without JS it opens the full photograph as taken. This is the "plain view" grafted from Raking Light.
- JS intercepts the click and opens a native `<dialog>` with `showModal()`.

**Viewer (`<dialog class="viewer">`):**

- Full viewport, `--paper` background, `::backdrop` is `--paper`. No blur.
- Top bar (40px): buttons "Plate 1"–"Plate 4" (`aria-pressed`) and "Close".
- The selected plate is shown at `height: calc(100svh - 72px)`, centred.
- The full-resolution file loads on demand as the loupe's background: `image-set(url(view-0n.webp) type("image/webp"), url(view-0n.jpg) type("image/jpeg"))`.

**Loupe:**

- A 240px circle (160px under 600px viewport width), `border-radius: 50%`.
- Double ring: `border: 1px solid var(--ink)` plus `outline: 1px solid var(--edge); outline-offset: -2px`. No shadow.
- `background-size: 1500px 2000px` (**one source pixel per CSS pixel**).
- `background-position: calc(120px - sx) calc(120px - sy)`, where sx = pointerX / displayedWidth × 1500 (and likewise for y).
- It reuses the model's circle cut as an instrument for looking.

**Input:**

- **Pointer:** the loupe follows the pointer.
- **Touch:** drag, with the loupe drawn 140px above the finger so the finger doesn't hide it. Set `touch-action: none` on the image.
- **Keyboard:** the image is focusable (`tabindex="0"`).
  - Arrow keys move the loupe 24px, Shift+arrows 96px, Home re-centres it.
  - Tab moves between the image, the plate buttons and Close.
  - Esc closes (native) and returns focus to the thumbnail that opened the viewer.

**Live region:** `aria-live="polite"` announces the plate and region on change in a 3×3 grid, e.g. "Plate 3, lower left". Announcements are throttled to one per 500ms.

**Instructions** (visible, Inter small): "Move the circle with a pointer, a finger or the arrow keys."

### 9.4 The cut floor plate (section "Data")

The closing section is a full-bleed `--card` ground with a circle cut through it, so the `--paper` beneath shows through. The last horizontal plane is cut the way the model's lower terrace is cut in Plates 3 and 4.

```css
@property --r { syntax: '<length>'; inherits: false; initial-value: 0px; }
#data { --r-final: calc(2 * var(--pitch) - var(--gutter) / 2); /* diameter ≈ 4 columns */
        --r: var(--r-final);
        -webkit-mask-image: radial-gradient(circle at var(--cx) var(--cy), transparent var(--r), #000 calc(var(--r) + 0.5px));
                mask-image: radial-gradient(circle at var(--cx) var(--cy), transparent var(--r), #000 calc(var(--r) + 0.5px)); }
html.js.motion-ok #data:not(.is-open) { --r: 0px; }
html.js.motion-ok #data.is-open { transition: --r var(--dur-circle) var(--ease-blade); }
```

**Placement and ring:**

- The circle is centred on cols 9–12 at ≥ 900px and vertically centred in the section. Below 900px it sits beneath the text, with diameter = 60% of the content width.
- An absolutely positioned ring (`border: 1px solid var(--edge); border-radius: 50%`, sized `2 * var(--r)`) traces the cut edge, as the paler rim does around the model's circle.
- The circle opens once, when the section is ≥ 35% visible, over 900ms. It is static and open under reduced motion.

---

## 10. Page outline

Folio numbers `01`–`07` appear in the running head. Section titles are h2 in Bodoni. The h1 is the site title.

### 01 · `#frontispiece` — "Board and Card"

- **Purpose:** open like a book. One photograph, one title, nothing else.
- **Layout:**
  - Crop **F** (view-04, 4:3), flush left at `min(56vw, 1500px)`, vertically centred.
  - In the title block, bottom-aligned with the photo's lower edge:
    - h1 "Board and Card" (`--fs-display`);
    - the subtitle "A study model in four views" (`--fs-lead`, `--note`);
    - the label "Frontispiece. Detail, from Plate 4. At eye level." (`--fs-label`).
  - Below 900px: full-bleed photo, then the title block.
- **Image:** F with `fetchpriority=high`, preloaded, webp/jpg, no reveal.
- **Alt:** "At eye level: the model's upper box, with punched openings, held out past a glazed level beneath it; at right, a folded wall and a terrace with a circle cut through it."

### 02 · `#contents` — "List of plates"

- **Purpose:** a monograph's list of plates, eight rows.
- **Layout:**
  - h2 in cols 1–4.
  - An `<ol>` in cols 5–12. Each row is one `<a>` with a 1px `--card` top rule. Columns in each row:
    1. a thumbnail (96px wide, 3:4, from the `-sm` webp; only for Frontispiece and Plates);
    2. a label ("Plate 1") in Inter 16 tabular `--board-deep`;
    3. a viewpoint label (`--fs-label`);
    4. a one-line description (`--fs-body`).
  - On hover or focus, a 1px `--board` vertical rule draws beside the row (`clip-path` inset, 160ms). No zoom.
- **Rows:**

| Label | Viewpoint | Description |
|---|---|---|
| Frontispiece | At eye level | A detail of Plate 4. |
| Plate 1 | From above | A long bar of rooms; at right, a lighter slab runs out past the floor below. |
| Plate 2 | From above | A long glazed wall; a large rectangular room; a stair down to the table. |
| Plate 3 | From above | Volumes turned against each other; a circle cut through the lower terrace. |
| Plate 4 | At eye level | An upper box held out past the glazed level beneath it. |
| Details | — | Six crops from the four plates. |
| Look closer | — | The four photographs under a loupe. |
| Data | — | What is known, and what is not. |

There is no rotated-grid field here; grid B first appears in the diagram.

### 03 · `#two-grids` — "Two grids"

- **Purpose:** the only essay. Three paragraphs, ≤ 350 words, interpreting the visible formal idea. Every claim is hedged and points to a plate.
- **Layout:** the sticky diagram (§9.2) in cols 1–6; paragraphs in cols 8–12, spaced ≥ 60svh apart so each can drive a step. Detail **D7** hangs after ¶1, flush to the right column edge, rendered at ≤ 420px.
  - D7 caption: "Where the grids meet. Detail, from Plate 3. Walls on two directions run into each other and leave sharp triangular spaces."
- **Copy (final draft; edit only for rhythm, never for facts):**
  - ¶1: "Seen from above, the model has no roof. The pale top edges of its walls draw the rooms almost as a plan would (Plates 1–3). Two orthogonal systems appear to be at work, turned against each other, and neither gives way. Where they cross, the leftover spaces are triangles (Plate 3)."
  - ¶2: "Two materials do two jobs. Tan board stands up as walls, and its cut edges show as a paler line. Dark card lies flat as floors. Openings are cut straight through the board: punched windows, one of which follows a folded corner (Plate 4), and long walls of glazing divided by thin mullions (Plates 2 and 3). Through the glazing, the tablecloth."
  - ¶3: "Some parts are held from one side. The upper box projects past the glazed level beneath it (Plate 4), and a lighter slab runs out over the floor below (Plate 1). A stair leaves the model and lands on the table itself; there is no base (Plate 2). At the lower terrace a circle is cut through the floor, and the cloth shows through it (Plates 3 and 4). It reads as the most deliberate cut in the model: a round hole among straight lines."

### 04 · `#plates` — "Plates"

- **Purpose:** the core. Each view is a full plate with lettered annotations (a–e) that name only visible features.
- **Lead:** "Four photographs, shown whole and as taken. Letters beside each plate point to what it shows."
- **Layout:**
  - Four `<figure class="plate" id="plate-n">` elements, each `--plate-h` tall, anchored right, left, right, left. Each is revealed by the knife cut and separated by `--gap-section`.
  - The caption block on the free side holds:
    - a Bodoni numeral (`--fs-numeral`, `--ink`);
    - the label "Plate n";
    - the annotation key, an `<ol>` of `<button aria-pressed>` with letter (`--board-deep`, tabular) and text (`--fs-small`);
    - the caption.
  - Hovering, focusing or pressing a letter draws its double-hairline circle on the photo in 160ms (`stroke-dashoffset`). It disappears when focus or hover leaves, unless pressed.
- **Images:** view-01 to view-04, full frame, with `srcset` 800w/1500w.
- **Captions and keys.** Marker coordinates are source px (cx, cy, r), approximate, to be verified on the debug page.

**Plate 1** (view-01). Caption: "Plate 1. From above. A long bar of rooms with dark gray floors. At right, a lighter slab runs out past the floor beneath it; at the back, walls close to a triangular point."

| Letter | Feature | cx | cy | r |
|---|---|---|---|---|
| a | Lighter slab, projecting past the level below | 1130 | 880 | 170 |
| b | Triangular point at the back | 960 | 330 | 110 |
| c | Dark gray card floors | 330 | 760 | 120 |
| d | Two slot openings in the end wall | 745 | 1180 | 70 |
| e | A dark triangular opening where the floor appears cut away | 1060 | 740 | 90 |

**Plate 2** (view-02). Caption: "Plate 2. From above. A long wall glazed with thin mullions; through it, the tablecloth. At right, a large rectangular room. At bottom right, a stair descends and lands on the table."

| Letter | Feature | cx | cy | r |
|---|---|---|---|---|
| a | Long glazed wall, with the cloth seen through it | 560 | 380 | 150 |
| b | Large rectangular room | 1130 | 820 | 170 |
| c | Stair landing on the table | 930 | 1220 | 120 |
| d | Sharp triangular wall plane | 180 | 860 | 130 |
| e | Two slot openings in a folded wall | 360 | 990 | 60 |

**Plate 3** (view-03). Caption: "Plate 3. From above. Volumes turned against each other. A circle is cut through the lower terrace; the tablecloth shows through it."

| Letter | Feature | cx | cy | r |
|---|---|---|---|---|
| a | Circle cut through the lower terrace | 530 | 1415 | 90 |
| b | Tall wall with a grid of glazing | 380 | 700 | 170 |
| c | Stair projecting outward | 1270 | 720 | 140 |
| d | Triangular spaces where the directions meet | 970 | 720 | 120 |
| e | Large rectangular room | 990 | 420 | 160 |

**Plate 4** (view-04). Caption: "Plate 4. At eye level. An upper box is held out past the level beneath it. Below, a recessed level glazed with mullions and transoms; at right, a folded wall and the circle-cut terrace, seen at a low angle."

| Letter | Feature | cx | cy | r |
|---|---|---|---|---|
| a | Underside of the upper box, held out | 230 | 850 | 80 |
| b | Punched opening that follows a folded corner | 315 | 760 | 110 |
| c | Recessed glazed level | 750 | 700 | 170 |
| d | Lower floor plate | 720 | 1010 | 120 |
| e | Terrace with a circle cut through it | 1310 | 885 | 80 |

**Plate alt texts:**

- Plate 1: see §7.
- Plate 2: "View from above. At top, a long wall glazed with thin mullions, the tablecloth visible through it; at right, a large rectangular room; at bottom right, a stair descends to the table; at left, a sharp triangular wall plane."
- Plate 3: "View from above. Volumes turned against one another at sharp angles. At left, a tall wall with a grid of glazing; at right, a stair projects outward; at bottom, a lower terrace with a circle cut through its floor, the tablecloth showing through."
- Plate 4: "Low, eye-level view. An upper box with punched horizontal openings, one following a folded corner, is held out past the levels below it; beneath it, a recessed level glazed with mullions and transoms, then a lower floor plate. At right, a folded wall plane and a terrace with a circle cut through it. Furniture is visible behind the table."

### 05 · `#details` — "Details"

- **Purpose:** this is where the craft shows: cut edges, card floors, scuffs, small imperfections.
- **Lead:** "Six crops, each shown no larger than the photograph allows."
- **Layout:**
  - Six figures alternate between a start at col 2 and a start at col 7, each ≤ 6 columns and ≤ native width.
  - The caption sits beneath, with a 64px-wide thumbnail of the parent plate beside it. The thumbnail carries an SVG locator rectangle (double hairline) showing where the crop comes from.
  - Each detail title is h3 (Inter 500).
- **Captions:**
  - **D1 The circle.** "Detail, from Plate 3. A round hole cut cleanly through the dark card of the lower terrace; the cloth's pattern shows through it."
  - **D2 The window that follows the corner.** "Detail, from Plate 4. The end wall of the upper box folds, and a punched opening follows the fold."
  - **D3 The stair.** "Detail, from Plate 2. Treads scored into dark card, beside a tan wall; the last landing rests on the cloth."
  - **D4 The glazed wall.** "Detail, from Plate 2. Tall panes divided by thin mullions; through them, the tablecloth."
  - **D5 The lighter slab.** "Detail, from Plate 1. A paler, scuffed board surface between tan walls, with a dark floor beneath it."
  - **D6 The wedge.** "Detail, from Plate 1. At the back, two walls close to a point; the cloth shows in the gap at the tip."

### 06 · `#look-closer` — "Look closer"

- **Purpose:** the interactive viewer. It replaces the expected zoomable gallery with one instrument taken from the model's own circle.
- **Lead:** "Choose a photograph. Move the circle with a pointer, a finger or the arrow keys to see it at full resolution."
- **Layout:**
  - Contact sheet on a `--cloth` band, then the loupe dialog (§9.3).
  - Caption under the sheet: "Contact sheet. The four photographs as taken."
- **Images:** `-sm` webp on the sheet. The full files load only when the viewer opens.

### 07 · `#data` — "Data"

- **Purpose:** the project-data block found in every monograph, filled in honestly, on the cut Card floor plate (§9.4).
- **Text colours:** h2 and values in `--paper`; labels and colophon in `--edge`.
- **Content:** a `<dl>` in cols 1–7, with labels (`dt`) in Inter 11 uppercase and values (`dd`) in Bodoni `--fs-data`:

| Label | Value |
|---|---|
| Maker | Unknown |
| Place | Unknown |
| Date | Unknown |
| Site | Unknown |
| Program | Unknown |
| Scale | Unknown |
| Materials | Tan board; dark card (as seen) |
| Photographs | Four, on a white patterned tablecloth, shown as taken |

- **Colophon** (Inter caption, `--edge`, cols 1–7, beneath):
  - "Set in Bodoni Moda and Inter. The rotated grid in the diagram follows the diagonal of the photographs' 3:4 frame; it is not measured from the model."
  - "Who made the model, where, when and for what are not known. Nothing here guesses."
- **Image:** none. The circle mask reveals the Paper beneath, so the page ends on a plane cut like the model's terrace.

**Copy tone (all sections):**

- Caption voice: present tense, declarative, plain, short sentences.
- Describe first, interpret second, and always hedge the interpretation.
- American spelling.
- Rooms are never given uses ("a large rectangular room", never "the living room").
- Caption formula: "Plate n. [Viewpoint]. [What is visible.]"
- The only repetition used for effect is "Unknown" in Data.

---

## 11. Accessibility requirements (WCAG 2.2 AA)

**Structure and navigation:**

- Landmarks: `<header>` (running head), `<main>`, and a `<footer>` holding `#data`.
- A skip link, "Skip to plates", is the first focusable element.
- Heading order: one h1, then an h2 per section, then h3 for plates and details.
- Every image is in `<figure>` with `<figcaption>` and has alt text per §7 and §10. The diagram uses `role="img"` plus a hidden description. Decorative SVGs (blade line, rings) are `aria-hidden="true"`.

**Contrast:** text pairs as in §4. Photo overlays use the double hairline so they reach ≥ 3:1.

**Focus:**

- Always visible: `outline: 2px solid var(--ink); outline-offset: 3px` on Paper and Cloth, and `--edge` on Card.
- This is the one exception to the 1px rule, and it is never removed.
- It follows `border-radius` on circular controls.

**Targets:** annotation letter buttons, plate buttons and Close are ≥ 44×44px hit areas (visual letters can be smaller).

**Annotations:**

- Letters are `<button aria-pressed>` with `aria-describedby` pointing to the feature text. They toggle on tap or Enter, so touch and keyboard users get the same markers.
- The marker SVG is `aria-hidden`, because the key text carries the meaning.

**Loupe:**

- Fully keyboard-operable, with a live region and a visible instruction.
- The dialog uses native `showModal()` for focus containment, and focus returns to the trigger on close.
- Without JS, thumbnails link to the full images.

**Motion:** `prefers-reduced-motion` handled per §8. No autoplay and nothing that flashes.

**Reflow and zoom:** works at 320px width and at 200% text zoom with no horizontal scroll. Plates scale to 100% width. The fixed running head becomes static when the viewport height is under 500px.

**Language:** `<html lang="en">`. No text appears inside images.

**Test:**

- axe-core reports 0 violations.
- Lighthouse Accessibility is 100.
- A manual keyboard pass covers the skip link → contents → each annotation key → the viewer (open, move, switch plates, Esc).
- A VoiceOver/NVDA spot check covers the diagram description and the live region.

---

## 12. Performance requirements

**Stack:**

- Single `index.html`.
- `assets/css/site.css` ≤ 25 KB raw.
- `assets/js/site.js` ≤ 12 KB minified+gzipped: IntersectionObservers, knife cut, diagram steps, annotation keys, viewer/loupe, running head. No dependencies.
- A small inline `<head>` script sets `html.js` / `motion-ok`.

**LCP:**

- The frontispiece crop F as webp: 1500w ≤ 250 KB, 800w ≤ 90 KB, preloaded with `fetchpriority="high"`.
- Target LCP < 2.0s on desktop and < 2.5s on Lighthouse mobile (slow 4G).

**Fonts:**

- Two Latin-subset variable woff2 files, ≤ 220 KB total.
- Preload Bodoni Moda only, with `font-display: swap` and the metric-matched fallbacks from §5.
- CLS < 0.02.

**Images:**

- `width`/`height` on every `<img>`.
- Everything below the fold uses `loading="lazy"` and `decoding="async"`.
- Plates use `srcset` 800w/1500w; nothing larger than 1500w ever loads.
- The full-resolution files for the loupe load only when the viewer opens.
- The initial transfer before scrolling is ≤ 600 KB.

**Rendering:**

- Use `content-visibility: auto` with `contain-intrinsic-size` on `#details` and `#look-closer`.
- Animate only `clip-path`, `transform` (SVG groups and the blade line), `stroke-dashoffset` and the `--r` custom property. Never animate layout on photos.
- No scroll listeners. Everything is `IntersectionObserver`, plus pointer events inside the viewer only.

**Targets:**

- Lighthouse Performance ≥ 95 desktop and ≥ 90 mobile.
- TBT < 100ms.
- Supported browsers: current Chrome, Edge, Firefox and Safari (including iOS).
- `@property` and CSS masks fall back to the final static state, with the circle open.

---

## 13. Do not

1. Do not name or imply a maker, architect, school, studio, client, award, place, site, date, program, scale or dimension. No years, units or 1:n ratios anywhere in visible copy.
2. Do not give rooms uses (house, home, living room, kitchen, bedroom, gallery…). Use "room", "volume", "level", "terrace", "stair", "slab", "wall plane".
3. Do not state an angle for the model, such as "38°" or "about 40 degrees". θ is a design constant derived from the photo frame and appears in no visible copy as a number.
4. Do not write "the only curve" (view-01 has a curved card edge), "every wall stops at one height", or "through every window". Do not assert that two photographed elements are the same element unless the sentence is hedged.
5. Do not imply camera positions, compass orientation, sun direction or a walking sequence around the model.
6. Do not retouch, grade, sharpen, upscale, relight, tint, blend, mask, fade or put text over a photograph. No Ken Burns, parallax, push-in, scale or translate on photos. No simulated light.
7. Do not crop Plates 1–4. Only the frontispiece and the labelled details are crops. Do not crop in CSS (`object-fit: cover`).
8. Do not use `box-shadow`, `text-shadow`, `filter`, `backdrop-filter`, blur, gradients (except the single Data mask), or rounded corners (except true circles).
9. Do not use tan (`--board`, `--board-deep`, `--edge`) as a fill on Paper. Do not set body text or captions in `--board`. Do not put `--edge` text on Paper.
10. Do not rotate text, put text on grid B, or use any rotation outside 0 / ±36.87 / ±53.13 degrees. Do not add decorative rotated fields behind content.
11. Do not use Bodoni Moda below 38px, in all caps, in bold or italic, or for body text. Do not add a third typeface, an icon font or emoji.
12. Do not scroll-jack, snap, pin beyond the sticky diagram, autoplay, or add a custom cursor, crosshair or coordinate readout.
13. Do not use praise words ("stunning", "bold", "iconic", "masterful", "visionary", "breathtaking").
14. Do not hide content when JS or `IntersectionObserver` is missing. Initial clipped states live only under `html.js.motion-ok`.
15. Do not load the 1500×2000 masters for the loupe before the viewer opens, or any image larger than its rendered need.
16. Do not use a framework, a smooth-scroll library, an animation library or a CDN font. Self-host everything.
17. Do not describe the household background in captions. Alt text may note "furniture is visible behind the table", and nothing more.
18. Do not add an "about the architect" section, a map, a share card that invents context, or analytics that need a consent banner.

---

## 14. Proposal scoring and synthesis notes

The photos were reviewed directly. Crops were cut and inspected. Colours were sampled as medians: cloth `#CCCFCF`–`#D5D4D0`; floor card `#544C40`–`#61574C` (lit) and `#362B1E` (shade); board faces `#8C7254`–`#9A8262` (lit), `#635139`–`#52381F` (shade); lighter slab `#D1B898`; openings `#020100`.

| Proposal | Fidelity to formal language | Visual impact | Coherence | Buildability (static) | Restraint (photos as hero) | Total /50 |
|---|---|---|---|---|---|---|
| **Monograph in Board and Card** (winner) | 8 | 7 | 9 | 8 | 9 | **41** |
| N.T.S. — Not To Scale | 8 | 8 | 7 | 4 | 5 | 32 |
| Raking Light | 6 | 8 | 7 | 4 | 3 | 28 |

**Monograph in Board and Card (winner):**

- **Strengths:** a posture-based colour logic that is true to the model; an honest, derived angle; photos treated as evidence; rules that can be tested; a buildable scope.
- **Weaknesses fixed here:**
  - Its 3:4 frontispiece crop included the tissue box. It is now a 4:3 crop that shows the whole elevation.
  - The rotated field behind Contents broke its own "no text on grid B" rule, so it is removed.
  - Captions were placed far from their plates (cols 10–12). They now sit one gutter from the free edge.
  - The vague collision diagram is now an exact 3-4-5 construction whose leftover spaces really are triangles.
  - `--note` failed AA on Cloth and is darkened.
  - Edge-only markers were invisible on cloth and board. They are now a double hairline.
  - The `animation-timeline` dependency is replaced by IntersectionObserver one-shots.

**N.T.S.:**

- **Strength:** the sharpest reading of the model. An open-topped model seen from above reads almost as a plan.
- **Weaknesses:**
  - It measures a ≈38° angle from a perspective photo and generates pixel dimension strings, which edges into the invented precision the fact rule forbids.
  - Hand-tracing about 60 features with pixel registration is heavy.
  - The crosshair cursor, redline, title block and page-wide grid B pattern compete with the photos.
- **Grafted:**
  - the "reads almost as a plan" observation (essay ¶1, hedged);
  - overlays authored in native source pixels in an SVG `viewBox` matching the file, with a registration debug view;
  - the "through the glazing, the tablecloth" motif;
  - a colophon that explains the site's own conventions.

**Raking Light:**

- **Strength:** "stand or lie" (shared with the winner) and an atmospheric ambition.
- **Weaknesses:**
  - The photos show soft, diffuse indoor light, not raking sun, so a simulated sun, computed shadows, soft-light overlays and push-in scaling misrepresent the evidence.
  - "Exactly one curve" is contradicted by view-01.
  - The 400vh pinned walk implies camera positions we cannot know.
  - It has the heaviest build: trigonometric CSS, SVG shadow casting and blur filters.
- **Grafted:**
  - the colophon line "Nothing here guesses";
  - contact-sheet thumbnails linking to the untouched full photographs as the no-JS "plain view";
  - the program-word lint list;
  - the warning to keep tan out of large fills so the palette doesn't turn muddy.
