# Rainier Square Watch Tower — 1:600 four-watch travel case

A 1:600 model of Rainier Square whose shallow crown cap lifts straight off
to reveal a printed carrier for four watch pillows. The printed parts are three STLs:
**01 lower case**, **02 lid**, **03 pillow carrier**. Interactive viewer and downloads:
<https://kryptosai.github.io/rainier-watch-tower/>

## Buy these — the cushions are not printed

**Design assumption (the specs below assume this):** four off-the-shelf
oval watch-box pillows, **46 mm wide × 36 mm thick × 67 mm long**. One
example: [PH PandaHall 4-pack, 46 × 67 × 36 mm](https://www.amazon.it/dp/B0C7ZBGQNS).
These are listing dimensions, not a universal standard — **measure yours
before printing**. The 67 mm axis stands upright; the watch dial faces the
front. This assumption is also in `watch-tower-report.json` under
`assumed_purchased_pillow`.

Also buy **8 neodymium disc magnets, 3 mm diameter × 2 mm thick** (N42/N52):
four in the lower rim, four in the lid. They drop into blind 3.2 × 2 mm
pockets; a dot of cyanoacrylate only if loose. **No other hardware.**

The lid is a **straight pull-off crown cap**, the 39 mm cap above the chamber
at **z = 415.50 mm**. Four corner magnet pairs register it and hold it on.
There is no hinge, pivot, latch, pin or external bracket: the only sign of the
connection is a plain horizontal seam. Lift the cap straight up to expose the
chamber.

## Print — all three, no supports

| File | Print it... | Finished size (mm) |
| --- | --- | --- |
| `stl/01-case-lower.stl` | upright on its plinth | 170.67 × 120 × 415.50 |
| `stl/02-case-lid.stl` | seam face down | 62.75 × 62.75 × 38.99 |
| `stl/03-watch-cassette.stl` | upright | 49.60 × 37.50 × 320.00 |

Millimetres, Z up, each bottom at Z=0. Already 1:600 — do not rescale.
**All three parts pass the 45° support-free rule.** The lid's four 3.2 × 2 mm
magnet pockets now end in 45° conical roofs instead of flat bridges; only a
0.0004 mm² sub-print-resolution apex cap remains. Suggested: 0.25–0.3 mm nozzle,
0.16 mm layers, 2–3 perimeters, 15–20 % infill, or tough resin/SLS. The
carrier alone is 48.6 cm³.

## Fit, load and remove

1. **Load.** With the carrier out, slide the four pillows in through the open
   front, long axis vertical and dials facing you. Nominal 69 mm pitch
   (46.4 mm inner rail gap). Open the clasp and strap each watch around its
   pillow: **dial ≤ 44 mm, thickness ≤ 13 mm, strap width ≤ 22 mm**. The
   pillow's 67 × 36 mm oval gives roughly a 165 mm loop — check your clasp.
   The arched top handle crosses the top, so load from the front, not above.
2. **Close.** Lower the 39 mm crown cap straight down onto the chamber top;
   the four magnet pairs pull it into register. The facing surfaces are a
   plain flat seam. Lift the cap straight up to open. This is a pull-off
   display/carry case, **not** a sealed or screw-locked case.
3. **Lift the carrier out.** With the crown lifted off, hook two fingers
   through the carrier's **superellipse roll-top carry handle**: a 46.4 mm wide ×
   25 mm high finger opening under a broad rounded crown, 30 mm rise, 22 mm
   deep; its top sits 46.8 mm below the chamber rim. The arch joins the rails
   into a closed frame instead of two thin ears. Lift straight up; set it on a
   table. **Four full-height guide ribs are cast into the chamber walls** (two
   side ribs 1.3 mm thick, two back ribs 2.6 mm deep) — they are part of the
   case, not the cassette. They hold the carrier to **0.40 mm** side and
   **0.40 mm** rear running clearance, so it cannot rattle about while sealed.
   The carrier itself has no protruding guide pads.
4. **Take a watch out — sideways, not upward.** Each side rail now has a
   **30 mm mouth × 16 mm deep finger scallop** at every pillow (45° roof).
   Open the clasp, pinch the cushion's exposed leather shoulders through the
   two scallops — not the watch head — and pull the cushion **straight toward
   you**. It slides out through the open front with the watch still strapped.
   The bottom cushion needs a 0.5 mm lift over its low front sill; a thumb
   through the open back can also push any cushion forward. The other three
   stay put. Re-seat a cushion by sliding it in until its front is flush with
   the rail front. Do not pull a watch straight up out of the stack.
5. **Check the hand fit dry.** The scallops are sized for adult fingertips,
   but the first print is the real fit test: pillow firmness and your ring
   fingers change the pinch.

- Overall: **454.49 mm tall × 170.67 × 120 mm foot**; 53 × 53 mm chamber;
  3 mm walls.

## Façade correction

The 1:1600 print source abstracted the tower as **12 continuous flutes per
face**. At 1:600 that reads as an all-over waffle and misses the building's
real façade. The watch tower now has a flat tapered curtain-wall envelope with
the original per-storey reveals, plus the reviewed **1,339 protruding
mica-aluminium wind blades**: 891 office, 48 sky-lobby, 400 residential.

The blades are 1.03–1.09 mm wide, 5.33–6.27 mm tall and 0.57 mm deep at
1:600, yawed 6.3–17.8°. Their undersides rise 0.40 m over 0.34 m (49.6°) so
they print without supports. They are ray-seated on the actual wall, 0.05 m
embedded, and fuse into the same lower/lid STLs as one connected body. Base,
crown, roof, engraving, the watch carrier and all overall dimensions are
unchanged.

**Photo audit, 2026-12-22.** The blade field was checked across four reference
directions: the Architectural Record photo set by Moris Moreno (looking up
adjacent elevations, the skyline view, and the 5th Avenue street view), the
ARCADE *Facets of Light* cover, and Wikimedia Commons street/full-tower views
from 4th Avenue & Union Street and 2020–24. They confirm blades on all four
elevations, none on mechanical floor 38 or the crown screen, and the
office → sky-lobby → residential groups. Per-face totals are east 326,
south 360, west 306, north 347; office is ~31.1% of bays, residential ~30.9%,
sky lobby 33.3%. The audit is zone/face/rhythm level, not a panel-for-panel
trace through perspective photographs. Sources and per-face counts are in
`watch-tower-report.json` under `facade.photo_audit`.

## Base engraving

The plinth top is treated like a bespoke Swiss watch case back. Inside a
chamfered engraved border sit, from front to back: a tracked Baskerville
name **C H R I S T O P H E R  A L L A N**; a split hallmark rule with the
**C A** monogram; and the small Futura details
`PIÈCE UNIQUE · N° 001 / 001 · MMXXVI` and
`RAINIER SQUARE · SEATTLE · 47.6092° N · 122.3350° W · 1:600`.
The name is 1.4 mm deep; the details are 1.0 mm deep and the frame 0.55 mm.
It reads upright from the front/viewer side. The old
`RAINIER SQUARE / SEATTLE · 1:1600` lettering is gone (the north arrow and
N remain). **Assume the plaque is gilded**: paint the recesses with a fine
metallic gold emulsion or gold size + leaf, then wipe the limestone plateau
clean. The painted viewer models this as a metallic gold recess fill; the
"as printed" toggle keeps everything plain ivory.

## Finishes

**Intended finish — painted & gilded (viewer default):** limestone
plinth/podium, champagne-nickel shaft and crown, graphite mechanical belt and
roof plant, charcoal carrier, and a **gilded base engraving**. The outside is
meant to be fired, not left raw. The viewer opens in this finish.

**As printed:** warm ivory lower + lid, charcoal carrier; no primer, paint,
wash or clear coat. Switch to it with **as printed**, or press `P`. Do not paint
the bought pillows, the magnet pockets or the chamber.

The viewer keeps only the three view-state buttons visible. Dimensions,
finish, display toggles and file links all live in that **details** panel.

The viewer sets the model on a **real smoked-walnut veneer dresser top**
(CC0 PBR texture: Poly Haven `smoked_walnut_veneer`, with normal and roughness
maps, a satin clearcoat and fine brass stringing) and a **5 mm solid
saddle-leather valet tray** — a rounded 3D slab with brass-trimmed top,
saddle stitching and its own contact shadow, not a thin plane. The walnut,
tray and warm nightstand light are display scenery only; they are not
printed.

## Files

- Print kit: `rainier-square-watch-tower-v3-print-kit.zip` — this page, the
  three STLs, **twelve preview images** (painted and as-printed hero, closed
  and crown lifted, cassette-out, details, removal scallops, watch-dial study,
  façade, four-elevation façade audit, arched carry handle and the gilded
  engraving close-up) and SHA-256 sums.
- `watch-tower-report.json` — full dimensions, 103/103 checks, overhang audit,
  and the purchased-pillow assumption. `watch-tower-data.json` — viewer data.
- `index.html` + `viewer.js` — the interactive viewer on this GitHub Pages site.
  The deterministic generator lives in the author's working project; the STLs,
  report, guide and kit are the supplied production files.

The viewer's four watch faces are illustrative display mockups, not printed parts.

**Status:** 103/103 geometric checks pass. No physical print has been made yet.
The 46 × 67 × 36 mm pillow, the strap loop and the finger-scallop fit are
the things to measure before committing.
