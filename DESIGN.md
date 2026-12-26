---
name: devart.
description: Art Kelmendi's studio site. Motion, full-stack products and business websites, built with an embedded engineer's rigor.
colors:
  ink: "#0d0c0a"
  ink-2: "#181715"
  ink-3: "#23211f"
  ivory: "#f5f1ea"
  stone: "#d9d2c9"
  mute: "#a29b92"
  accent: "#8fb8ff"
  accent-deep: "#2451a2"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.9rem, 1.4rem + 5.4vw, 6rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.035em"
    fontVariation: "\"wdth\" 106"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 1.2rem + 4vw, 5rem)"
    fontWeight: 540
    lineHeight: 1
    letterSpacing: "-0.032em"
    fontVariation: "\"wdth\" 106"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.1rem + 1.9vw, 2.75rem)"
    fontWeight: 540
    lineHeight: 1.05
    letterSpacing: "-0.025em"
    fontVariation: "\"wdth\" 104"
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 0.95rem + 1.7vw, 2.6rem)"
    fontWeight: 430
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.18vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 460
    lineHeight: 1.4
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    fontFeature: "\"tnum\""
rounded:
  chip: "999px"
  well: "14px"
  card: "16px"
spacing:
  gutter: "clamp(1.25rem, 0.6rem + 2.6vw, 3rem)"
  section-y: "clamp(6rem, 3rem + 9vw, 11rem)"
  nav-h: "4.5rem"
  shell-max: "1680px"
components:
  button-primary:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "0 24px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
  button-primary-sm:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "0 16px"
    height: "40px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.chip}"
    padding: "0 24px"
    height: "56px"
  chip:
    textColor: "{colors.stone}"
    rounded: "{rounded.chip}"
    padding: "4px 12px"
  card-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "clamp(1.25rem, 3vw, 3rem)"
  card-deep:
    backgroundColor: "{colors.accent-deep}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.card}"
    padding: "clamp(1.25rem, 3vw, 3rem)"
  card-ivory:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "clamp(1.25rem, 3vw, 3rem)"
  card-ink:
    backgroundColor: "{colors.ink-2}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.card}"
    padding: "clamp(1.25rem, 3vw, 3rem)"
---

# Design System: devart.

## Overview

**Creative North Star: "The Signal Path"**

The page is one carrier signal. A braided line enters at the top of the hero, sweeps behind the giant wordmark and threads through its ice-blue dot, then winds behind every section as the visitor scrolls and lands in the dot of the footer wordmark. Packets of light run along it, faster while you scroll; the cursor parts it. Everything else is set on a near-black ink ground, so the ivory type and the single ice signal colour can do the talking. The rigor of the day job (embedded C/C++ for baseband radio) shows up as precision: exact easing, real data where a demo looks technical, nothing faked.

Density is low and the type is large: the hero wordmark runs the full width of the screen, section headings sit at 5rem, and service cards fill most of the viewport. Motion is the product being sold, so every section moves, but motion always carries content (a reveal, a live demo, the sites themselves running) instead of decorating it. The page never uses the dev-portfolio defaults: no avatar, no centred name, no skills grid, no generic project cards.

