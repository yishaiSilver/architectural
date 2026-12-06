# DESIGN.md — Board and Card

**Site title:** Board and Card — A study model, rebuilt in three dimensions
**Running head:** Board and Card
**`<title>`:** Board and Card — A study model, rebuilt in three dimensions
**Meta description:** An architectural study model in tan board and dark card, rebuilt in three dimensions from four photographs. Turn it, lift its levels apart, cut through it and move the lamp.

This is the authoritative spec. It replaces the photo-led "Board and Card" spec in full. **The photographs of the model do not appear anywhere on the site.** They are private reference for the reconstruction only. The current `index.html`, `assets/css/site.css` and `assets/js/site.js` were built to the old spec and are to be rebuilt to this one.

Build target: one static page for GitHub Pages (served from a sub-path). Hand-written HTML, CSS and vanilla ES modules, with an import map and **relative URLs only**. three.js r170 is vendored. No framework, no bundler, no CDN, no animation or smooth-scroll library.

---

## 1. Concept

**The page is the table.** The site shows one object: a 3D reconstruction of a physical study model, standing on the page the way the model stood on its tablecloth, with no base. The canvas is transparent. The page's paper is the ground, and the model casts a real, soft shadow onto it. Through the circle cut in the terrace, and through the open walls, you see the page itself, as the cloth showed through the real model.

The model uses two materials for two jobs, and the reconstruction keeps them exactly:

- **Tan board** stands up as walls. Its cut edges show as a paler line, so every wall top, end and opening reveal is drawn in the paler edge colour.
- **Dark warm-gray card** lies flat as floors.

The site's own lines follow the same rule: vertical rules are tan, horizontal rules are card.

Formally, the model is two orthogonal grids turned against each other until they collide. Where they meet they leave triangular spaces. Parts are held out from one side. There are walls cut with slots and with bands of mullioned openings, a stair, roughly three levels, and a circle cut through a slab. The site does not describe these. It lets you **handle** them:

- **Stations.** Seven named views. Four are set close to where the four photographs were taken from, and two flatten into a plan and an elevation.
- **Levels apart.** The model lifts apart at its floors.
- **The cut.** A blade sweeps through as a plan or section cut, and the cut faces show the board's pale core.
- **The lamp.** One light moves around the object, and its shadows move with it.
- **Line drawing.** The model turns into a white line axonometric.

Restraint is the method. There is one object, one lamp and one paper. Captions say only what is in the model. Every view says plainly that this is a reconstruction with approximate proportions.

---

## 2. What we know (fact sheet for every writer and builder)

**Known (visible in the photographs):**

- A physical study model with no roof and no base. It stands directly on a white patterned tablecloth.
- Tan board walls with visible paler cut edges. Dark warm-gray card floors. One paler, scuffed board slab (the deck) on top of the bar.
- Two orthogonal systems turned against each other, leaving triangular residual spaces.
- An upper box held out past the level beneath it, with only the table under its end. A high horizontal slot, and a lower opening that appears to follow a fold in the wall.
- A recessed level behind tall openings divided by mullions and a transom. A long wall with a band of mullioned openings.
- A large rectangular room turned against the bar and held above the table at one corner.
- A long wall on the turned grid that ends in a sharp point. Two tall wall planes fold away from the end of the bar.
- A stair of dark card with scored tread lines between tan side walls, with a landing and a small walled triangle beside it.
- A low terrace with a circle cut through its floor. The cloth shows through it.
- Roughly three levels.

**Known about the reconstruction (and only about it):**

- It was solved from four photographs. Points seen in two or more photographs fixed the camera positions and the main walls. Everything else was placed by eye on the two grids.
- The second grid is set at **45°** to the first. This is a modelling choice the photographs suggest but cannot fix.
- Heights are uncertain by roughly ±10%.
- Each element carries a confidence of `high`, `medium` or `low` (§7.1).
- Internal units are arbitrary reconstruction units, called **u**. They are not millimetres. Never show them.

**Unknown (never invent):** maker, school, studio, client, award, place, site, date, program, real scale, real dimensions, orientation (no compass), sun, time of day, the true angle between the grids, and anything hidden from all four photographs.

**Fact traps:**

- **The circle is not the model's only curve.** One floor card has an irregular curved edge. Never write "the only curve".
- **The walls do not all stop at one height.** Never write "every wall stops at one height".
- **No glazing material is visible.** The "glazed" openings are open frames with mullions. Do not write "glass". Write "openings divided by mullions".
- **Where the stair lands is ambiguous.** Describe it as running "between a landing and a floor at its other end". Do not say which end is higher (not "lower floor", not "up to").
- **The level separation is the reconstruction's interpretation.** The datums are a modelling device, so always write "roughly three levels".

---

## 3. Design principles

Each principle has a rule and a test.

### P1. Only the model is shown

**Rule.**

- No photograph of the model, and no pixel derived from one, appears on the site. This covers `<img>`, CSS backgrounds, 3D textures, `og:image`, favicon, fallbacks and published repo files.
- The only raster files are:
  - `assets/img/render/*`: renders of the 3D model, produced by the site itself (§11);
  - `assets/img/grain.png`;
  - `assets/img/render/og.png`.
- All scene textures are procedural (`DataTexture`) or render targets.

**Test.**

1. `git ls-files | grep -iE '\.(jpe?g|heic)$'` returns nothing.
2. A Playwright full-scroll run logs every image request. Each one matches `assets/img/(render/|grain\.png)`.
3. `grep -rE "view-0[1-4]" index.html assets/` returns nothing.
4. In `?debug=1`, `__viewer.textures()` lists only `DataTexture` and render-target textures.

### P2. Say what is there; say what is estimated

**Rule.**

- Visible copy contains no years, units, scale ratios, room uses, compass words, sun or time words, or praise words.
- Interpretation is hedged ("appears", "reads as", "roughly").
- Elements with `confidence: "low"` are never described without a hedge.
- The stage caption **"Reconstruction · proportions approximate"** is visible whenever ≥ 50% of the stage is in the viewport.
- The Method section (§12, 04) states the source and the uncertainty.

**Test.** Run these over `document.body.innerText`, excluding the colophon typeface line. Each must return 0 matches.

- `/\b(1[5-9]\d\d|20\d\d)\b/`
- `/\d+(\.\d+)?\s?(mm|cm|m|ft|in|u|deg|px)\b|\d+\s?°/`
- `/\b1\s?:\s?\d+/`
- `/\b(north|south|east|west|northern|southern|eastern|western|sun|sunlight|morning|noon|afternoon|evening|glass)\b/i`
- `/\b(house|home|villa|residence|kitchen|bedroom|bathroom|living|dining|office|gallery|museum|client|studio|award|architect|stunning|bold|iconic|masterful|visionary|breathtaking)\b/i`

Then:

- Playwright asserts the caption's rect is inside the viewport at every story step and in the instrument section.
- A reviewer ticks every descriptive sentence against an element id in `model.json`.

### P3. Board stands, card lies

**Rule.**

- **In 3D:**
  - Walls and mullions use `board.face`, with `board.edge` on every cut side.
  - Floors and the stair flight use `card.face` / `card.edge`.
  - The deck uses `board.pale` (it is board laid flat, as seen).
  - No other model materials exist.
- **On the page:**
  - Every vertical line (border-left/right, column rules, slider tick marks, segmented-control dividers) is `--board`.
  - Every horizontal line (border-top/bottom, link underlines, slider tracks, the running-head rule, level-label leaders) is `--card`.
  - On the card ground (`#data`), lines are `--edge`.
  - Tan tokens are never a fill.
  - Pressed controls fill with `--card`: they lie flat.

**Test.**

- `__viewer.meshes()` returns `{kind, materialNames}`. Assert: walls/mullions ⊂ {`board.face`, `board.edge`}, slabs and stair ⊂ {`card.face`, `card.edge`}, deck ⊂ {`board.pale`, `board.edge`}.
- A CSS walker asserts every non-zero left/right border is `rgb(140, 114, 81)` and every top/bottom border is `rgb(62, 54, 44)` (outside `#data`).
- No `background-color` equals a tan token.

### P4. The page is the table

**Rule.**

- The renderer clears to alpha 0. The stage has no background, border, frame, vignette or gradient.
- Below the model there is only:
  - a `ShadowMaterial` ground (it receives shadows and is otherwise invisible);
  - the contact-shadow plane.
- The lowest geometry sits on `y = 0`.
- The camera never goes below the table.
- The object needs room: at every station except the circle close-up, non-paper pixels fill ≤ 50% of the free region (§6.3).

**Test.**

- `renderer.getClearAlpha() === 0` and `controls.maxPolarAngle <= 89.5°`.
- A screenshot's pixels at the four stage corners match a paper pixel outside the stage (ΔE2000 < 1).
- At each station, pixels with ΔE2000 > 3 from `--paper` are ≤ 50% of the free-region area.

### P5. One lamp, real shadow, no effects

**Rule.**

- Light is a procedural studio environment (`RoomEnvironment`) plus one shadow-casting key ("the lamp") plus one shadowless rim.
- Tone mapping is `NeutralToneMapping`.
- No post-processing: no `EffectComposer`, no bloom, DOF, SSAO, SSR, vignette, fog, lens flare, outline glow, emissive, or film grain on the render.
- CSS has no `box-shadow`, `text-shadow`, `filter` or `backdrop-filter`.

**Test.**

- `grep -r "postprocessing/" assets/js` returns nothing.
- `scene.fog === null`, exactly two `DirectionalLight`s and no other lights, and `renderer.toneMapping === THREE.NeutralToneMapping`.
- `grep -E "box-shadow|text-shadow|filter:|backdrop-filter" site.css` returns nothing.

