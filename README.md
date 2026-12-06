# Board and Card

A one-page website built around a three-dimensional reconstruction of an architectural study model:
tan board walls with paler cut edges and dark card floors, standing on the table with no base. Nothing
is known about who made it, where, when, or for what, and the site does not guess.

The model is rebuilt from four private reference photographs, with approximate proportions. The photographs
are **not** part of the site or this repository's working tree: every picture of the model on the page is rendered from the 3D model itself.

What the page does:

- **The model**: the live 3D model, drawn with three.js, on a page treated as the table.
- **Around the model**: seven scroll-driven stops. Four are near where the photographs were taken; the others
  show a plan with regulating lines, the three levels lifted apart, and a close view of the circle cut in the terrace.
- **Handle it**: turn the model, lift its levels, cut it in plan or section, move the lamp, and draw it in line.
  Every control also works from the keyboard.
- **How it was rebuilt** and **What is known**: the method, what was seen and what was guessed, and the unknowns.

There is no build step. The design specification is in [`DESIGN.md`](DESIGN.md).

## Run it locally

The page loads ES modules and `model.json`, so it has to be served over HTTP. Opening `index.html` from disk
will not work. Any static server will do. From the repository root, run one of:

```sh
python3 -m http.server 8000
# or
npx serve .
```

Then open <http://localhost:8000/> (or the address the server prints). All URLs are relative, so the site also works from a sub-path
(e.g. `/architectural/`).

## Publish on GitHub Pages

In the repository on GitHub, go to **Settings → Pages**. Under **Build and deployment**, choose
**Deploy from a branch**, select this branch and the **/ (root)** folder, then click **Save**.
The site is published at `https://<user>.github.io/<repository>/`.

`og:image`, `twitter:image` and the canonical link in `index.html` use the absolute Pages URL
(link previews need an absolute URL). Update them if the site is published somewhere else.

## Regenerating the fallback renders

The poster, the per-step fallback images and `og.png` (in `assets/img/render/`) are rendered from the site's
own viewer:

```sh
node tools/render-fallbacks.mjs   # needs Playwright (Chromium) and Python with Pillow
```

Re-run it after changing `assets/model/model.json`, the materials or the station views.

## Files

- `index.html`: the page
- `assets/css/site.css`: styles
- `assets/js/site.js`: scroll choreography, running head, instrument panel, fallbacks
- `assets/js/viewer/`: the 3D viewer (geometry from `model.json`, materials, stations, cut, line drawing)
- `assets/model/model.json`: the reconstruction (walls, slabs, openings, stair, camera stations), in arbitrary units
- `assets/vendor/three/`: three.js r170 (MIT, see its `LICENSE`)
- `assets/fonts/`: Bodoni Moda and Inter (SIL Open Font License)
- `tools/`: render and encoding scripts