**Key Characteristics:**
- Ink ground, ivory type, ice blue as the one signal colour; its deep cobalt as one card field.
- One variable family (Archivo, wght + wdth) for every voice; mono only for code, counters and measurements. (The example shop on /plans/ is another brand's page, so it wears its own serif.)
- The devart. wordmark is always the outlined brand vectors, never typeset text, and never the brand symbol.
- Drenched brand-colour stacking cards, pill controls, and space instead of rules between things.
- Expo-out mask reveals, hex scramble for changing words, scrubbed parallax, names that act out their tool, shaders.

## Colors

A dark, warm-neutral world with one cold ice-blue signal and its deep cobalt as a field.

### Primary
- **Signal Ice** (#8fb8ff, token `--color-accent`): the signal line's packets and head, the wordmark dot, the scrambling hero word, focus rings, selection, the hover state of ivory pills, the Motion service card, the carrier demo's "now" marker. It is the only accent. The user rejected the brand package's dusty rose and then amber, and chose ice (2026-12-06): a cold signal against the warm ink. Change it in one place (globals.css) and CSS, canvas and shaders follow through `src/lib/palette.ts`; `public/icon.svg` hard-codes the dot colour and must be updated by hand.
- **Deep Ice** (#2451a2, `--color-accent-deep`): the Full-stack service card's field (ivory text, body copy at ivory/80 for 4.8:1), the "shipped" pill in its demo, and accent-family text on light fields where Signal Ice would fail contrast. It replaced pine on that card at the user's request (2026-12-06).

### Secondary

### Neutral
- **Ink** (#0d0c0a): page ground, measured on the rendered page as rgb(13,12,10).
- **Brand Ink** (#181715): raised surfaces (the ink service card, demo wells).
- **Ink Well** (#23211f): hairlines and wells on dark, the scrollbar thumb.
- **Ivory** (#f5f1ea): primary type, solid pills, the ivory service card, the wordmark.
- **Stone** (#d9d2c9): secondary type on dark (intros, summaries).
- **Mute** (#a29b92): quiet type on dark (meta rows, captions); passes AA on ink.

### Named Rules
**The One Signal Rule.** Ice is the only accent. It marks the signal (line, dot, live word, focus) and never becomes a second decoration colour. Deep ice is a field, not an accent. The only exception is the three plan colours on /plans (see Plans page).

**The One Hue Rule.** (user, 2026-12-21: "keep all shades the same hue") In OKLCH every neutral sits at hue 78 and every blue at 261, in both themes. A new shade changes lightness and chroma only. The plan colours and the screens inside device frames are the exceptions.

**The Warm Ink Rule.** The ground is #0d0c0a, a warm near-black. Don't drift toward blue-black slate or pure #000: the cold accent reads as a signal only because the ground stays warm.

### Light theme ("paper")
Asked for by the user (2026-12-07: "a smooth light version switchable with motion"). Dark stays the default and the studio's own look; light is the visitor's choice, kept in localStorage (`devart:theme`) and put back before the first paint by `THEME_SCRIPT` in `<head>` (lib/theme.ts), so there is no dark flash.
- **One attribute, same tokens.** `<html data-theme="light">` gives every colour token a daylight value in globals.css: ground (`--color-ink`) paper #f3eee6, raised #eae4da, hairlines #ded6ca, type (`--color-ivory`) #171513, secondary #45403a, quiet #6a645b (5:1), and the signal (`--color-accent`) a deeper blue #2461ce (5:1 on paper; ice would vanish). Plan colours deepen the same way (#2461ce, #7447d1, #0f7452). Utilities, canvases and shaders all follow, because they read tokens; never hard-code ink or ivory.
- **Fields keep their colours.** `data-tone="dark"` on an element puts the dark values back inside it: the ice (Motion) and cobalt (Full-stack) service cards and the dive's last caption on the ice pixel. The ivory and ink cards trade places with the page instead (Websites becomes the dark card). Code that reads a token from JS inside such a field uses `tokenAt(el, …)` (lib/palette.ts), not the root.
- **Canvases redraw.** `onTheme()` tells the signal lines and the carrier demo to re-read their colours (the palette cache is cleared first). On paper the strands are ink at 16%, packet heads take the signal colour, and the cursor's "light" darkens the strands less. The contact field has its own tokens (`--field-a/b/c`); its lines are mixed toward the signal colour, not added, so they show on paper, and the vignette eases off on a light ground.
- **Fixed light on purpose:** the cursor (difference blending needs a light source on either ground) and the dive's readout once it is over the dark laptop.
- **The switch** (`ThemeSwitch`, in the nav beside the pill, beside Menu on phones): a round button whose half-filled disc turns over with the theme. Pressing it opens the new theme as a circle from the button with a 2px signal ring on its edge, 1 s, cubic-bezier(0.55, 0, 0.15, 1), through the View Transitions API (the old page is a still, the new one is live, so canvases are already redrawing). Other CSS transitions are off while it runs, so nothing fades on its own inside the circle. Without the API, or with reduced motion, the theme just changes.

- **By day, by night.** In About, a sun and a moon beside those two words put the site in that theme (`ThemeTo`), opening from where they are pressed.

## Typography

**Display Font:** Archivo variable (wght + wdth axes), self-hosted via next/font, with ui-sans-serif fallback
**Body Font:** Archivo
**Mono Font:** JetBrains Mono
**Example serif:** Instrument Serif (400, roman and italic), via next/font with `preload: false`, used only by the example shop, Esenca, on /plans/; never for devart.'s own voice.

**Character:** One grotesque family stretched wide (wdth 104–108) for headings and kept at normal width for reading. The width axis is the expressive tool: the hero line swells in weight and width under the cursor.

### Hierarchy
- **Display** (560, clamp(2.9rem → 6rem), 0.98, wdth 106): hero statement. The hero h1 itself runs at clamp(2.5rem, 1rem + 4vw, 4.75rem) so the giant wordmark stays the focal element.
- **Headline** (540, clamp(2.4rem → 5rem), 1, wdth 106): section headings ("What I build", "Selected work").
- **Card title** (560, clamp(2.4rem → 4.75rem), 0.95, wdth 108): service card headings.
- **Title** (540, clamp(1.75rem → 2.75rem), 1.05, wdth 104): project names.
- **Lead** (430, clamp(1.45rem → 2.6rem), 1.22): the About statement and card sublines.
- **Body** (400, clamp(1rem → 1.125rem), 1.6): paragraphs, capped at 38–44ch.
- **Label** (460, 0.875rem): meta rows, chips, footer.
- **Mono** (500, 0.8125rem, tabular numerals, slashed zero): code, measured readouts (the dive's zoom and pixel), project tags in the work index.
- **Small type is never thin** (2026-12-21): use the size tokens `text-note` (15px, 440), `text-label` (14px, 460), `text-caption` (13px, 480) and `text-micro` (12px, 500); each brings its weight, and nothing outside a device screen goes below micro. No `text-[0.8rem]`-style one-offs.
- **Slashed zero:** Google's JetBrains Mono has no `zero` feature, so `--font-mono` starts with "devart zero", its own 0 redrawn with a slash (tools/zero.py, embedded in globals.css).
- **Quotes hang** outside the text edge (`hanging-punctuation` on body; where that isn't supported, give an opening mark a negative indent of its own width). Highlights stick out past their word (`-mx-1 px-1 rounded`).

### Named Rules
**The Measured Mono Rule.** Mono appears only where something is code, counted or measured. It is never a costume for "technical".

**The Tracking Floor Rule.** Display tracking stops at -0.035em.

## Layout

A 12-column grid inside a `.shell` container (max 1680px, gutter clamp(1.25rem → 3rem)). Sections are separated by `--section-y` (clamp(6rem → 11rem)). Headings sit left on 7 columns with a short intro paragraph right-aligned on the remaining 5, which leaves a vertical gap the signal line travels through. The nav is fixed at 4.5rem.

Service cards stack at every width (sticky with a 22px step). A card taller than the screen (all of them on phones) sticks by its bottom edge instead, `top: min(slot, 100svh − card height − 1rem)`, so the next card slides over it once it has been read. 

Mobile toolbars: nothing may move when Safari/Chrome/Brave show or hide their bars mid-scroll. Size viewport-tall things in `svh` (or `lvh` for the fixed signal canvas, whose bitmap must not stretch), never `dvh` or `inset-0` fixed heights; ScrollTrigger runs with `ignoreMobileResize`. `vh` and `vmax` are out too (use `svh`, `svmax`). Phones scroll the page itself and their toolbar slides as usual, except in Brave, where the page still jumped (Art, 2026-12-21; Safari didn't): there a fixed `#scroller` scrolls and the toolbar stays still (src/lib/brave.ts). Nothing writes the scroll position while someone is scrolling: re-measuring is always `ScrollTrigger.refresh(true)`, which waits for the scroll to end (2026-12-21; a plain `refresh()` sets it to 0 and back, which stops an iPhone mid-swipe). The keyboard overlays the page (`interactiveWidget: resizes-visual`).

## Elevation & Depth

Flat surfaces with tonal layering. Depth comes from motion and from colour fields rather than shadows: stacked cards recede by scaling (−4.5% per layer), tilting 4° and dimming under an ink overlay (up to 55%), never by darkening with CSS filters. Light is literal and small: the signal line's packets, a modest ice tint at the scroll head and the cursor's ivory light are drawn on canvas. Big blooming glows were tried and rejected by the user as too much. The laptop and phone frames in demos and an opened work-index screen are the only elements with a soft drop shadow. Shadows take the hue of what they fall on, never plain black: `--shadow-deep`, `--shadow-soft` (page ground) and `--shadow-card` (the ivory card). They are box-shadows on the rounded frame, never a `drop-shadow` filter: a filter is redrawn on every frame of whatever moves inside the device.

**Fewer lines** (user, 2026-12-21: "use fewer alignment lines"). Space and type separate things, not hairlines. The rules that stay do a job: the underline of an input or the big email, the wire the API call runs down. No rule above a section, a fact, a promise or the footer.

**Eased gradients.** Every scrim, mask and metal surface goes through `easeGradient` / `scrim` (src/lib/ease.ts) and canvas gradients through `easeStops`: a smoothstep between stops, so a fade has no visible start or end. The contact field dissolves completely into the page at both edges.

### Named Rules
**The Recede Rule.** A covered layer recedes (scale + tilt + ink veil). Nothing floats on a shadow.

## Shapes

Cards and wells are 16px and 14px. Every control is a full pill (999px): CTAs, chips, the copy button, Safari's floating bar in the phone mock. Hairlines are 1px ivory at 10–15% opacity. The recurring silhouette is the dot: the ice period of the wordmark, the live-status dot, the end of the signal path.

## Components

### Buttons
- **Shape:** full pill (999px).
- **Primary:** ivory fill, ink text, 56px tall with 24px side padding (40px / 16px for the small nav size), Archivo medium, a trailing up-right arrow.
- **Hover / Focus:** fill shifts to Signal Ice over 300ms; the label rolls letter by letter (RollText); on fine pointers the pill is lightly magnetic (strength 0.2, 0.35s follow, 0.6s return). Focus is a 2px accent outline offset 4px.
- **Ink variant:** ink fill with ivory text, for use on ivory or ice fields.
- **Text link:** medium-weight label with an arrow that nudges up-right on hover.

### Chips
- **Style:** pill, 1px border in the current text colour at 15–25% opacity, 0.8–0.875rem label, no fill. They list capabilities and project highlights and are not interactive.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** one drenched brand field per service: ice (Motion), deep ice / cobalt (Full-stack), ivory (Websites), brand ink (Embedded) (with a 10% ivory hairline).
- **Shadow Strategy:** none (see Elevation & Depth).
- **Internal Padding:** clamp(1.25rem, 3vw, 3rem). Two columns on desktop (copy / live demo), stacked on mobile; both columns are `min-w-0` so code wells scroll inside them instead of widening the card.

### Navigation
- Fixed header; the wordmark at left, four links with letter-roll hover in the centre, the language switch, the theme switch and a small ivory "Start a project" pill at right (the pill from 54rem up). It is transparent over the hero and gets an ink/92% backdrop after 40px; it hides on scroll down and returns on scroll up. A 5px ice dot sits under the link of the section you are in and slides along (`aria-current="location"`); between those sections it is gone. On mobile it becomes a full-screen menu revealed with a clip-path wipe; Escape closes it.

### Signal Lines (signature)
A fixed full-viewport canvas behind content. Six braided strands (four on mobile) follow a Hermite spline through anchors: `[data-signal-origin]` (first rendered one wins: the top of the hero beside the headline on tablet/desktop, just under the CTAs on phones), `[data-signal="x"]` waypoints (x as a fraction of width, or a responsive `--signal-x` custom property; optional `data-signal-at` and `data-signal-spread`), `[data-signal-node]` (strands converge through it; the hero wordmark dot), and `[data-signal-end]` (the small ice dot of the footer's status line; the line must land exactly in it, so the canvas bitmap is sized to the canvas's own box, never `innerWidth`, which includes the scrollbar and squeezes every x leftwards, and the end dot is rechecked twice a second while it is near the screen). Bursts of ice packets run down the strands (faster while scrolling); each burst through a node draws a thin ring and emits `signal.on("node")`, which makes the hero dot beat. The head is a small receiver the strands run into: over the last 170 px above it (120 on phones) the braid pinches shut, so every strand ends in it, and packets run all the way in. It has an ivory core, an ice ring, four short ivory arcs turning slowly (faster while scrolling, echoing the cursor's brackets) and a dashed, fading lead of the path ahead; each arriving burst flashes it (the ring tightens, the arcs open, a thin ring runs out). Once the line is delivered the same ring and arcs settle around the footer dot, which is why the status text keeps 28 px clear of it. Keep the halo small. Strands part around the cursor; clicks send a bright burst down the line. Place waypoints in gaps between columns so the line never crosses copy; the path never swings past a waypoint (its tangents are limited, 2026-12-26), so two waypoints at the same x give a straight run down the gap. `--signal-spread` sets the braid's width responsively, as `--signal-x` does its place: on phones it runs at 97% with a 6 px braid through the intro, services and toolbox, in the margin beside the text.

### Hero backdrop (Work wall)
`HeroBackdrop` (src/components/hero/HeroBackdrop.tsx) fills the hero behind the signal lines: the real client sites in six columns (four desktop captures, two phone captures) on a plane tilted rotateX(24°) rotateZ(−13°), drifting up and down at different speeds (90–125 s loops; eight sites a column, listed by hand in `COLS`, however many projects there are, and each column centred on the plane so it never runs out), at 36% opacity under a radial mask that keeps them clearest between the intro copy and the wordmark and gone toward the headline (on phones, where the copy lies over the wall, it is clear only between the buttons and the wordmark). A fine SVG grain (7.5%) sits over it. The plane leans a few pixels away from the cursor; the wall sinks and fades as the hero scrolls away and pauses off-screen. Images are the small `/work/thumb/` captures (960w desktop, 360w phone). The user chose this from five hero options (2026-12-06) and loves it; keep it.

### Cursor
A reticle (src/components/motion/Cursor.tsx), only on fine pointers without reduced motion. A 5px dot sits exactly on the pointer inside four L-shaped corner brackets (20px box at rest) that open up with speed. Over a link or button smaller than 560×220 the brackets lock onto its edges (7px out), keep tracking it while it moves or the page scrolls, and tighten when pressed. `data-cursor="Visit"` / `"Write"` on large areas frames a small ice mono label instead; `data-cursor="hide"` steps it aside. Dot and brackets use difference blending, so each piece is its own fixed element (the wrapper has no z-index). The user found the old dot-and-ring "regular everywhere" (2026-12-06).

### Toolbox
`src/sections/Toolbox.tsx`, names and acts in `src/content/tools.ts` and `src/components/toolbox/acts.ts` (2026-12-21; it replaced two rows of scrolling logos, the page's one stock pattern). Every tool's name in big type (clamp(2rem → 4.25rem), ivory at 45%), in two groups, "By day" and "By night". Each name does what the tool does: Git branches and merges, PostgreSQL sorts its own letters and puts them back, C++ increments twice, Linux boots from hex, React becomes its own tag, Bash hits. A reticle (the cursor's four brackets, in the signal colour) goes from name to name while the wall is in view; pointing at a name or tapping it plays that one. Rules for an act: under two seconds, transforms, opacity and colour only, the name ends exactly as it was, and it must be about the tool, not a generic wiggle. The names are plain text for screen readers.

### Work index
`src/sections/Work.tsx` (tablet and desktop) and `src/sections/WorkDeck.tsx` (phones). On tablets and desktop, every site is shown in full: eleven 16:10 screens and the visitor's own in two staggered columns on desktop (the right column sits 38% lower), two even columns on tablets. Under each screen: the name in wide type (wdth 106), then the client and mono tags, then a line on what was built. Each screen rests on the site's hero. Hovering a site (or tabbing to it) scrolls its page inside the screen: a capture of up to four screens (`/work/scroll/<slug>.webp`, 800×2000, WebP for speed; never video; a shorter page stops where it ends, `tall` in projects.ts) moved by a GSAP transform (`screenScroll` in src/lib/screenScroll.ts), down over about 9 s, then up and down again while it stays hovered; on leave it glides back to the hero. At the same time an iPhone (`PhoneMock`, 21% of the screen's width) rises at the screen's bottom-right corner, overlapping the frame (opacity, 14% rise and a 5° turn settling over 0.9 s on the expo ease, 0.1 s after the screen), showing the same site's phone capture and scrolling in step with the screen; on leave it sinks away in 0.3 s. Its capture loads on the first hover, not with the page. Touch screens (`hover: none`) get neither: there every screen stays on its hero. Hovering one site also dims the others. Reduced motion: the phone fades in, nothing scrolls.

Between the heading and the grid (md and up) sits the logo index: the client logos in even columns either side of the signal line (three a side and two rows on desktop, two a side and three rows on tablets), ivory at 45%. The last place says "Your logo" with a blinking caret and leads to the visitor's own screen, so the rows stay full; with an even number of sites, drop it. Hovering or focusing one brightens it and, on desktop, dims every other site in the grid to 45% (`data-pick` on the list, `data-picked` on the site); clicking it glides the page to that site, centred in the viewport.

On phones (below md) the grid is replaced by a row of iPhones you swipe (native horizontal scroll-snap, full bleed). The page scrolls past it freely up and down (no pin); above the row a line with two nudging arrows says "Swipe left or right to see more of the work". Phones are sized min(58vw, (100svh − 18.5rem) / 2.074). The middle phone faces you; its neighbours turn in toward it (rotateY up to ±34°, inner edge away), sit 4% lower, shrink to 85% and dim under an ink layer (70%, not opacity, so the signal line behind never shows through), all computed from the row's own scrollLeft so the turn follows the finger. Under the row: a dial of the client logos and "Tap to visit". The dial slides with the row (its position is interpolated from the same scroll position as the phones), holding the middle site's logo 12 px in from the left edge in ivory while the rest sit at 35% and fade out under a mask at both ends; tap a logo to bring its site to the middle, then the middle site's name, client, tags and summary, crossfading (all stacked in one grid cell, so the height never jumps). While the row is at least 55% in view the middle phone reads itself: its page (`/work/mstrip/<slug>.webp`, four iPhone Safari screens, 600×4895) scrolls slowly down and back up; it pauses while the row is swiped (260 ms after the last movement) and picks up on the new middle phone, and the old one glides back to its top. Press and hold the middle phone (230 ms, cancelled by 8 px of movement) and it lifts 4.5%; let go and it carries on. While held, the page and row don't move under the finger, and a long press opens no link preview or menu. Tapping a side phone brings it to the middle; tapping the middle one opens the site. All captures load about three screens before the row arrives (the middle phone and two either side first, the rest 1.2 s later), so a swipe never lands on a blank phone. Reduced motion: still arrows, flat phones (dimming only), no reading on their own.

Since 2026-12-12 ("make one of these scroll randomly while scrolling… not a lot of people hover, and not any hover on phone") one screen in view at a time reads itself on the grid: whenever the one playing leaves the middle of the window (an IntersectionObserver band, 18% off top and bottom, 60% visible), another in view is picked at random (not the last one); hovering or tabbing to a screen plays that one instead and the tour picks up after. It also runs on tablets, which can't hover. On phones the middle phone of the row reads itself (above). Before that the user had asked for heroes at rest and motion only on hover (2026-12-07); before that every screen scrolled on its own, and earlier still each was clipped to a strip, which they disliked because only part of each site showed. The phone row and the rising phone came from their request for a more interesting phone version (2026-12-07); a pin came next, because visitors could scroll straight past after the first site ("make the user swipe to at least 2-3 of the websites"), and was removed on 2026-12-10 because page scrolling moved the row sideways both coming from above and from below; the swipe line replaced it.

**The screens stand up.** Each one comes in leaning back (rotateX 24°, 90%) and stands up as it reaches the middle, scrubbed, transforms only. **The last screen is the visitor's** (`src/sections/WorkYours.tsx`): a plain field in a plan's colour where a caret types "Your café", "Your clinic", "Your shop"…, taking the next plan's colour with each word; under it "This one's yours". It leads to /plans/. It also closes the hole an odd number of sites leaves in two columns; with an even number, drop it.

### Client logos
`ClientLogo` (src/components/ui/ClientLogo.tsx) draws a client's logo in one colour (currentColor) from a mask: `/public/logos/<slug>.png`, white on transparent, 128 px tall, captured from the live site's header (the clients agreed to their logos being shown). `logo` in projects.ts is the mask's width ÷ height. Logos come in every shape, so `size` is the height a 4:1 logo gets and the rest scale by optical weight (height ∝ (4/aspect)^0.4), which makes a row read as even. Never in brand colours, never as a marquee or "trusted by" strip: they are an index into the work. To redo one, capture the header logo at 4x on a transparent page (inline SVGs that `<use>` glyphs need their defs in the same page; Aure Berries does), take the alpha, trim, scale to 128 px.

### The way into the plans
**Pick a door** (`src/sections/PlansDoors.tsx`, `#plans`, between the work and the dive; copy in `content/plans.ts` `intro`; user, 2026-12-22: "in index, not a lot of attention is put to go into plans. maybe we can delete the website creator thing, and add something to go into plans"). It replaced a card-style plans teaser and the site builder ("Start with a name"), both deleted.
- Solo, Duo and Trio are three tall doors in their plan colours, standing ajar. The name, what the plan adds and one, two or three knobs are on the leaf. Behind it is a lit room (one-point perspective, mixes of the plan colour) with what the plan makes: the example shop's laptop, then + its Instagram, then + its reel (cut-outs in `public/plans/doors/`). The light falls on the floor as a crisp eased patch, never a glow.
- One number per door, `o`, draws everything (leaf angle, shade, light). They rise shut, open to ajar, and take turns looking further open, so phones see it too; pointing at one or focusing it swings it wide. Off screen nothing runs. Reduced motion: all half open and still.
- Few words: the title, one line, one button. No prices, no feature list, no cards.
- The nav's "Plans" carries three small dots in the plan colours (`mark` in content/site.ts), on the studio page only.

**Loading ahead:** `components/motion/LoadAhead.tsx` (in the layout) switches every `loading="lazy"` picture to eager once it is about 2.5 screens away (measured against #scroller on phones), because the browser's own lazy margin on iPhones is small and pictures showed blank for a moment.

### The dive
`src/sections/Dive.tsx`, between the work and contact. A MacBook (`LaptopMock`) showing this very site; scrolling flies the camera into its screen, into the ice dot of the hero wordmark, until single pixels show (the dark grid between them, then each pixel's red, green and blue bars), and one ice pixel fills the view under "Placed on purpose." Captions sit on small ink plates bottom left; a mono readout top left gives the zoom factor and the pixel (x, y, #8FB8FF). Mechanics: a 420svh section with a sticky 100svh stage (no JS pin, so mobile toolbars can't move it); the zoom is log-scale; the DOM laptop is scaled throughout, but at ×1.5–2 (every screen size) a canvas takes over its screen: it draws `/work/devart.webp` inside the screen rectangle only (the real bezel and base stay around it), the DOM screenshot is hidden, and the laptop is hidden once the screen covers the view; deep in it draws pixel for pixel, with a lossless crop around the target (`/work/devart-px.png`) so no JPEG blocks show. Both images are `decode()`d before the canvas may take over. (Until 2026-12-12 the handover waited for ~1.3 screen px per image px, which on a phone meant ×10: the browser scaled the 2160 px screenshot tenfold, phones dropped a frame, and the picture showed doubled mid-handover. The user saw it as a "cut" on their phone.) Reduced motion gets a single still from deep in the zoom. Both images load only when the section is near (IntersectionObserver, 150% margin). If the hero changes a lot, recapture `devart.webp` (1512×898 pt at 2160 px) and update TARGET/CROP.

**The landing** (2026-12-21): the pixel doesn't just end. After "Placed on purpose." has rested, the ice shrinks to a small square and lands as the full stop of the next heading, "Let's make something that moves." That full stop, `[data-land]` in Contact, *is* the pixel: scaled up to cover the screen and brought down to its own size, so it scrolls with the heading and can't tremble on a phone. Contact is pulled up 100lvh under the dive so it arrives during the landing, and is clipped sideways (a pixel wider than the screen made phones measure the page again). On paper the pixel turns from ice to the daylight signal colour on the way down.

### Footer
Quiet, and where the signal ends. The studio line, Index (section links) and Contact (email, socials); then a last line with the copyright, "Back to top" and, at the bottom right, the "Taking on freelance projects" status whose small ice dot is `[data-signal-end]`. The line reaches it down the right margin (the empty last column on desktop). No site list, no giant wordmark, no taglines: the user called each of those AI slop (2026-12-06/07).

### Wordmark
The outlined Outfit vectors from the brand package: six letters plus an ice dot, each its own group so they can rise, drift and lift. Solid ivory in the hero (its dot is a signal node and beats as packets pass, and it is the pixel the dive lands on). Only the nav and the hero show it; the footer no longer does.

### Shader surfaces
Raw WebGL1 full-quad shaders. Client screenshots are never distorted (the old ripple/RGB-split image shader was removed); the contact field is a slow fbm contour map in ink and deep blue with ice iso-lines. `ShaderCanvas` draws at 30 fps while idle (the field drifts too slowly for more to show) and 60 only while the cursor is on it, never at a 120/144 Hz screen's full rate; it sizes itself from a ResizeObserver, not by reading layout every frame. Shader colours are passed as token names (`uC: "--color-accent"`). The plain `<img>` always sits underneath as the fallback.

### Service demos
Each card's right column is a live demo, sized in container units so it scales with the card. A demo only runs while it can be seen: `onActive()` (src/lib/active.ts) reports false off screen and once the next stacked card has slid over it (StackCards marks that card `data-covered`).
- **Motion → KineticDemo:** "motion" stacked in five rows, solid and outlined alternately. A diagonal wave runs through Archivo's wght (180–900) and wdth (66–125) axes per letter; near the cursor the letters swell to full weight and width. The axes move in 36 fixed steps and a letter is only restyled when its step changes, at most 60 times a second: every new weight/width pair makes the browser build a font instance and reshape the letter, which is what made this card stutter (2026-12-07).
- **Full-stack → RoundTripDemo:** one change, all the way down. An ivory orders screen (four orders with Albanian names, items, totals and status pills), the API call written on the wire below it, and the Postgres `orders` table in an ink well with the SQL that ran. Clicking a status (or "New order") updates the screen optimistically, sends an ice packet down the wire, flashes the changed cell when it lands (updated_at is the visitor's real clock), and an ivory packet brings the `200 OK` / `201 Created` back up. Inserts push the oldest row out of the "latest 4" view in both panes. It plays itself while visible and untouched; pointer or focus inside pauses it.
- **Websites → BrowserDemo:** a space-black `LaptopMock` (MacBook Pro 14) with a `PhoneMock` standing in front of its right corner, both in Safari, wiping through real client sites (laptop first, then phone) while the new host decodes in the address field. Only the screen showing and the one wiping in are visible (the rest are `visibility: hidden`, so four stacked pages and twelve frosted-glass bars aren't repainted as the card moves); all screens are fetched and decoded once the card is a screen away, since hidden lazy images never load by themselves.
- **Embedded → CarrierDemo:** "devart." sent the way a radio sends it. Each character's ASCII bits are BPSK-modulated on a canvas carrier (a 1 flips the phase, the envelope dips at each flip), scrolling past an ice "now" line; the bit on air is lit in the mono row below and the character being sent lights up in the word above. The cursor adds interference.

### Laptop mock
`LaptopMock` (src/components/ui/LaptopMock.tsx) is a 14-inch MacBook Pro in space black, straight on: thin black-glass bezels with a deeper chin, the notch in a 32 pt menu bar (Safari's menus, battery, wi-fi, "Tue 9:41"), Safari's toolbar tinted to the page (traffic lights, sidebar, back/forward, centred address field with reload, share/new tab/tabs), the page, then the hinge and the base's front edge with its thumb scoop. The lid is 88% of the base's width. Units: `pt(n)` = n points of the 1512 pt display, in container units. Screens come from `laptopScreen(project)` (`/work/laptop/<slug>.webp`, the 16:10 capture at 1200 px, enough for the card's largest laptop on a 2x screen; cropped from the bottom to the 1512×898 pt web area) and reuse the phone's `bar`/`tone`. Layers are `[data-laptop-screen]`, hosts `[data-laptop-url]`. A screen can carry `content` (any React node) instead of a capture; it fills the web area, which is an inline-size container, so it can size itself in cqw. The root is `isolate`, so the menu bar, notch and sheen z-indexes stay inside and a phone placed in front of it stays in front. Every screen layer (laptop and phone) is filled with its `bar` colour, so a capture that hasn't loaded yet never shows the layer underneath.

### Phone mock
`PhoneMock` (src/components/ui/PhoneMock.tsx) is a Pro Max-class iPhone: titanium band, uniform black bezel, Dynamic Island (126×37 pt), side buttons, a 9:41 status bar tinted to the page's top colour, the page itself, the iOS 26 floating Safari bar (back, address capsule with host and reload, more) in light or dark glass, and the home indicator. Every measure is in container units (`pt(n)` = n points of the 440 pt screen), so it stays crisp at any width. Screens come from `phoneScreen(project)` in src/content/projects.ts: `/work/phone/<slug>.webp` (400 px wide, from the `/work/<slug>-m.jpg` master captured at 440×897 pt @2x with an iPhone Safari user agent), plus `bar` and `tone`. Several screens stack (first on top) so a parent can wipe between them through `[data-phone-screen]`. A `strip` screen is a four-screen scroll capture (from `phoneStrip(project)`: `/work/mstrip/<slug>.webp`) clipped under the status bar; a parent scrolls it by moving `[data-phone-strip]` (yPercent −75 is the last screen). A `defer` screen keeps its URL in `data-src` until a parent loads it. A `content` screen renders a React node under the status bar instead of a capture (an inline-size container, as on the laptop). The root is `isolate`, so its inner z-indexes stay inside and a parent can lay a shade over the whole phone. It appears in the Websites demo and the work index.

### Plans page
`/plans/` (src/app/plans, src/sections/plans, src/components/plans, copy in src/content/plans.ts) sells three plans with no prices: **Solo** (Website: built once, then a yearly maintenance fee), **Duo** (Website + Social, monthly) and **Trio** (Website + Social + Video, monthly). Each plan is the one before it plus one more thing, and the page is built on that:
- **Redesigned 2026-12-22** (user: "the plan page has a lot of text and nothing is really special. even the plans are not colored enough"): the plans are now whole panels of colour and the page says very little. Keep it that way: no paragraphs, no comparison table, no chips.
- **Plan identity** (user, 2026-12-07: "name the packs and give them identity"): each plan has a name, a colour and a mark, set in `plans` (content/plans.ts): Solo ice `#8fb8ff`, Duo lilac `#c2a6ff`, Trio mint `#7fdfb6`. As a field (`fill`: `--solo`, `--duo`, `--trio`) the colour is the same in both themes, with ink type on it (`data-tone="dark"`, ink focus ring); as text (`color`: `--plan-1..3`) it has a deeper light-theme value. This is the one exception to the One Signal Rule and stays on /plans and the ways into it (the doors, the tenth screen, the nav's three dots); the cursor stays ice. `slug(p)` is a plan's name in addresses: /plans/#duo opens at Duo.
- **Stage** (`PlansStage`): a 460svh section with one sticky screen that is one, two, then three colour panels, each with its device standing in it. At rest: the title on ink, one short line, and the panels as three steps with one, two and three strings (`Strings`; the pointer or a finger plucks them, and they play by themselves now and then). Scrolling grows Solo's step over the whole screen while the shop's MacBook rises into it with its year of maintenance (`CareLog`); a second panel pushes in with the Instagram phone (`Feed`), then a third with the reel (`ReelScreen`). The plan's name, up to a quarter of the width, lies across all of its panels, behind the devices, and its letters roll through a mask. On phones the panels stack and Duo's and Trio's names lie over the seam. The dock (ink) says which plan this is, in a line, and holds the three plan buttons and the email.
- **How the stage moves:** every position is a plain function of `t` (scroll in screens) in `render(t)`; `measure()` works out the places for the screen it's on, and one scrubbed tween drives `t`. So jumping, scrolling back and resizing always land right. Reduced motion draws the four resting scenes with no scrub. Devices wait just under the screen, visible and on their own layer, so the browser draws them before they move (drawing them in the frame they came up cost a quarter second). The area is `overflow: clip`, never `hidden`: tabbing to a waiting device would scroll it.
- **Signal lines in plan colours** (user, 2026-12-09): `<SignalLines palette={["--plan-1","--plan-2","--plan-3"]} />` gives each strand a plan colour (Solo blue, Duo violet, Trio green). `signal.emit("focus", { i, burst })` (lib/signal) brightens one plan's strands, dims the rest, tints the head and sends a burst down them: Pick emits it as the plan changes, and past it all colours shine again. The cursor lights strands in their own colour with a wider, stronger push. Pages without a palette are unchanged.
- **The hero at rest** (user, 2026-12-09: "something in the background… 3 small cards of the plans, then after a little scroll, esenca comes in") is still three plans you can press before the example shop arrives, now as the colour steps. `PlansWall` (Esenca's work drifting on a tilted plane) is gone. Concentric rings were tried and the user didn't like them.
- **The example client** is one made-up online perfume shop, Esenca (`example` in content/plans.ts), done the way a real client would get it, so visitors see real work rather than a template: `ShopSite` (promo bar, search, categories, a campaign carousel, trust line, bestsellers with ratings and prices, a "tour" where a pointer adds a product to the bag), a feed of eight post designs (new in, notes, a quote, a sale, framed, gift edit, scent of the week, collage) and a four-clip reel (push-in, notes, a 24-frame turn of the bottle, where to order). Brands and products are invented; it is labelled "Example" on the stage.
- **The bottles are 3D renders**, not stock: three.js glass with a liquid line (the tint stops at a set height and above a thick clear base), a softbox studio environment for the glass and gold reflections, contact shadows and a cyclorama backdrop. Pack shots (540×720), campaign shots (720×900), two wide banners (1440×408), a reel opener and the turn (a 6×4 sprite of 432×768 frames) live in `public/plans/esenca/`, about 170 KB in all. The renderer is in `tools/bottles/` (see its README); keep new shots in the same studio light.
- **Pick** (`#pick`, "Find yours"): the choice as a sentence to finish by tapping: "I run a small business ⇄ a larger company and I need a website + Instagram + videos." Each word that joins makes the plan one bigger; the panel floods with that plan's colour from the word touched, the giant name rolls over, and one line, the billing and an email follow. It adds Instagram once by itself until someone touches it. The size goes into every plan email (`planMail`).
- **Scope** (user, 2026-12-08): the plans are for simple websites with no back end of their own. **Bigger builds** (`Bigger`, `#bigger`) says so with two whole panels to press, cobalt "You have an app in mind." (accounts, payments, a database: planned and quoted on its own) and ivory "You’re a developer.", each its own pre-filled email (`bigger`, `biggerMail`); pointing at one fills it with ice from below.
- **Assurance** (`#safe`): four promises as four short lines of large type (`assurances`). Each line parts to let in a capsule in a plan colour that acts it out (a signature, two people talking, a key that turns, one panel becoming three) and plays again when pointed at; then the client logos linking to their live sites. **Ask** reuses the `Contact` section with its own title, lead and pre-filled email.
- **The first paint doesn't wait for scripts** (user, 2026-12-22: "it loads a little slow"). `placeSteps` (components/plans/steps.ts) works out where the title's three steps stand, and its source is also printed inline after the stage's HTML (`STEPS_SCRIPT`), so the colours are in the first paint; the entrance is CSS (globals.css, `data-enter`), never GSAP. Keep `placeSteps` free of imports. The devices' pictures are lazy and only Archivo's latin file is preloaded, so nothing competes with that first paint.
- **The ways in** (`PlansOutro`, studio page only). The studio page ends on the picture the plans page opens with, so the change of page can't be seen. Any link to /plans/: an ice ring opens from the click with ink behind it, and the plans page's whole top (the same `PlansHero`, `StepFace` and `placeSteps`) builds itself on the ink; leaves after 1.06 s. A door: it swings open, the row comes at you around its doorway, the plan's colour fills the screen; leaves after 0.88 s. `ENTER_SCRIPT` (PlansTitle.tsx) marks `<html data-enter>` before the page paints: "arrive" (already on screen, only the nav comes in), "door" (`[data-flood]` covers the screen in that colour until PlansStage stands at that plan, then shrinks into the plan's own panel) or "fresh" (a direct visit: title, words and steps rise). The plans page is fetched once the doors are a screen away, or when a link to it is pointed at, focused or pressed. Modified clicks are left alone; a back-button return (bfcache) puts the studio page back.
- Nav, Footer and Contact take props (links, home, cta; title, lead, mail) so the plans page can reuse them; a link like `/#work` from another page scrolls to its section after the intro (SmoothScroll). `PhoneMock` screens can set `app` to drop the Safari bar (for Instagram).

### Logo reveal
First visit only (`Preloader`, `src/lib/introMotion.ts`): the page's own hero wordmark builds itself, nothing is laid over it. The accent dot falls in and bounces across the empty floor with real gravity; each letter springs up where it hits, and it lands as the full stop (~2.9 s). The knock runs back through the word, then the ground slides up and the hero comes in. Coming back in the same tab gets a 0.7 s version. A scroll, a touch, a press or a key skips it; `?nointro` and reduced motion leave it out. It is CSS keyframes only (generated from the physics), so it starts with the first paint and runs while the scripts load. Keep `html { scrollbar-gutter: stable }` and `overflow: hidden` (never `clip`) for the lock, or the page shifts when the scrollbar appears.

### Two languages (2026-12-26)
- **Pages.** English at `/` and `/plans/`, Albanian at `/sq/` and `/sq/plans/`: real pages with their own titles, share cards, canonical and hreflang. `LANG_SCRIPT` (first in head) takes someone who chose Albanian, or whose browser is Albanian and who hasn't chosen, to the Albanian address before anything is painted. `tools/lang.mjs` writes `lang="sq"` into the built files.
- **Words.** Everything the site says is in `src/content`: English in `site.ts`, `projects.ts`, `services.ts`, `tools.ts`, `plans.ts` and `ui.ts`, Albanian in `sq.ts`, joined in `copy.ts`. Components read it with `useLang()`; never write a visible word in a component. A new text needs both languages (the types insist).
- **Albanian voice.** The way people here talk: "webfaqe", "paketa", the polite "ju", short sentences. No translated slogans, no clever lines. Tool names and the example shop's own page stay in English.
- **The switch** (`LangSwitch`, `src/lib/roll.ts`): the words change in place. Every text on the screen rolls over to the other language, the way a link's label does on hover, in a wave that starts at the button (0.8 s each, 0.42 s from first to last). Buttons stretch, headings make room, pictures and canvases stay, and the reader keeps their place. One View Transition, transforms only. Slow devices rest the page's other animations meanwhile; a scroll ends it at once. It is deliberately not the theme's circle.
- **Marks.** `data-words` = roll this block as one piece; `data-pill` = a box that stretches; `data-still` = leave it alone (demos, device mocks). An effect that measures words listens to `onLang`; heavy set-up goes in `afterRoll`. Never keep hold of an element that is keyed by language or by a picture's address: look it up again when measuring.
- **Pictures of the site itself** exist twice: `devart.webp` / `devart-sq.webp` (with their `-px.png` crops) and `og/home`, `og/plans` with `-sq`. Retake both when the hero changes.

## Performance
The site has to feel quick on mid-range laptops and phones, not just a fast machine (user, 2026-12-07: "glitches a little… near Motion design… and at the bottom too"). Rules:
- **On phones the page never scrolls; `#scroller` does** (layout.tsx, globals.css). Mobile browsers slide their toolbars only when the page itself scrolls, and that resize made everything sized to the screen jump; no meta tag or CSS can lock the toolbar. The box stops 1px short of the bottom so Chrome/Brave don't treat it as the page ("implicit root scroller"). Read and set the scroll position only through lib/scroll.ts (`scrollTop()`, `scrollToY()`, `scrollSource()`); SmoothScroll hands the box to `ScrollTrigger.defaults({ scroller })` in a layout effect, as an element (a selector would resolve inside each component's scope). Lenis runs only with a mouse/trackpad. Locks: `lockScroll()`. `overscroll-behavior: none`: no bounce past the top or bottom (user, 2026-12-07).
- **Only what's visible runs.** Loops pause off screen and under a covering stack card (`onActive`, src/lib/active.ts).
- **No per-frame layout reads.** Measure with ResizeObserver or on change (cursor label size, shader size); the cursor re-checks what's under it at most ten times a second while scrolling.
- **Cap decorative loops at 60 fps** (30 when idle for the contact field) so 120/144 Hz screens don't double the work; scroll-linked drawing (signal lines, dive) stays at the display rate.
- **Images at the size they're shown.** Device screens in the Websites card are 1200/400 px WebP, not the 2160/880 masters; previews are WebP images moved by transforms, never video.
- **A frame-budget watchdog** (src/lib/quality.ts, started by SmoothScroll): if the average frame stays over ~24 ms (under ~42 fps) for two seconds, or the device reports ≤2 GB memory, `quality.low` switches on for the visit: canvases drop to 1x, the contact field renders at 60% size and 30 fps, demos update at 30 fps, and the hero work wall holds still. A machine that keeps up never sees it.
- Measure with a headless Chromium on the real GPU (`--use-angle=d3d11 --enable-gpu`) and CDP CPU throttling at 4x; first-time raster as each service card slides in (~50–100 ms on an integrated GPU at 2x) is the remaining known cost.
- **Observers use the scroller as root.** On phones the page scrolls inside `#scroller`, and an IntersectionObserver against the viewport can't see past that box's clip, so a "load when near" margin never fires early. Pass `root: scroller()` (src/lib/scroll.ts; null on desktop, which means the viewport) whenever an observer has a rootMargin.

## Do's and Don'ts

### Do:
- **Do** keep ice to the signal: packets, dots, the live word, focus and hover.
- **Do** keep the signal's light small (packets and a modest head tint), never a large bloom.
- **Do** keep the cursor immediate: the dot is set straight to the pointer each move; only the corner brackets trail (0.15–0.21s, staggered per corner).
- **Do** set all type in Archivo and use the wdth axis for emphasis (104–108 on headings). The example shop's pages are the one exception.
- **Do** show client logos in one colour through `ClientLogo`, as a way into the work.
- **Do** start reveals with expo-out (cubic-bezier(0.16, 1, 0.3, 1)) behind line masks, and swap changing words with the hex scramble.
- **Do** build technical-looking demos from real data and the brand's own material (the carrier demo transmits the actual ASCII bits of "devart.").
- **Do** honour reduced motion: skip the logo reveal, let the language change at once, keep native scroll, drop scrubbed and shader motion.

- **Do** keep the focus ring on everything focusable: 2px, 4px out, following the control's own corners, colour from `--focus` (ice by default, deep ice on ivory and white panels). Inside something that clips, use a negative offset. A ring drawn inside a control sits on the control's own fill, so it needs 3:1 against that: a dark button on a white panel takes `data-tone="dark"` and `[--focus:var(--color-accent)]`. Focus must also be seen: tabbing into the /plans shop goes to the website plan, holds the tour at the bestsellers and fades the maintenance card that covers two of the buttons.
- **Do** keep button labels on one line (`button` is nowrap by default); a button that is a whole card says `whitespace-normal`.
- **Do** fade overlapping shapes as one group (opacity on the parent), or make them meet without overlapping.
- **Do** say urgency in words; colour only backs it up.
- **Do** keep every animation above 24 fps, also in low quality.

### Don't:
- **Don't** use the devart. brand symbol anywhere. The wordmark text is the whole identity.
- **Don't** typeset "devart." in a font. Always use the Wordmark component.
- **Don't** name the day-job employer or show its logo.
- **Don't** add eyebrows or kickers above headings, or numbered section labels. Readouts that measure something real (the dive's zoom) are the only numbers.
- **Don't** add drop shadows to cards or dim them with CSS filters. Use the recede treatment.
- **Don't** introduce a second accent colour.
- **Don't** build dashboard-widget demos: plotted curves on axes, constellation scatter plots, stat readouts in boxes. The user rejected the easing graph and the 16-QAM plot as AI slop. Demos are type, real signal or real screenshots.
- **Don't** draw a generic phone or a browser window floating on its own. Device frames are `LaptopMock` (MacBook Pro) and `PhoneMock` (Pro Max-class iPhone), both in Safari and fed real captures; the user rejected the plain browser frame with a phone overlapping it.

## Search and sharing (2026-12-12)

All of it lives in `src/lib/seo.ts` and is built from the content files, so copy changes carry through.

- **Address:** `site.url` (content/site.ts) is the live address, `https://artkelmendi.github.io/devart-v4`; on a real domain set `NEXT_PUBLIC_SITE_URL` in the deploy workflow (no trailing slash). Canonicals, social cards, the sitemap and the structured data all follow it.
- **Per page:** `PAGES.home` and `PAGES.plans` hold each page's title (~55–60 characters), description (~150) and social card; `pageMeta()` turns one into the canonical, Open Graph and X card.
- **Social cards:** `public/og/home.png` and `public/og/plans.png`, 1200×630 captures of the real pages' first screen (dark theme, intro skipped). Re-capture them when the hero changes.
- **Structured data (JSON-LD):** home has WebSite, Organization (devart.), Person (Art), WebPage and an ItemList of the work sites; plans has a breadcrumb and an OfferCatalog of Solo/Duo/Trio as Services, without prices (there are none).
- **Generated files:** `sitemap.xml`, `robots.txt`, `manifest.webmanifest` and `llms.txt` (a plain summary for AI search). Under the GitHub Pages sub-path crawlers ignore this robots.txt (only a domain's root one counts), so the sitemap is submitted in Search Console; `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` adds the verification tag.
- **Icons:** the "d." favicon (`icon.svg`, the wordmark's first letter and dot, not the brand symbol) as PNGs: apple-touch-icon 180, icon 192/512 and a maskable 512 with extra padding.
- **404:** `app/not-found.tsx` (GitHub Pages serves it as 404.html), noindex, linking back to both pages.