### P6. Two grids, one angle — from the data

**Rule.**

- θ (grid B) is read from `model.json → meta.gridB.angleDeg` (45). It is never hard-coded in CSS.
- Grid B appears only as **regulating lines** in the plan step (§9.6, step 5).
- Nothing on the page is rotated: no rotated text, UI or decoration.
- The angle is named once in visible copy, in words and hedged, in story step 5.

**Test.**

- `grep -E "rotate" assets/css/site.css index.html` returns nothing.
- `innerText.match(/forty-five/g).length === 1`, and that match is inside `[data-step="plan"]`.

### P7. Everything settles

**Rule.**

- Only these things move: the camera, the level offsets, the cut plane, the lamp, and UI hairlines.
- Every motion eases to rest.
- Idle auto-rotate makes at most one revolution per visit.
- The render loop stops ≤ 300 ms after the last change.
- Nothing renders while the stage is off-screen or the tab is hidden.

**Test.** With `?debug=1`:

- After settling, `__viewer.frames` is unchanged for 3 s.
- After scrolling to `#method`, firing `resize` does not increase `frames`.
- With `document.hidden`, `frames` does not increase.

### P8. Every gesture has a control

**Rule.**

- Every pointer or touch action has a real `<button>` or `<input type="range">` equivalent and a keyboard path.
- All state (station, levels, cut, lamp, drawing) is reflected in `aria-pressed` / `aria-valuetext` and announced in the live region.
- There are no global single-key shortcuts. Keys act only while the viewer has focus.

**Test.**

- axe-core reports 0 violations.
- A keyboard-only Playwright script reaches every control, changes every state, and checks each live-region announcement.

---

## 4. Colour and material

### 4.1 Page tokens (CSS custom properties)

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#F1F1EE` | Page ground, which is also the 3D ground (the canvas is transparent over it). The cloth's cool white, lifted. |
| `--paper-deep` | `#E3E2DC` | Slider-thumb hover well, `<summary>` hover, the "handling" outline fill. Never a large area. |
| `--ink` | `#1C1610` | All display and body text. Focus rings. Line-drawing edges and section poché. |
| `--note` | `#655C52` | Captions, labels, readouts, running head. Grid-A regulating lines in 3D. |
| `--board` | `#8C7251` | Vertical rules, slider ticks, segment dividers. Grid-B regulating lines in 3D. Text only at ≥ 24px. |
| `--board-deep` | `#6E5638` | Tan text below 24px (step numerals in lists, key hints, link hover). The cut-plane outline in 3D. |
| `--edge` | `#E4CBA5` | All lines and labels on Card (`#data`). Never text on Paper. |
| `--card` | `#3E362C` | Horizontal rules, slider tracks, pressed-control fill, level-label leaders, the `#data` floor plate. |

**Paper grain:**

- `assets/img/grain.png` is a 128×128 tile with luminance and alpha only, ≤ 8 KB, generated once by `tools/grain.py` (seed 7).
- It holds dark and light specks at low alpha. Over `--paper` it gives σ ≈ 1.5–2.5 levels (8-bit) with mean = `--paper` ± 1.
- `html { background: var(--paper) url(../img/grain.png) repeat fixed; }`. It is fixed, so the model and its shadow sit on paper that does not slide while the stage is pinned.
- The same tile is used on `#data`.

**Text contrast (WCAG 2.2, computed):**

| Foreground on background | Ratio | Allowed use |
|---|---|---|
| `--ink` on `--paper` | 15.84:1 | All text |
| `--ink` on `--paper-deep` | 13.81:1 | All text |
| `--note` on `--paper` | 5.79:1 | Any size (captions ≥ 12px) |
| `--note` on `--paper-deep` | 5.05:1 | Any size |
| `--board-deep` on `--paper` | 6.08:1 | Any size |
| `--board-deep` on `--paper-deep` | 5.30:1 | Any size |
| `--board` on `--paper` | 4.00:1 | **≥ 24px only** |
| `--paper` on `--card` | 10.49:1 | Pressed-button labels, Data values |
| `--edge` on `--card` | 7.57:1 | Data labels, colophon |
| `--edge` on `--paper` | 1.39:1 | **Never text**, decorative only |

**Non-text contrast (1.4.11):**

- `--card` track or rule on Paper: 10.49:1.
- `--ink` thumb ring on Paper: 15.84:1.
- `--board` ticks on Paper: 4.0:1.
- Focus ring `--ink` 2px: 15.84:1.
- Rendered model against paper: lit board ≈ 3.3:1, card ≈ 7:1.

**Lint:**

- Fail on any `--board` text under 24px.
- Fail on any `--edge` text outside `#data`.

### 4.2 3D materials (`assets/js/viewer/materials.js`)

Hex values are sRGB (three.js `ColorManagement` converts them to linear). All are `MeshStandardMaterial` with `metalness: 0`, `clipShadows: true`, and `clippingPlanes: [cutPlane]` (§9.3) unless stated otherwise.

| Name | Base colour | Roughness | Grain (`bumpMap`) | Used for |
|---|---|---|---|---|
| `board.face` | `#AF987B` | 0.84 | bumpScale 0.12 | Faces of walls and mullions (the extrude caps) |
| `board.edge` | `#DCC5A0` | 0.90 | bumpScale 0.08 | Every cut side: wall tops, ends and opening reveals (the extrude sides). This is the "paler cut edge". |
| `board.pale` | `#C4AC8A` | 0.88 | bumpScale 0.1, plus a scuff `map` (luminance 0.93–1.0, low frequency) | Deck top and bottom |
| `card.face` | `#5B5348` | 0.93 | bumpScale 0.25 | Floor slab faces, stair flight |
| `card.edge` | `#6E655A` | 0.95 | none | Slab sides, the circle's cut edge |
| `card.score` | `#3A332B` | — | — | `LineBasicMaterial`, opacity 0.55: the stair's scored tread lines |
| `cap.board` / `cap.card` | `#DCC5A0` / `#6E655A` | 0.90 | — | Section caps (§9.3). Not clipped. |
| `ground` | `#2B231A` | — | — | `ShadowMaterial`, opacity 0.30, `depthWrite: false` |
| `draw.face` | `#FFFFFF` | — | — | `MeshBasicMaterial`, `toneMapped: false`, `polygonOffset` (1, 1): line-drawing faces |
| `draw.line` | `#1C1610` | — | — | `LineMaterial`, linewidth 1.25 CSS px × pixel ratio: line-drawing edges |
| `draw.poche` | `#1C1610` | — | — | `MeshBasicMaterial`: section caps in line drawing |
| `reg.a` / `reg.b` | `#8A857D` / `#8C7251` | — | — | `LineMaterial`, 1 / 1.5 CSS px, opacity .6 / .9: regulating lines. Drawn on the table plane (y ≈ 0) with depth test, so they show only outside the model and through its voids; each fades to paper over its last 8%. Walls within 6u of each other share one line. |

**Grain texture:**

- One procedural `DataTexture`, 256×256, `RedFormat`, `RepeatWrapping`, `NoColorSpace`, anisotropy 1 (anisotropic filtering drew the tooth as oriented streaks).
- Values are 2-octave value noise (periods 64 and 16 px) plus 30% white noise.
- UVs come from the extrude generator in u; `texture.repeat.set(1/192, 1/192)` gives about one texel per screen pixel at the Overview — a tooth, not a pattern.
- No other textures exist (P1).

**Measured (polish pass, 1440×900, Overview, default lamp):** lit face 171,144,111; shaded face 115,94,68; card 88,82,72; deck 207,179,139; cast shadow 182,178,171; wall tops L* ≈ 84. The board face turned three-quarters to the lamp reads 141,116,85.

**Acceptance swatches.** Sample sRGB medians from a 1440×900 screenshot at the Overview station with the default lamp. These come from the photographs' measured values, lifted slightly for studio light. Tune base colours and intensities until all of these pass:

| Region | Target | Tolerance |
|---|---|---|
| Board face turned to the lamp | `#A08665` | ±10 per channel |
| Board face in shade | `#6F5A42` | ±12 |
| Wall tops (`board.edge`, facing up) | L* ≥ 78 (≈ `#D9C4A0` or lighter) | — |
| Card floor, lit | `#5E564A` | ±10 |
| Deck top | `#CDB592` | ±10 |
| Cast shadow core on paper | `#BDB7AE` | ±10 |
| Paper outside any shadow | `--paper` | ±2 (it is the page) |

Grain must be visible only under grazing light. On a lit board face, grain σ is 0.8–2.0 levels.

---

## 5. Type system

Two self-hosted families, already in `assets/fonts/`, are kept:

- **Bodoni Moda** (`bodoni-moda-latin-opsz-normal.woff2`, 46 KB).
- **Inter** (`inter-latin-opsz-normal.woff2`, 73 KB).

**Why keep them.** Bodoni's thick stem beside its hairline is the board face beside its cut edge. Inter's tabular figures keep key hints and readouts steady, and it is plain enough to sit beside a 3D object without competing.

| Role | Family | Settings |
|---|---|---|
| Display | Bodoni Moda | wght **400 only**, `font-optical-sizing: auto`, sentence case. Never caps, italic or bold, never below 38px. |
| Text and UI | Inter | 400 for body and captions, 500 for labels, h3, buttons and legends. `font-optical-sizing: auto`. `font-variant-numeric: tabular-nums lining-nums` only where numerals align (key hints, readouts, running head, step numerals, Data values, the "seen in" counts) — never on `body`: Inter's `tnum` also swaps the hyphen for a spaced tabular one. Step numerals use `font-optical-sizing: none; font-variation-settings: "opsz" 28` for sturdier hairlines. |
| Mono | None, on purpose | |

**Loading:**

