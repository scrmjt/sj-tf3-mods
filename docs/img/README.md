# Adding Full-Frame Screenshots & Extra Scenarios

Unlike mod.io, this GitHub Pages site supports **unlimited full-frame screenshots** (no side-branding needed!) and rich inline captions.

## 1. Drop in your clean screenshots

Put PNG or WebP images anywhere under `public/docs/img/`, organized by mod or scenario:

```text
public/docs/img/
  scramjet_line_view/
    choose-depot.webp
    split-bars-boarding.webp
    my-folders-megamap.webp
  scenarios/
    freight-chain-step-1.webp
```

## 2. Reference them in `public/docs/data/site-data.json`

- **Add or replace a scenario step** under `"scenarios"` → `"steps"`:
  ```json
  {
    "mod": "SJ Line Manager UI 2.2",
    "modSlug": "scramjet_line_view",
    "img": "img/scramjet_line_view/choose-depot.webp",
    "title": "Pick the closest depot on a long line",
    "caption": "Click the arrow beside Buy Vehicles to pick a depot near either end of the route.",
    "whenUseful": "When expanding a cross-map freight line without panning away from the line window.",
    "tip": "Hold Shortcut Key + click Buy Vehicles to open Choose Depot directly."
  }
  ```
- **Add extra slides to any mod's gallery** under `"mods"` → `"slides"` — there is no 10-slide cap.

## 3. Publish

Export `public/` to `scrmjt/sj-tf3-mods` with `python -I -X utf8 tools/public_repo.py export <checkout>` and push `main`; GitHub Pages updates automatically.
