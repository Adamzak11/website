# TimurBay Seafront Residence: interactive 3D digital twin

A navigable 3D reconstruction of TimurBay Seafront Residence at Balok Beach, Kuantan, Pahang, with a full website around it. The building, courtyard and coastline are generated as real geometry in the browser. No photographs are used as fake 3D and no third-party models are bundled.

## Run it

Needs Node.js 20.19 or newer (22.12 or newer on the 22 line).

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build      # type-check, then output to dist/
npm run preview    # serves dist/ at http://localhost:4173
```

`dist/` is a static folder and can be hosted anywhere. To serve it from a subfolder, build with relative paths: `npm run build -- --base ./`.

The preview is at https://timurbay-3d-twin.netlify.app. `netlify.toml` holds the build settings and a `noindex` header that keeps the preview out of search engines. Remove that header for the public launch.

## What is in it

| Section | What it does |
| --- | --- |
| Opening | Camera sweep from the sea to the building |
| Explore | Inline 3D with markers, viewpoints, time of day, evidence colours and a full-window mode |
| Architecture | Six features, each with its own camera position as you scroll |
| Facilities | 16 places with filters. Outdoor ones move the camera, indoor ones say they are not modelled |
| Stay | Seven room types with "see the outlook in 3D" |
| Beach | Coastline views and time of day |
| Location | Interactive site plan, live OpenStreetMap, directions |
| Enquire | Validated form that writes a WhatsApp or email draft for the visitor to send |
| Gallery | Photo-to-model comparison sliders, photographs, renders |
| Contact | Operator details, accuracy report, sources |

The full-window explorer supports mouse, touch and keyboard: drag or arrow keys to turn, scroll, pinch or `+` and `-` to zoom, `R` to reset, `Esc` to close.

## How accurate it is

Every surface in the model carries one of three grades. Turn on "Show evidence colours" to see them in 3D.

- **Verified**: traced or counted from a map, plan-view image or photograph. Block footprints, 15 storeys, façade bays, stripe rhythm, sawtooth balconies, pools, decks, podium outline, roads.
- **Derived**: scaled from photographs, so sizes may be off by a few per cent. Storey height (3.2 m), balcony depth, portal height, rooftop equipment, planting inside the site.
- **Approximate**: plausible fill. Beach profile and tide, village house heights, trees outside the site, cars, which windows are lit.

Coordinates are metres east and north of 3.9007267 N, 103.3649545 E. The straight-down drone photograph in *Architecture Malaysia* was rectified onto OpenStreetMap control points and the courtyard was traced from it.

Known gaps:

- The Maybank auction PDF named in the brief could not be retrieved (HTTP 503), so nothing here relies on it.
- Sources disagree on the unit count (BCI: 760, The Star: 970), so the site does not state one.
- Interiors are not modelled. No plans were available.

## Before a public launch

- **Photographs.** Room, facility and gallery photographs load directly from `timurbayseafrontresidence.net` and are credited there. They are copyrighted. Get written permission, or replace the URLs in `src/data/content.ts` and `src/data/hotspots.ts`. If one cannot load, the site shows its own render.
- **Contact details.** They come from the operator's website and live in `src/config.ts`. Confirm them.
- **Bookings.** There is no booking backend. The form never claims to send or reserve anything.
- **Name and logo.** This is an independent reconstruction. Clear any branded use with the owner.

## Project layout

```
src/
  config.ts            contact details and map links
  store.ts             app state: mode, camera view, time, quality, tour
  data/                site plan, map data, viewpoints, hotspots, section content
  three/               the 3D world
    residence.ts         both blocks, podium, portal, canopies
    Grounds.tsx          courtyard, courts, terrain
    Water.tsx            pools with planar reflections, ocean
    Vegetation.tsx       instanced palms, trees and shrubs with wind
    Surroundings.tsx     neighbours, furniture, cars
    Atmosphere.tsx       sky, sun, environment light, time of day
    CameraRig.tsx        flights, orbit controls, framing
  components/          navigation, explorer controls, panels, dialogs
  sections/            the ten page sections
scripts/
  build-geo.py         turns an OpenStreetMap extract into src/data/geo.json
  render-stills.mjs    renders public/renders from the live model
  smoke.mjs            clicks through every control in a real browser
```

## Performance

- The 3D world is a separate chunk that loads after the page shell.
- Geometry is merged by material and evidence grade, and plants are instanced. The light setting draws about 470,000 triangles in under 70 calls.
- Three quality settings are picked from the device and lowered automatically if the frame rate drops. Force one with `?quality=low`, `medium` or `high`.
- Rendering stops while solid sections cover the canvas.
- `prefers-reduced-motion` removes camera flights, water and wind movement. Visitors can also switch it on in the display settings.
- Without WebGL 2 the site uses still renders of the same viewpoints. Preview this with `?fallback=1`.

## Maintenance scripts

Both need [Playwright](https://playwright.dev) with Chromium on your machine and the dev server running.

```bash
npm run smoke -- desktop                        # one suite: desktop, page, stay, touch, fallback or motion
npm run smoke                                   # all six at once; needs a real GPU or plenty of CPU
npm run stills -- --views hero,nadir            # re-render public/renders/*.webp
npm run stills -- --views beach --time sunrise
```

## Sources

- *Architecture Malaysia* 34-3 (2022), "Room with a View", pages 160 to 167: [PDF](https://www.pam.org.my/images/publications/am2022/34-3/AM34.3.pdf#page=83)
- [timurbay.my](https://www.timurbay.my/) and [timurbayseafrontresidence.net](https://timurbayseafrontresidence.net/photos/)
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL. `src/data/geo.json` is derived from it and stays under that licence
- [BCI Asia on Construction+](https://www.constructionplusasia.com/my/?p=37260)
- [The Star, 10 June 2022](https://www.thestar.com.my/starpicks/2022/06/10/beach-sanctuary-amidst-the-east-coast-buzz)
- Esri World Imagery, used only to check positions