- `@font-face` uses `font-display: swap`.
- Preload Bodoni only.
- Metric-matched fallbacks: `"Inter Fallback"` uses `local("Arial")` with `size-adjust` ≈ 107%. `"Bodoni Fallback"` uses `local("Didot"), local("Bodoni 72"), local("Times New Roman")`.

**Scale.** Perfect fourth on a 16px root, fluid from 360px to 1600px. Line-heights snap to a 4px baseline.

| Token | Size `clamp()` | px @360 → @1600 | LH | Tracking | Family / weight | Used for |
|---|---|---|---|---|---|---|
| `--fs-display` | `clamp(3.5rem, 2.3387rem + 5.1613vw, 7.5rem)` | 56 → 120 | 0.92 | −0.015em | Bodoni 400 | h1 only |
| `--fs-numeral` | `clamp(3.125rem, 2.3992rem + 3.2258vw, 5.625rem)` | 50 → 90 | 1.0 | −0.015em | Bodoni 400 | Story step numerals 1–7 |
| `--fs-h2` | `clamp(2.375rem, 1.8488rem + 2.3387vw, 4.1875rem)` | 38 → 67 | 1.04 | −0.015em | Bodoni 400 | Section titles |
| `--fs-data` | `2.375rem` | 38 | 1.05 | −0.01em | Bodoni 400 | Data values ("Unknown") |
| `--fs-h3` | `clamp(1.375rem, 1.2661rem + 0.4839vw, 1.75rem)` | 22 → 28 | 1.15 | −0.01em | Inter 500 | Step titles (station names) |
| `--fs-lead` | `clamp(1.125rem, 1.0706rem + 0.2419vw, 1.3125rem)` | 18 → 21 | 1.35 | 0 | Inter 400 | Subtitle, section leads |
| `--fs-body` | `clamp(1rem, 0.9637rem + 0.1613vw, 1.125rem)` | 16 → 18 | 1.55 | 0 | Inter 400 | Step text, method |
| `--fs-ui` | `0.875rem` | 14 | 20px | 0 | Inter 500 | Buttons, slider labels |
| `--fs-caption` | `clamp(0.75rem, 0.7319rem + 0.0806vw, 0.8125rem)` | 12 → 13 | 1.4 | 0 | Inter 400, `--note` | Stage caption, readouts, colophon |
| `--fs-label` | `0.6875rem` | 11 | 16px | +0.08em, uppercase | Inter 500, `--note` | Running head, group legends, station label, level labels, Data `dt` |

- Bodoni is used only for the h1, h2s, step numerals and Data values.
- Headings use `text-wrap: balance`.
- Running text is at most 62ch.

---

## 6. Layout and grid

### 6.1 Grid A (orthogonal, 12 columns)

```css
:root {
  --head: 40px;
  --margin: clamp(20px, 5.5vw, 112px);
  --gutter: clamp(16px, 1.75vw, 32px);
  --sp-1: 8px; --sp-2: 16px; --sp-3: 24px; --sp-4: 32px; --sp-5: 48px; --sp-6: 64px; --sp-7: 96px; --sp-8: 128px;
  --gap-section: max(24svh, 160px);
  --ease-camera: cubic-bezier(0.65, 0, 0.35, 1);  /* = easeInOutCubic in JS */
  --ease-blade:  cubic-bezier(0.2, 0, 0, 1);      /* UI, cut-plane descent */
  --dur-ui: 160ms;
}
.grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--gutter);
        width: min(1600px, 100% - 2 * var(--margin)); margin-inline: auto; }
```

At 1440×900 this gives a margin of ≈ 79px, a gutter of ≈ 25px and a column of ≈ 84px.

**Held from one side.** Text is always held from the left edge of the grid. The model takes the rest. Nothing is centred except the stage caption's own text.

### 6.2 The stage

- A single `<canvas>` lives in `.stage`, which is `position: sticky; top: var(--head)` inside `#run`: it sits below the running head, never under it.
- `#run` wraps the hero, the story and the instrument section.
- One renderer serves the whole page.

| Viewport | Stage | Text |
|---|---|---|
| ≥ 900px | `height: calc(100svh - var(--head)); width: 100%`. The flow content (`.run__flow`) overlays it with `margin-top: calc(-100svh + var(--head))`. The free region therefore starts at y = 0 of the stage. In the instrument the canvas is clipped at the column line (`clip-path: inset(0 0 0 var(--fx))`), so model and shadow never run under the panel. | Text panels sit in the left columns of each step block. Step wrappers have `pointer-events: none`; text panels and controls have `pointer-events: auto`. |
| < 900px | `top: var(--head); height: 56svh`. Not overlaid. | Content scrolls in normal flow beneath the stage, in the remaining 44svh. Each step's text is ≤ 40svh tall. |

### 6.3 The free region

The free region is the part of the stage the model is framed into. The camera keeps the model centred in it using `camera.setViewOffset(W, H, -dx, -dy, W, H)`, where (dx, dy) = free-region centre − canvas centre. Fits (§7.4) use the free region's size.

| Context | ≥ 1200px | 900–1199px | < 900px |
|---|---|---|---|
| Hero | cols 6–12 to the right viewport edge, head to bottom | cols 7–12 | whole stage |
| Story steps | cols 5–12 to the right edge | cols 6–12 | whole stage |
| Instrument | cols 4–12 to the right edge | cols 5–12 | whole stage |

When the context changes, (dx, dy) tweens with the camera (same duration and easing).

**Stage chrome** (inside `.stage`, positioned in the free region):

- **Bottom right, 24px inset:** the caption "Reconstruction · proportions approximate" (`--fs-caption`, `--note`). It is always present (P2).
- **Top left of the free region, 24px inset:** the station label, e.g. "View · Over the deck", or "View · Free" after the user orbits (`--fs-label`). It is shown in the instrument section only and is `aria-hidden` (the live region carries it).
- **Bottom right, above the caption:** the tools row, instrument section only: "Zoom out", "Zoom in", and "Turn the model" (coarse pointers only).

### 6.4 Breakpoints

- **≥ 1200px:** the full system.
- **900–1199px:** text panels widen by one column (free regions as in the table above).
- **< 900px:**
  - 4-column grid with 20px margins and 16px gutters.
  - Stage 56svh.
  - Story steps have `min-height: 80svh`.
  - The instrument panel follows the stage in flow.
  - Hero text comes *after* the stage, like a book plate under its image.

### 6.5 Running head

- Fixed, 40px, on `--paper` with grain, with a 1px `--card` bottom rule.
- **Left:** "Board and Card" in `--fs-label`.
- **Right:** the section label and folio, e.g. "Around the model · 02 / 05". In the story it adds the step name: "Around the model · Over the stair · 02 / 05".
- A 1px `--board` vertical rule sits at the start of col 7.
- Becomes static when the viewport height is < 500px.
- Anchors get `scroll-margin-top: var(--head)`.

---

## 7. The 3D scene

### 7.1 Data contract — `assets/model/model.json`

The reconstruction is delivered as data. The schema follows the reconstruction's working file, with the changes below.

```jsonc
{
  "meta": {
    "units": "u",                               // arbitrary; never shown; never "mm"
    "up": "z", "plan": "x along the bar's long face, y away from it",
    "gridA": { "angleDeg": 0 },
    "gridB": { "angleDeg": 45, "origin": [-2, 66] },
    "datums": [90, 186],                        // level boundaries in u (§9.2)
    "source": "Reconstruction from four photographs. Proportions approximate."
  },
  "walls":  [{ "id": "W-spine", "name": "Long wall on the turned grid", "from": [x,y], "to": [x,y],
               "z0": 0, "thickness": 2, "height": 171 | "profile": [[s,z],...],
               "openings": [{ "offset": s, "width": w, "sill": z, "height": h, "kind": "void"|"mullioned",
                              "mullionsV": n, "mullionsH": n }],
               "material": "board", "confidence": "high"|"medium"|"low", "seen": 3 }],
  "slabs":  [{ "id", "name", "outline": [[x,y],...], "z": top, "thickness": 2|3,
               "material": "card"|"boardPale", "holes": [{ "type": "circle", "center": [x,y], "r": 21 }],
               "confidence", "seen" }],
  "stairs": [{ "id", "name", "start": [x,y], "angleDeg": -45, "width": 36, "count": 13,
               "zTop": 95, "run": 88, "confidence", "seen" }]
}
```

- `name` is plain language with no uses and no compass words. It feeds the Method section's certainty lists and the debug tools.
- Descriptions and notes from the working file must not travel into `model.json` if they mention millimetres.
- `"kind": "glazed"` is renamed `"mullioned"`.
- The file is ≤ 25 KB raw. Fetch it as `new URL('../../model/model.json', import.meta.url)` and preload it with `<link rel="preload" as="fetch" crossorigin href="assets/model/model.json">`.

### 7.2 Coordinates and scale

- One scene unit = 100 u.
- A data point (x, y, z) in u maps to three.js as ((x − cx)·0.01, z·0.01, −(y − cy)·0.01). (cx, cy) is the centre of the plan bounding box, computed at load (≈ (136, 185)).
- The bar's long face therefore faces +z, toward the default camera. The table is `y = 0`.
- Assembled bounding box ≈ 5.14 × 2.02 × 3.69 (x × y × z), bounding radius R ≈ 3.32.
- All station and fit numbers below use OrbitControls' spherical convention:
  - θ (azimuth) = `atan2(x, z)` from +z toward +x;
  - φ (polar) from +y.

### 7.3 Geometry build (`assets/js/viewer/model.js`)

- **Walls:**
  - Each wall is a `THREE.Shape` in its own (s, z) plane: the outline from `height` or `profile`, with one hole per opening.
  - It is extruded by `thickness` with `ExtrudeGeometry({ depth, bevelEnabled: false })`, centred on the wall line, then placed.
  - Material array: `[board.face, board.edge]`. Extrude group 0 is the caps (the board's faces); group 1 is the sides (every cut edge, including reveals).
- **Joints:**
  - At each meeting of two walls, the wall listed first in the data runs through, extended by t/2 past the meeting line. The other stops at its face.
  - No two coplanar faces may overlap.
  - The through wall's end shows as a pale edge strip on the other face, as a butt joint does in board.
- **Mullions:**
  - In `mullioned` openings, add `mullionsV` vertical and `mullionsH` horizontal bars.
  - Each bar is 1.2u wide, full wall thickness, and extruded the same way, so its sides are `board.edge`.
  - The panes stay open. There is no glass (§2).
- **Slabs:**
  - Plan outline shape with holes (circles at 64 segments), extruded downward from `z` by `thickness`.
  - `[card.face, card.edge]`, or `[board.pale, board.edge]` for the deck.
- **Stair:**
  - One sloped card strip, `width` × run, 2u thick, from the landing edge at `zTop` down to the table.
  - `count` scored lines across its top surface as `card.score` line segments, 0.05u above it.
  - It is not modelled as steps; scoring is what the photographs show.
- **Merging and flags:**
  - Merge with `BufferGeometryUtils.mergeGeometries(…, true)` per level × material set (§9.2).
  - Each merged mesh sets `castShadow` and `receiveShadow` and carries `userData.kind` and `userData.level`.
  - Keep a parallel edge set: `EdgesGeometry(geom, 25)` per element, merged per level into a `LineSegmentsGeometry`, for line drawing (§9.5).
- **Budget:** ≤ 25k triangles, built in ≤ 60 ms on the main thread.

### 7.4 Camera

- `PerspectiveCamera`.
- **FOV rule:** the *smaller* of the horizontal and vertical FOV is 30°. If the free region's aspect a ≥ 1, `fov = 30`; otherwise `fov = 2·atan(tan(15°)/a)`. This is a normal lens, never wide-angle. Plan and Elevation use a near-orthographic 3° (§9.1).
- **Near/far:** `near = max(0.05, d − 1.5R′)`, `far = d + 1.5R′`, where d is the camera distance and R′ is the bounding radius of the current (possibly exploded) model. Recompute on every tween step and zoom.
- **Fit:**
  - Given a direction, target, FOV and padding `pad` (fraction of the free region kept clear on each side), place the camera at `target + dir·d` with d₀ = R′ / sin(minFov/2).
  - Project the 8 corners of the current bounding box into the free region's NDC.
  - Set d ← d · max(|ndc|) / (1 − 2·pad).
  - Iterate 4 times.

### 7.5 Lighting rig

**Environment:**

```js
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
pmrem.dispose();
```

- `scene.background` stays `null`.

**The lamp (key):**

- `DirectionalLight(#FFF1DE, 1.3)`, `castShadow: true` (with `environmentIntensity` 0.5; tuned to the §4.2 swatches).
- PCF shadow radius adapts to the view: taps stay under ~2.5 screen pixels apart, so close views (the circle) get no stepped ghosts.
- **It is camera-relative, "over your shoulder".** World azimuth θ_L = θ_camera + `lamp.offset`. Elevation is `lamp.height`.
- Position = target + 2R′·(cos e·sin θ_L, sin e, cos e·cos θ_L).
- Default `offset = −40°` (from the viewer's left) and `height = 50°`.
- So the model turns under a lamp that stays where you are. Shadows fall consistently, back and to the right, as on a photographer's table.

**Rim:**

- `DirectionalLight(#E9EEF4, 0.45)`, no shadow.
- Azimuth θ_L + 160°, elevation 28°. It separates wall tops from the paper.

**Light acceptance.** The swatches in §4.2 are the acceptance criteria. Tune intensities and `environmentIntensity` (allowed range 0.35–0.7) only within those targets.

### 7.6 Shadows, ground and tone mapping

**Renderer:**

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true,
  stencil: true /* r170 default is false; required for section caps */, powerPreference: 'default',
  preserveDrawingBuffer: false /* true only for ?render= */ });
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.localClippingEnabled = true;
renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap)); // dprCap starts at 2 (§14)
```

**Lamp shadow:**

- `mapSize` is 2048² (1024² on the low tier, §14). `radius: 3` (PCF taps scaled, which gives a soft penumbra). `bias: −0.0003`, `normalBias: 0.002`.
- **Shadow frustum:** on every lamp or geometry change, fit the orthographic shadow camera to the light-space AABB of the current bounding-box corners *and* their projections onto `y = 0` along the light direction. Add a 2% margin. This prevents cut-off long shadows.
- The lamp's elevation is clamped to ≥ 12°.
- Set `renderer.shadowMap.needsUpdate = true` only when:
  - the lamp moves (including camera azimuth changes > 0.05°);
  - the levels move;
  - the cut plane moves.

**Contact shadow** (`contact-shadow.js`, after three.js's `webgl_shadow_contact` example):

- An orthographic camera looks up from `y = 0` over the plan bounding box × 1.4, capturing 0.6 (60u) of height. It renders a depth-darkness pass into a 512² render target.
- Blur: horizontal then vertical, two iterations, amount 2.5/512 (`HorizontalBlurShader`, `VerticalBlurShader`).
- Applied as a plane at `y = 0.001` with opacity 0.55, `depthWrite: false`, `renderOrder: −1`.
- Re-render only when the levels or cut change: every 3rd frame during a tween, and once at rest.
- Elements held more than 60u above the table leave no contact shadow. The cantilevers show as gaps of light. This is intended.

**Ground:**

- `PlaneGeometry(40, 40)`, rotated flat at `y = 0`, using the `ground` `ShadowMaterial`.
- The page's paper shows everywhere else (P4).

**Tone mapping:** `NeutralToneMapping` keeps hue and saturation close to the base colours, so tan stays tan and card stays card. Do not use ACES (it shifts hue) or AgX (it desaturates the board).

### 7.7 Render loop (on demand)

```js
invalidate()  // called by controls 'change', tweens, sliders, resize, IO and visibility; starts rAF if not running
frame(t): dt → active = tweens.step(t) | controls.update(dt) | autoRotate.step(dt) | pointerDown
          updateLamp(); if (layoutDirty) contactShadow.update(); renderer.render(scene, camera); labels.update();
          if (active) requestAnimationFrame(frame) else if (++quiet < 2) requestAnimationFrame(frame) else running = false
```

- `controls.update(dt)` returns `true` while damping is still moving. Stop as soon as all sources report rest.
- An `IntersectionObserver` on `.stage` (threshold 0) and `visibilitychange` gate `invalidate()`. Off-screen or hidden means no frames.
- A `ResizeObserver` on `.stage` triggers `setSize`, refits the current station without a tween (if a station is active), updates `LineMaterial.resolution`, and renders one frame.
- Use `await renderer.compileAsync(scene, camera)` before the first frame.
- After the first rendered frame, `performance.mark('viewer:first-frame')` runs and the poster is swapped out (§11).

### 7.8 Idle auto-rotate

Auto-rotate starts after **8 s** with no input, only when all of these are true:

- the hero step is active;
- the stage is ≥ 50% visible;
- `prefers-reduced-motion: no-preference`;
- the document is visible;
- it has not already completed a revolution in this visit.

Behaviour:

- **Speed:** `controls.autoRotateSpeed = 0.667`, with `dt` in seconds. That is one revolution per 90 s.
- It ramps from 0 to full speed over 1.5 s (`easeInOutCubic`).
- It stops on any pointer, key, wheel or focus input, on a step change, or after 360°. It ramps down over 0.6 s, except on input, where it stops immediately.
- The lamp follows the camera, so the shadow keeps its direction while the model turns: one slow turn on the table, then rest.

---

## 8. Interaction model

### 8.1 OrbitControls (`addons/controls/OrbitControls.js`, r170)

```js
controls.enableDamping = true; controls.dampingFactor = 0.08;      // reduced motion: 0.25
controls.rotateSpeed = 0.6; controls.zoomSpeed = 0.8; controls.panSpeed = 0.6;
controls.screenSpacePanning = true;
controls.minPolarAngle = 0.0009;                     // straight down allowed (Plan)
controls.maxPolarAngle = THREE.MathUtils.degToRad(89.5);  // never under the table
controls.minDistance = 0.35 * fitDistance; controls.maxDistance = 2.0 * fitDistance;  // reset on each tween's arrival
// in the instrument minDistance is 0.6 * fitDistance, so a zoomed model stays in the free region.
// While a camera tween runs, the limits are lifted and OrbitControls.update() is skipped: the tween owns the
// camera (otherwise the radius clamp breaks the dolly-zoom into Plan and Elevation).
controls.cursor.copy(bboxCenter); controls.maxTargetRadius = 0.6 * R;   // pan limit (widened to reach an off-centre station target, e.g. the circle)
controls.mouseButtons = { LEFT: ROTATE, MIDDLE: DOLLY, RIGHT: PAN };    // Shift/Ctrl/⌘ + left = pan (built in)
controls.touches = { ONE: ROTATE, TWO: DOLLY_PAN };
controls.enableZoom = true;   // but see wheel rule
// controls.listenToKeyEvents() is NOT called: keys are custom (§8.3).
```

**Wheel rule (no scroll-jacking):**

- A plain mouse wheel always scrolls the page.
- A capture-phase `wheel` listener on `.stage` calls `stopPropagation()` (without `preventDefault`) unless `e.ctrlKey` is set.
- OrbitControls therefore only receives trackpad pinch (`ctrlKey` wheel) and Ctrl+wheel. Zoom is also available on the +/− buttons and keys.

**Near-orthographic exit:** if the user starts to rotate while `fov < 10°` (Plan or Elevation), tween the FOV back to 30° over 600 ms, keeping the framed height constant (a reverse dolly-zoom, §9.1).

**Cancellation:** any user input cancels a running camera tween at its current state. It never snaps back.

**Story context:**

- In the hero and the story, rotate is enabled for fine pointers; zoom is limited to pinch/Ctrl.
- In the instrument section, everything is enabled.

### 8.2 Touch (`(pointer: coarse)`)

- By default the canvas has `touch-action: pan-y` and `controls.enabled = false`. One-finger drags scroll the page, so the stage never traps scroll.
- In the instrument section, a **"Turn the model"** button (`aria-pressed`) enters handling mode:
  - canvas `touch-action: none` and `controls.enabled = true`;
  - a 1px `--card` outline inset 8px on the stage;
  - the button keeps its label; `aria-pressed="true"` carries the state.
- In handling mode: one finger rotates; two fingers pinch-zoom and pan.
- Handling mode exits on a second press, on Esc (wherever focus is), or when the stage leaves the viewport.
- The hero and the story never enter handling mode. On touch they are scroll-driven only.

### 8.3 Keyboard

The `.viewer` wrapper is focusable (`tabindex="0"`). Keys act only while it has focus (P8). Each key press animates over 180 ms with `--ease-blade`, or instantly under reduced motion.

| Key | Action |
|---|---|
| ← / → | Azimuth ∓/± 10° |
| ↑ / ↓ | Polar −/+ 6° (toward plan / toward the table) |
| Shift + arrows | Pan 5% of the framed height |
| `+` / `=` and `−` / `_` | Distance × 0.88 / × 1.14 (within limits) |
| `0`–`6` | Stations: Overview, Over the deck, Over the stair, Over the terrace, At the table, Plan, Elevation |
| `E` | Levels apart / together (tween) |
| `D` | Line drawing on/off |
| `R` or `Home` | Reset everything (§8.4) |
| `Esc` | Leave handling mode; otherwise blur the viewer |

- The visible help text (`#viewer-help`, referenced by `aria-describedby`) reads: "With the model focused: arrow keys turn it, Shift and arrow keys move it, plus and minus zoom, number keys 0 to 6 choose a view, R resets."
- Focus ring: `outline: 2px solid var(--ink); outline-offset: -6px`, inset so it stays visible on the full-bleed stage.

### 8.4 Reset

The "Reset everything" button (and `R` / `Home`) does all of the following:

- tweens to the Overview station;
- sets levels to 0 (tween);
- sets the cut to None;
- restores the lamp default (offset −40°, height 50°), tweened over 600 ms;
- turns line drawing off;
- turns "Mark the guesses" off.

It announces: "Reset. Overview, levels together, no cut, lamp from your left, model view."

### 8.5 Camera tweens (`tween.js`, no library)

- Tweens interpolate:
  - spherical θ by the shortest arc;
  - φ linearly;
  - framed height h = 2·d·tan(fov/2) linearly, with d derived from h;
  - FOV in log(tan(fov/2)) space;
  - the target linearly;
  - the view offset linearly.
- Duration = clamp(900 + 5 × Δ°, 900, 1800) ms, where Δ° is the angle between the start and end view directions. If the FOV changes by more than 2×, the minimum is 1300 ms.
- Easing is `easeInOutCubic`.
- Reduced motion: duration 0 (a cut, not a move).

### 8.6 Live region

- `<p id="viewer-status" class="vh" aria-live="polite">` announces state changes in words, never numbers of degrees or units. For example: "View: Plan." "Levels apart." "Plan cut through the middle level." "Lamp from your right, low." "Line drawing on."
- Slider announcements fire on `change` (release), not `input`, and are throttled to one per 500 ms.

---

## 9. Signature moments

### 9.1 Stations (named camera views)

| Key | Station | θ | φ | Target | FOV | pad | Note |
|---|---|---|---|---|---|---|---|
| 0 | **Overview** | 52° | 58° | bbox centre | 30° | 10% | Home. Hero. Shows the long face, the folded planes and the terrace. |
| 1 | **Over the deck** | −23° | 33° | bbox centre | 30° | 8% | Close to the first photograph's viewpoint |
| 2 | **Over the stair** | −158° | 33° | bbox centre | 30° | 8% | Close to the second photograph's viewpoint |
| 3 | **Over the terrace** | 115° | 34° | bbox centre | 30° | 8% | Close to the third photograph's viewpoint |
| 4 | **At the table** | 25° | 60° | bbox centre | 30° | 8% | Close to the fourth photograph's viewpoint (low) |
| 5 | **Plan** | 0° | 0.05° | bbox centre at y = 0.6 | 3° | 10% | Near-orthographic, straight down. The long face is at the bottom. |
| 6 | **Elevation** | 0° | 89.5° | bbox centre | 3° | 10% | Near-orthographic. Looks squarely at the long face, at table height. |
| — | *Circle* (story only) | 115° | 26° | centre of the terrace hole (from data) | 30° | — | d chosen so the hole's diameter spans 22% of the free region's smaller side |

- θ and φ for stations 1–4 come from the camera directions solved during the reconstruction (position − target of each solved camera), centred on the model and refitted for this page's lens. They are approximate, and the Method section says so.
- **Dolly-zoom into Plan and Elevation.** The tween holds the framed height constant while the FOV drops from 30° to 3° and the camera pulls back about 10×. Perspective visibly drains out until the model lies flat as a drawing. Leaving these stations reverses it. This is the most "architectural" motion on the site, so give it the full 1300–1800 ms.
- **Arrival:**
  - `minDistance` and `maxDistance` are reset from the new fit;
  - the station button gets `aria-pressed="true"`;
  - the station label updates;
  - the live region announces "View: [name]".
- Any orbit by the user sets every station to `aria-pressed="false"` and the label to "View · Free".

### 9.2 Levels apart

**Datums.** From `meta.datums`: D1 = 90u, D2 = 186u. An element's level is set by its base `z0` (or a slab's `z`):

| Level | Base range | Contents |
|---|---|---|
| Lower (L0) | < D1 | The stair, lower slabs, the terrace |
| Middle (L1) | D1 ≤ base < D2 | Middle floor, the large room, the landing, the partitions |
| Upper (L2) | ≥ D2 | The deck |

**Elements that span a datum** (full-height walls, for example) are not split in geometry:

- At t = 0 the original mesh is drawn.
- At t > 0 it is replaced by one clone per band it spans.
- Each clone's materials get two extra `clippingPlanes`: keep y ≥ datum_lo + offset_lo and y < datum_hi + offset_hi. These plane constants are updated every frame of the tween.
- Clone materials use `side: DoubleSide`, so the opened cut reads as a hairline of board, as a sliced board would.
- `clipShadows: true`.

**Motion:**

- Offsets: L1 rises 0.9·t and L2 rises 1.8·t (scene units). t ∈ [0, 1].
- The tween runs 900 ms with `easeInOutCubic`. Reduced motion: instant.
- Shadows and the contact shadow update during the move, so upper levels throw real shadows onto lower ones.
- Camera fits use the exploded bounding box when t is at 1.

**Level labels:**

- At t ≥ 0.6, HTML labels fade in at the left end of each level, at its mid-height: "Upper level", "Middle level", "Lower level" (`--fs-label`, `--note`).
- Each has a 24px horizontal `--card` leader.
- They are positioned by projecting an anchor each rendered frame, and are `aria-hidden`.

**Controls:**

- A toggle button: "Lift the levels" (constant label; `aria-pressed` carries the state).
- A range input "Separation", 0–100, step 1. `aria-valuetext`: 0 → "Together", 1–39 → "Slightly apart", 40–79 → "Apart", 80–100 → "Fully apart".

**Exclusive with the cut:** turning the cut on sets levels to 0 first (tween), and lifting the levels sets the cut to None. The live region says so.

### 9.3 The cut

One `THREE.Plane`, `cutPlane`, is shared by every model material (`clippingPlanes: [cutPlane]`, `clipShadows: true`). When the cut is **None**, the plane is parked at `constant = 1000`, so there is no shader recompilation on toggle.

| Mode | Plane (keeps …) | Slider s ∈ [0, 1] maps to | Default s | Suggested view on entering the mode |
|---|---|---|---|---|
| **None** | — | — | — | — |
| **Plan** | normal (0, −1, 0): keeps y ≤ h | h = lerp(0.12, top + 0.02, s) | 0.69 (h = 1.45, through the middle level) | If φ > 55°, tween φ to 38° (keep θ) |
| **Section across** | normal (−1, 0, 0): keeps x ≤ c | c = lerp(xmin − 0.02, xmax + 0.02, s) | 0.55 | θ 72°, φ 62° |
| **Section on the turned grid** | normal −û, where û = (cos θ_B, 0, −sin θ_B): keeps p·û ≤ c | c spans the bbox corners projected on û | 0.50 | θ 120°, φ 62° |

- The suggested view is applied only when a mode is chosen, never while the slider moves. It is skipped if the user orbited in the last 3 s.
- **Slider ticks** (`<datalist>`) in Plan mode: "Lower level" at s = 0.25 and "Middle level" at s = 0.69. Ticks are 1px × 8px `--board` marks.

**Caps** (stencil, after three.js's `webgl_clipping_stencil` example), done per material class so the cut shows the right core:

1. Board solids render back faces with `stencilZPass: IncrementWrap` and front faces with `DecrementWrap`, `colorWrite: false`, `depthWrite: false`, clipped by `cutPlane`.
2. A cap plane, coincident with `cutPlane` and sized to the bounding box × 1.2, renders with `stencilFunc: NotEqualStencilFunc, ref 0`, material `cap.board`. It then clears stencil (`stencilZPass: ReplaceStencilFunc` to 0).
3. Repeat for card solids with `cap.card`.

Only when the cut is not None.

**Result:** cutting through board reveals its pale core (`#E7D3B1`), as a knife does. Cutting card shows card. In line drawing, both caps use `draw.poche` (solid ink), which is the convention for walls cut in plan.

**The blade line:**

- While the slider is being dragged, and for 600 ms after, a hairline rectangle traces where the plane meets the bounding box × 1.15. It uses `LineMaterial`, 1 CSS px, `--board-deep`, opacity 0.7, and fades out over 240 ms.
- When a story step brings the cut in, the plane descends from the top to its target over 700 ms with `--ease-blade`: the knife comes down.

**`aria-valuetext`:**

- Plan: "Above the model", "Through the upper level", "Through the middle level", "Through the lower level", depending on which band h is in.
- Sections: "Near the start", "About a third of the way across", "Halfway across", "About two thirds of the way across", "Near the end".

**Controls:**

- Segmented buttons: "None", "Plan", "Section across", "Section on the turned grid" (`aria-pressed`, exactly one pressed).
- A range input "Cut position", 0–100. It is `disabled` when the mode is None.

### 9.4 The lamp (light study)

- **Direction:** range −180…180, step 1, default −40. It sets `lamp.offset`.
  - `aria-valuetext`: |v| ≤ 20 → "From behind you"; −100 ≤ v < −20 → "From your left"; 20 < v ≤ 100 → "From your right"; |v| > 100 → "From behind the model".
- **Height:** range 12…80, step 1, default 50.
  - `aria-valuetext`: < 25 → "Low", 25–55 → "Middle", > 55 → "High".
- **Live behaviour:**
  - Dragging moves the lamp directly (no tween). The shadow map re-renders each frame.
  - The shadow frustum refits (§7.6), so long raking shadows are never cut off.
  - Low light shows the scored stair treads, the board grain and the cantilever's long shadow across the paper.
- **Readout:** a line beneath the sliders (`--fs-caption`, `--note`) combines the two value texts, e.g. "From your left, low."
- **Honesty note** under the group (`--fs-caption`): "A lamp, not the sun: which way the model would face is not known."
- There is no 3D gizmo. The shadows are the feedback.

### 9.5 Line drawing (and "Mark the guesses")

**The swap is instant** (a cut, not a fade):

- Model meshes switch to `draw.face` (white, unlit).
- Edge sets (`LineSegments2` + `LineMaterial`, `draw.line`, 1.25 CSS px, clipped by `cutPlane`) become visible.
- The ground shadow and the contact shadow are hidden.
- Caps switch to `draw.poche`.
- The stair's scored lines switch to ink.
- Hidden lines are removed by depth (faces write depth and use `polygonOffset`).
- The result reads as a white line axonometric on the page. In Plan with a cut, it reads as a true plan with poché walls.

**Toggle:** "Line drawing" (`aria-pressed`). Line modules (`lines/*.js`) load by dynamic `import()` on first use, and are prefetched with `requestIdleCallback` after the first frame.

**Optional, build last — "Mark the guesses":**

- Enabled only in line drawing.
- Edges of elements with `confidence: "low"` become dashed (`dashed: true`, dash 4u, gap 3u; call `computeLineDistances()`) in `--note`.
- `medium` stays solid ink.
- A one-line legend appears under the toggle: "Dashed: placed by guess. Solid: seen in the photographs."

### 9.6 Scroll choreography ("Around the model")

**Triggering:**

- Each `.step` is observed by one `IntersectionObserver` with `rootMargin: "-45% 0px -45% 0px"`. The active step is the one crossing the middle band of the viewport.
- On activation, apply that step's state with tweens. Steps are **discrete triggers, not scroll-scrubbed**.
- Rapid changes are debounced to 250 ms, and every tween starts from the current state.
- Scrolling back up applies earlier states (fully reversible).
- On desktop the user may orbit during a step. The next step tweens from wherever they left it.

| Step | `data-step` | Station | Levels t | Cut | Lamp (offset, height) | Drawing | Extra |
|---|---|---|---|---|---|---|---|
| 0 | `home` | Overview | 0 | None | −55, 42 | off | Idle auto-rotate allowed (§7.8). The lamp sets the cast shadow out to the right of the model. |
| 1 | `s1` | Over the deck | 0 | None | −40, 50 | off | — |
| 2 | `s2` | Over the stair | 0 | None | −40, 50 | off | — |
| 3 | `s3` | Over the terrace | 0 | None | −40, 50 | off | — |
| 4 | `s4` | At the table (`phiDeg` 70: table height; `pad` 0.07) | 0 | None | −60, 26 | off | The low lamp throws the cantilever's shadow out across the paper |
| 5 | `plan` | Plan | 0 | Plan, s = 0.69 (descends after arrival, 700 ms) | −45, 55 | **on** (switches at the tween midpoint) | Regulating lines fade in after the cut lands (400 ms) |
| 6 | `levels` | θ 52°, φ 66°, fitted to the exploded box | 1 (starts at 40% of the camera tween) | None | −40, 50 | off | Level labels |
| 7 | `circle` | Circle (`holeSpan` 0.22, `fovDeg` 30, `phiDeg` 20) | 0 | None | −70, 30 | off | A raking lamp: the terrace walls' shadows fall across the card floor and into the hole. The terrace lies on the table, so no separate disc of light can show; the copy does not claim one. |

**Regulating lines (step 5 only):**

- Extend the centre line of every wall across the plan bounding box × 1.12.
- Classify by direction: grid A (0°/90°) uses `reg.a`; grid B (θ_B, θ_B + 90°) uses `reg.b`.
- Deduplicate collinear lines within 1u.
- Draw them at y = cut height + 0.002, so they lie over the plan drawing.
- They are the model's own lines extended, not an invented module.
- They fade out over 240 ms when the step is left.

**Entering the instrument section** restores the instrument's last state, or the Reset state on first entry (§8.4), with tweens.

**Reduced motion:** every step applies instantly. The cut appears without descending and the levels jump. There is no auto-rotate.

### 9.7 The cut floor plate (Data)

- The closing section keeps the old moment: a full-bleed `--card` ground with a circle cut through it, so the paper shows through, as it shows through the terrace above.
- The CSS radial mask, ring (`--edge`, 1px) and one-shot opening (900 ms, when ≥ 35% visible) are kept.
- The circle is centred on cols 9–12 at ≥ 900px, with a diameter of about 4 columns. Below 900px it sits beneath the text at 60% of the content width.
- Under reduced motion it is static and open.
- `@property --r` falls back to open.

---

## 10. Motion summary and reduced motion

| What moves | How | Duration | Easing |
|---|---|---|---|
| Camera (stations, steps, reset) | Spherical + target + FOV + view-offset tween | 900–1800 ms (§8.5) | `easeInOutCubic` |
| Levels | Offsets L1/L2 | 900 ms | `easeInOutCubic` |
| Cut plane (story only) | Descends to target | 700 ms | `--ease-blade` |
| Lamp (reset only) | offset and height | 600 ms | `easeInOutCubic` |
| Keyboard nudges | Camera | 180 ms | `--ease-blade` |
| Auto-rotate | 90 s per revolution, 1.5 s ramp, one revolution max | — | — |
| Poster → canvas | Opacity crossfade | 300 ms | linear |
| UI (pressed fill, tick draw, labels, blade line) | Opacity / `clip-path` | 160–240 ms | `--ease-blade` |
| Data circle | `--r` | 900 ms | `--ease-blade` |

Nothing else moves. There is no parallax, no text animation, and no hover motion on the model.

**`prefers-reduced-motion: reduce`:**

- All tweens have duration 0.
- No auto-rotate.
- Damping factor 0.25.
- The cut appears in place.
- The poster swaps without a crossfade.
- The Data circle is open.
- `scroll-behavior: smooth` applies only under `no-preference`.
- The user can still orbit. Input-driven motion is not animation.

---

## 11. Fallbacks

**Poster (always):**

- `.stage` contains `<img class="stage__poster" src="assets/img/render/home-1536.webp" srcset="… home-768.webp 768w, … home-1536.webp 1536w" sizes="(min-width: 900px) 58vw, 100vw" width="1536" height="1600" fetchpriority="high" decoding="async" alt="[canvas label]">`.
- It is positioned in the hero's free region with `object-fit: contain`. It is rendered at that region's shape (≈ 0.96), so the live model appears at the same size and place (within 1% at 1440, 1024 and 390; about 5% at 1920).
- The CSS defaults of `--fx/--fy/--fw/--fh` reproduce `regionFor('hero')` from the grid formula, so the poster does not move when the script arrives (CLS ≈ 0).
- It is the LCP element.
- After the first canvas frame, the canvas fades in over 300 ms, then the poster gets `hidden` and `aria-hidden` (the canvas carries the label).

**No WebGL** (renderer creation throws, no `WebGL2RenderingContext`, or the module graph fails):

- An inline classic script sets `html.js`.
- `viewer.js` failure (no WebGL 2, a failed import, `createViewer` rejecting) adds `html.viewer-failed`. A `nomodule` script also adds it.
- A 20 s safety net also adds it while the viewer is still loading. It is reversible: if the first frame arrives later, `site.js` removes `viewer-failed` and the injected renders, and only then hides the poster.
- Under `.viewer-failed`:
  - the stage is no longer sticky;
  - the poster stays;
  - each story step shows its own render inline (`<img data-src>` cloned from `<template id="step-renders">`, `assets/img/render/step-n-1200.webp`, `loading="lazy"`) above its text;
  - the instrument section is replaced by: "Your browser could not draw the 3D model. The views above are still renders of the same reconstruction."

**No JS:** each step carries its own render in a `<noscript>` beside its text; `html:not(.js)` rules hide the panel, tools and hints, unstick the stage and show the same sentence.

**Context loss:**

- On `webglcontextlost`, call `preventDefault()`, show the poster and stop the loop.
- On `webglcontextrestored`, rebuild materials and targets and re-render.

**Generating renders.** `tools/render-fallbacks.mjs` (Node + Playwright Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader`) opens `index.html?render=<step>&w=…&h=…`.

- That mode hides all UI, sets `preserveDrawingBuffer: true`, applies the step state without tweens, renders one frame with a transparent background, and sets `document.documentElement.dataset.rendered = "1"`.
- The script saves `canvas.toDataURL('image/png')` and `tools/encode.py` (PIL) writes WebP q82 with alpha.

| Output | Size budget |
|---|---|
| `home-1536.webp` | ≤ 110 KB |
| `home-768.webp` | ≤ 45 KB |
| `step-1…7-1200.webp` | ≤ 70 KB each |
| `og.png` (1200×630, Overview on `--paper`) | ≤ 200 KB |

These are renders of the reconstruction, never photographs (P1).

---

## 12. Page outline

Folios `01`–`05` appear in the running head. h2s are Bodoni. Step titles are h3 (Inter 500) under a Bodoni step numeral.

**Copy tone throughout:**

- Present tense, plain, short sentences.
- Describe first, interpret second, hedge the interpretation.
- American spelling.
- Rooms have no uses.
- Positions are given relative to the current view ("at right", "over its far end"), never by compass.
- The model is "the model"; the 3D object is "the reconstruction" when the difference matters.

Copy below is final draft. Edit for rhythm only, never for facts.

### 01 · `#model` — Hero (step `home`)

- **Layout:**
  - **≥ 900px:** the stage fills the viewport. The title block sits in cols 1–5, bottom-aligned 12svh above the stage bottom.
  - **< 900px:** the title block follows the stage.
- **Title block:**
  - h1 "Board and Card".
  - Subtitle (`--fs-lead`, `--note`): "A study model, rebuilt in three dimensions".
  - Instruction (`--fs-label`):
    - fine pointer: "Drag to turn it · Scroll to go round it";
    - coarse pointer: "Scroll to go round it".
  - Caption (`--fs-caption`): "A reconstruction from four photographs. Proportions are approximate, and the photographs are not shown."
  - `<details>` with summary "Describe the model in words" containing `#model-desc`.
- **`#model-desc`:** "A study model made of tan board walls and dark card floors, with no roof and no base. A long bar of rooms runs across the front; over one end lies a deck of paler board. A large rectangular room is turned against the bar and held above the table at one corner; a stair of scored card runs along its outer wall between a landing and a floor at its other end. Behind the bar, a long wall on the turned grid ends in a sharp point, and two tall folded wall planes hold a low terrace with a circle cut through its floor. It reads as roughly three levels. This is a reconstruction from photographs; its proportions are approximate."

### 02 · `#around` — "Around the model" (steps 1–7)

- **Lead** (with the h2, at the top of the first step block): "Seven stops around the model. Four are close to where the photographs were taken; the others flatten it, lift it apart, and look through it."
- **Layout:**
  - Each `<article class="step" data-step="…">` is `min-height: 100svh` (80svh below 900px).
  - Text sits in cols 1–4, vertically centred.
  - Each step has: a Bodoni numeral (`--fs-numeral`, `--ink`), the h3 station name, and one paragraph (≤ 75 words).

**1 · Over the deck.** "The model has no roof, so from above the pale top edges of its walls draw the rooms almost as a plan would. A long bar of rooms runs across the front. Over its right-hand end lies a deck of paler board, which appears to run out past the level beneath it."

**2 · Over the stair.** "From the other side, a long wall carries a band of openings divided by thin mullions. A large rectangular room is turned against the bar. Along its outer wall, a stair of scored dark card runs between a landing at the room's corner and a floor at its other end; beside the landing stands a small walled triangle."

**3 · Over the terrace.** "From here the two directions are easiest to see. The large room, and a long wall that ends in a sharp point, follow one grid; the bar follows another, turned against it. Where they meet they leave triangular spaces that no room fills. Two tall wall planes fold away from the end of the bar and hold a low terrace between them."

**4 · At the table.** "At table height, the upper box is held out past the level beneath it, with only the table under its end. A high slot is cut into its long wall, and a lower opening appears to follow a fold in the wall. Under the pale deck, a recessed level opens to the back through a row of three high lights over two framed openings."

**5 · Plan.** "Cut through and drawn in line, the model becomes a plan, and the two grids show. Hairlines extend its walls: gray for the grid of the bar, tan for the turned grid. In this reconstruction the turned grid is set at forty-five degrees to the first; the photographs suggest it, but cannot fix it."

**6 · Three levels.** "Lifted apart at its floors, it reads as roughly three levels: a lower level close to the table, a middle level shared by the bar and the large room, and the pale deck on top. Some walls rise through all three. Parts of the middle level are held above the table with nothing beneath them."

**7 · A round hole.** "On the low terrace, a circle is cut clean through the floor. In the model, the tablecloth shows through it; here, the page does. Among so many straight cuts, it reads as the most deliberate one."

### 03 · `#handle` — "Handle it" (instrument)

- **Lead:** "Turn it, lift it apart, cut through it and move the lamp. Every control also works from the keyboard."
- **Layout:**
  - **≥ 900px:** `<form class="panel">` (submit prevented) in cols 1–3 (1–4 at 900–1199). The free region is to the right. The section is `min-height: 100svh`. If the panel is taller, the section grows and the stage stays pinned.
  - **< 900px:** the panel follows the stage in flow.
  - Groups are `<fieldset>`s with `<legend>` (`--fs-label`), separated by 1px `--card` top rules and `--sp-4` spacing.
- **Groups, in order:**
  1. **View:** seven buttons in a 2-column list. Each shows its key hint (`--board-deep`, tabular) and name: "0 Overview", "1 Over the deck", "2 Over the stair", "3 Over the terrace", "4 At the table", "5 Plan", "6 Elevation". Then "Turn it with the keyboard" (fine pointers), which focuses the viewer. Elevation brings a raking lamp (−75°, 30°, `stations[].lamp` in model.json) unless the lamp has been set by hand, and the previous lamp returns on leaving it.
  2. **Levels:** "Lift the levels" toggle and "Separation" slider (§9.2).
  3. **Cut:** four-way segmented control and "Cut position" slider (§9.3).
  4. **Lamp:** "Direction" and "Height" sliders, readout, honesty note (§9.4).
  5. **Drawing:** "Line drawing" toggle and the optional "Mark the guesses" (§9.5).
  6. "Reset everything".
  - The zoom tools (−, +, and "Turn the model" on touch) come after the panel in the DOM, so Tab reaches them from the controls; they are pinned over the stage's corner while `#handle` is on screen.
- **Keyboard help** (`#viewer-help`, `--fs-caption`) sits under the panel.
- **Component styling:**
  - **Buttons:** Inter 14/500, min 44×44px, transparent, 1px `--card` bottom border. Hover text is `--board-deep`. Pressed is `--card` fill with `--paper` text.
  - **Ranges:** 44px hit height, 1px `--card` track, 18px `--paper` thumb with a 1px `--ink` ring (`border-radius: 50%`). `--paper-deep` thumb on hover.
  - **Segments:** divided by 1px `--board` vertical rules.
  - No rounded rectangles. No icons, except the text glyphs "+" and "−" on the zoom tools, which carry `aria-label`s "Zoom in" and "Zoom out".

### 04 · `#method` — "How it was rebuilt"

The stage is not visible here. The section is plain paper, with text in cols 2–7 and certainty lists in cols 8–12.

- ¶1 "The model was rebuilt from four photographs: three from above and one from near table height. Corners that appear in more than one photograph — the ends of the long bar, the corners of the large room, the tip of the long wall, the ends of the stair — fixed where the cameras stood and where the main walls are. The rest was placed by eye, on one of the two grids."
- ¶2 "Proportions are approximate. Heights may be off by a tenth or so, and the angle between the grids is a choice, not a measurement. The model's real size is not known, so nothing here has a scale."
- ¶3 "Some parts no photograph shows clearly: the floor beneath the deck, the lower level inside the bar, some partitions, the floor of the small triangle by the stair. They are drawn as the most plausible guess, and listed below."
- ¶4 "Four of the views — Over the deck, Over the stair, Over the terrace, At the table — are set close to where the photographs were taken from. The photographs themselves are not reproduced."
- **Certainty lists:**
  - Three `<h3>` + `<ul>` pairs: "Seen clearly" (`high`), "Seen in part" (`medium`), "Placed by guess" (`low`).
  - They list element `name`s from `model.json`, written into the HTML at authoring time, so they work without JS.
  - Each `<li>` is followed, in `--note`, by "in all four photographs", "in three", "in two" or "in one", from `seen`.

### 05 · `#data` — "Data" (in `<footer>`)

The card floor plate with the cut circle (§9.7). h2 and values are in `--paper`; labels and colophon are in `--edge`. A `<dl>` sits in cols 1–7: `dt` in `--fs-label`, `dd` in Bodoni `--fs-data`.

| Label | Value |
|---|---|
| Maker | Unknown |
| Place | Unknown |
| Date | Unknown |
| Site | Unknown |
| Program | Unknown |
| Scale | Unknown |
| Materials | Tan board; dark card (as seen) |
| Source | Four photographs, not reproduced |
| This model | A reconstruction; proportions approximate |

**Colophon** (`--fs-caption`, `--edge`):

- "Set in Bodoni Moda and Inter. Drawn in the browser with three.js."
- "Who made the model, where, when and for what are not known. Nothing here guesses at them; only the shape is estimated."

---

## 13. Accessibility (WCAG 2.2 AA)

**Structure:**

- `<header>` (running head), `<main>`, and `<footer>` (Data).
- One h1, an h2 per section, and h3 for steps, groups and certainty lists.
- `<html lang="en">`.

**Skip links** (first focusable elements):

- "Skip to the controls" → `#handle`.
- "Skip past the 3D model" → `#method`.

**Canvas:**

```html
<div class="viewer" tabindex="0" role="group" aria-roledescription="3D viewer"
     aria-label="Model viewer" aria-describedby="viewer-help">
  <canvas role="img" aria-label="Three-dimensional reconstruction of an architectural study model in tan board and dark card, standing on the page."
          aria-describedby="model-desc"></canvas>
</div>
```

- The text description (`#model-desc`) is also a visible disclosure in the hero.
- Level labels and the station label are `aria-hidden`. The live region carries them.

**Controls:**

- Every control is a native `<button>` or `<input type="range">` with a visible `<label>`.
- Toggles and single-choice groups use `aria-pressed`.
- Sliders have `aria-valuetext` in words.
- Disabled sliders use the `disabled` attribute.
- Targets are ≥ 44×44px.
- No hover-only information.

**Keyboard:**

- Full parity (§8.3). Keys are scoped to the focused viewer.
- Tab order: skip links → hero details → viewer (when the stage is in the tab flow at hero and instrument) → panel groups in visual order → method → data.

**Focus:**

- `outline: 2px solid var(--ink); outline-offset: 3px` (on the viewer: −6px). `--edge` on Card.
- Never removed.

**Live region:** §8.6.

**Motion:** §10. Nothing flashes, and nothing autoplays except the one opt-out-able slow turn. That turn stops on any input and is off under reduced motion.

**Touch:** the page never traps scroll (§8.2).

**Reflow and zoom:**

- Works at 320px and at 200% text zoom with no horizontal scroll.
- The stage is `min-height: 280px`.
- The panel wraps.

**Test:**

- axe-core reports 0 violations and Lighthouse Accessibility is 100.
- A keyboard-only pass: skip link → viewer (turn, zoom, stations, E, D, R) → each panel control → Esc.
- VoiceOver/NVDA spot checks for the canvas label, the description, the slider value texts and the announcements.

---

## 14. Performance budget

**Transfer before first frame** (gzip):

| Item | Budget |
|---|---|
| HTML | ≤ 30 KB raw |
| CSS | ≤ 25 KB raw |
| Fonts | ≤ 125 KB (two woff2) |
| `three.module.min.js` | ≈ 171 KB |
| Addons at load (OrbitControls, RoomEnvironment, BufferGeometryUtils, two blur shaders) | ≤ 25 KB |
| App modules | ≤ 30 KB |
| `model.json` | ≤ 8 KB |
| Poster | ≤ 110 KB |
| **Total** | **≤ 520 KB** |

Line-drawing modules (≈ 8 KB gzip) load lazily.

**Use** `<link rel="modulepreload">` for three, OrbitControls, the viewer entry and `model.js`. Preload `model.json` and Bodoni.

**Timing** (mid laptop: 4-core CPU, integrated GPU, 1440×900 at DPR 2, Chrome, Lighthouse desktop throttling):

- Poster LCP < 1.5 s.
- **First canvas frame (`viewer:first-frame`) < 2.5 s.**
- TBT < 150 ms. Shader compile goes through `compileAsync`. Geometry build ≤ 60 ms. PMREM ≤ 80 ms.
- CLS < 0.02.

**Frame:**

- ≥ 55 fps median while orbiting at DPR 2.
- Draw calls ≤ 40 in model view (cut adds ≤ 8).
- Triangles ≤ 25k.
- Textures: one 256² grain, one 512² contact target, one 2048² shadow map.
- GPU memory ≤ 80 MB.

**Pixel ratio:** `dprCap = 2`. Start at 1.5 with a 1024² shadow map when any of these hold: `(pointer: coarse)`, `navigator.hardwareConcurrency <= 4`, or `navigator.deviceMemory <= 4`.

**Adaptive ladder:**

- While in motion, keep the median of the last 45 frame times.
- If it is > 22 ms, step down once per ≥ 2 s: DPR 2 → 1.5, then shadow map 2048 → 1024, then DPR 1.5 → 1.25, then 1.0.
- Never step back up in the session.

**Idle and off-screen:**

- No rAF when static (stops ≤ 300 ms after the last change).
- None when the stage is not intersecting.
- None when `document.hidden`.
- No CSS animations run except the one-shot UI transitions.
- Shadow maps and contact shadows re-render only on lamp, level or cut changes (§7.6).
- Camera-only frames reuse the shadow map unless the camera azimuth moved the lamp.

**Targets:**

- Lighthouse Performance ≥ 90 desktop and ≥ 80 mobile.
- Supported browsers: current Chrome, Edge, Firefox and Safari (including iOS 16.4+, for import maps). Anything else gets the fallback (§11).

---

## 15. Files and build

```
index.html                       importmap, markup, inline head script (html.js), noscript fallback
assets/css/site.css
assets/js/site.js                page: running head, IO for sections/steps, panel wiring, live region, fallbacks
assets/js/viewer/index.js        createViewer(stage) → { setStation, setLevels, setCut, setLamp, setDrawing, reset, on }
assets/js/viewer/{model,materials,stations,tween,cut,levels,lamp,drawing,contact-shadow,grain,regulating}.js
assets/model/model.json
assets/img/grain.png
assets/img/render/{home-768,home-1536}.webp, step-{1..7}-1200.webp, og.png
assets/fonts/…                   (as is)
assets/vendor/three/three.module.min.js + LICENSE
assets/vendor/three/addons/controls/OrbitControls.js            (present)
assets/vendor/three/addons/environments/RoomEnvironment.js      (copy)
assets/vendor/three/addons/utils/BufferGeometryUtils.js         (copy)
assets/vendor/three/addons/shaders/{Horizontal,Vertical}BlurShader.js  (copy)
assets/vendor/three/addons/lines/{LineSegments2,LineSegmentsGeometry,LineMaterial}.js  (copy)
tools/grain.py, tools/render-fallbacks.mjs, tools/encode.py
favicon.svg                      a dark card square with a circle cut through it
```

- Copy addons unmodified from `…/scratchpad/vendor/package/examples/jsm/`. They import only from `'three'` and from each other.
- **Import map** (relative, so it works under the GitHub Pages sub-path):

```html
<script type="importmap">{ "imports": {
  "three": "./assets/vendor/three/three.module.min.js",
  "three/addons/": "./assets/vendor/three/addons/" } }</script>
<script type="module" src="./assets/js/site.js"></script>
```

- No URL starts with `/` or `http`, except the canonical and `og:url`, if used.
- **Debug hooks:** `?debug=1` exposes `window.__viewer` with `frames`, `meshes()`, `textures()`, `state`, `info` (`renderer.info`) and `setStation(id)`. `?render=…` is described in §11. Neither changes the default page.

---

## 16. Do not

1. Do not show, link, embed, texture-map, trace over or publish any photograph of the model. Do not project photo pixels onto the 3D model. Do not use a photo as a poster, fallback or social image.
2. Do not name or imply a maker, architect, school, studio, client, award, place, site, date, program, scale or dimension. No years, units, 1:n ratios or "u" values in visible copy or UI.
3. Do not use compass directions, the sun, time of day or any site orientation. The light is a lamp.
4. Do not give rooms uses. Use "room", "volume", "level", "terrace", "stair", "deck", "wall plane", "box".
5. Do not add what was not seen:
   - no glass or acetate in the openings;
   - no base or plinth;
   - no people, trees, cars or scale figures;
   - no site, terrain or context;
   - no wear, glue marks or random jitter, except the observed scuffs on the deck.
6. Do not describe a `low`-confidence element without a hedge. Do not state the 45° as fact.
7. No post-processing:
   - no bloom, DOF, SSAO, SSR, vignette, chromatic aberration, fog, lens flare, outline glow or emissive;
   - no HDR photo environment, only the procedural `RoomEnvironment`;
   - no ACES or AgX tone mapping.
8. Do not frame the model:
   - no canvas background, border, gradient, card or panel behind it;
   - no CSS `box-shadow`, `text-shadow`, `filter` or `backdrop-filter`;
   - no rounded corners except true circles (slider thumbs, the Data circle).
9. Do not hijack scrolling:
   - no plain-wheel zoom;
   - no scroll-snap;
   - no scroll-scrubbed camera;
   - no pinning other than the sticky stage;
   - no one-finger orbit on touch outside handling mode.
10. No endless motion: no perpetual auto-rotate, no idle bobbing or breathing, no rAF while static, off-screen or hidden.
11. Do not let the camera go under the table, inside the model (`minDistance`), or clip the near plane into geometry at any station.
12. Do not rotate text or UI, or add decorative rotated fields. Grid B lives only in the plan step's regulating lines.
13. Typography:
    - no Bodoni below 38px, in caps, bold or italic;
    - no third family, icon font or emoji;
    - no `--board` text below 24px;
    - no `--edge` text on Paper;
    - tan is never a fill.
14. Do not show degrees, percentages or units for the lamp, cut or separation. Use words (`aria-valuetext` and readouts).
15. No global single-key shortcuts. No gesture without a control. No hover-only information.
16. No framework, bundler requirement, CDN, analytics, cookie banner, share widget, map, or "about the architect".
17. Do not ship code that hard-codes θ, the datums or the station targets that the data can supply. The data drives the drawing.
