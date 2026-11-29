# Unfolder

**A lightweight hero accordion module for Joomla 5.4+ and Joomla 6.**
By Chaotic Fish Design · Version 0.1.3 · GPL-2.0-or-later

Unfolder replaces a scrolling hero banner with 1–7 panels that unfold on hover or click. Each panel can carry an image, a background video (media library file, direct URL, YouTube or Vimeo), a headline, short text and up to two buttons. It works with any template and does not rely on UIkit, Bootstrap, jQuery or any other framework.

> **Live demo included.** Open `demo/unfolder-demo.html` from this package to try every option before installing. See [Demo](#demo).

---

## Contents

1. [Features](#features)
2. [Requirements](#requirements)
3. [Demo](#demo)
4. [Installation](#installation)
5. [Quick start](#quick-start)
6. [Settings reference](#settings-reference)
7. [Video sources](#video-sources)
8. [Sound and captions](#sound-and-captions)
9. [Accessibility](#accessibility)
10. [Performance](#performance)
11. [Theming](#theming)
12. [Template overrides](#template-overrides)
13. [Troubleshooting](#troubleshooting)
14. [Compatibility notes](#compatibility-notes)
15. [Roadmap](#roadmap)
16. [File structure](#file-structure)
17. [Changelog](#changelog)
18. [License and credits](#license-and-credits)

---

## Features

- **1–7 panels** with two starting states:
  - **All equal:** equal columns over a shared cover image. Visitors click a column to open it; the × button or Escape returns to equal columns.
  - **One panel open:** a chosen panel starts expanded, with optional auto-rotation.
- **Adjustable open width:** the open panel's share of the hero (50–85%) plus a minimum strip width, both set with sliders.
- **Click or hover** to switch between open panels on desktop (click by default). Touch devices always use tap.
- **Mobile layouts:** stacked bars that expand on tap, or a swipe row of full cards. The breakpoint is configurable.
- **Gradient backgrounds** for any panel and for the cover: linear or radial, 2–3 colours, any angle. They fill panels that have no image and double as placeholders while images load.
- **Background video** from the media library, a direct HTTPS file URL, YouTube or Vimeo, loaded only when its panel first opens.
- **Optional sound and WebVTT captions** for media-library and direct-URL videos.
- **Accessible by default:** real buttons, keyboard navigation, focus handling, reduced-motion support and a pause control for auto-rotation.
- **Small:** about 2.4 KB of CSS and 2.6 KB of JavaScript, gzipped. Assets load once per page, however many Unfolder modules it has.
- **Themeable** through CSS custom properties, and fully overridable from your template.

## Requirements

| | Minimum |
|---|---|
| Joomla | 5.4 or 6.x |
| PHP | 8.1 (Joomla 6 itself requires a newer PHP) |
| Browsers | Current Chrome, Edge, Firefox and Safari. Container query units (2023+) are used for YouTube/Vimeo sizing. |

Unfolder does **not** need the *Behaviour - Backward Compatibility* plugins. You can switch them off.

## Demo

The package contains `demo/unfolder-demo.html`, a single-file demo that runs **the exact CSS and JavaScript shipped in the module**. The installer does not copy it to your site; it is for evaluation only.

The demo bar lets you switch:

- the starting state (all equal or one open)
- the number of panels (1–7)
- hover or click
- the mobile layout
- the open width slider
- auto-rotation

In the demo, *Trails* has sound and captions (click the speaker button), *Kitchen* uses YouTube and *Stables* uses Vimeo.

**YouTube needs a web server.** If you open the demo straight from your drive (`file://`), YouTube shows *Error 153* because the browser sends no referrer. Serve the folder instead:

```
cd demo
py -m http.server 8000
```

Then open `http://localhost:8000/unfolder-demo.html`. On macOS or Linux, use `python3 -m http.server 8000`, or with Node use `npx serve -l 8000`.

## Installation

1. In Joomla administrator go to **System → Install → Extensions**.
2. Upload `mod_unfolder-0.1.3.zip`.
3. Go to **Content → Site Modules → New → Unfolder**.

The installer copies the module to `modules/mod_unfolder` and its assets to `media/mod_unfolder`.

## Quick start

1. Create an **Unfolder** module and give it a title. The title becomes the hero's accessible name for screen readers, so keep it meaningful even if you hide it with *Show Title: Hide*.
2. On the **Panels** tab, add 1–7 panels. Each needs at least a **Label**; add an image, a title, text and buttons as you like.
3. On **Behaviour**, choose the starting state. For *All equal*, pick a **Cover Image** (if you leave it empty, the first panel's image is used).
4. Assign the module to a position and menu items, set **Show Title** to *Hide*, and save.

**Tip:** for a homepage hero where this is the page's main heading, set **Appearance → Title Heading Level** to **H1**.

## Settings reference

### Panels tab (per panel)

| Field | Notes |
|---|---|
| Show This Panel | Hide a panel without deleting it, e.g. for seasonal content. |
| Label | **Required.** The short name on the column and on the collapsed strip. Keep it to one or two words, especially with 6–7 panels. |
| Kicker | Small line above the title, e.g. "Restaurant". |
| Title | Headline shown when the panel is open. Defaults to the label. |
| Text | Short supporting text. Allowed: bold, italic, links and line breaks; everything else is stripped. |
| Image | Background image. It is also used as the video poster. |
| Decorative Image / Alt Text | Mark the image as decorative when it adds no information; otherwise describe it. |
| Image Focus Point | Which part of the image stays visible when it is cropped into a narrow strip or the open panel. |
| Background Gradient | Linear or radial; start, end and optional middle colour; angle for linear (0 = bottom to top, 90 = left to right, 180 = top to bottom). Fills the panel when there is no image or video, and shows behind the image while it loads. |
| Video Source | None, Media library file, Direct file URL, YouTube or Vimeo. See [Video sources](#video-sources). |
| Allow Sound | Media library and URL videos only. Adds a speaker button to the open panel. |
| Captions File (.vtt) | WebVTT captions for media library and URL videos. See [Sound and captions](#sound-and-captions). |
| Button 1 / Button 2 | Text plus a menu item or URL, with an optional new tab. Button 1 uses the accent style and Button 2 the outline style. A button with empty text is hidden. |

### Behaviour tab

| Field | Default | Notes |
|---|---|---|
| Starting State | All equal | *All equal* or *One panel open*. |
| Initially Open Panel | 1 | For *One panel open*. |
| Switching Between Panels | Click | How visitors move between panels once one is open. *Click* switches only when a strip is clicked; *Hover* switches as the mouse moves over a strip. Opening a panel from the equal columns is always a click, so the layout doesn't jump as the mouse passes over it. |
| Auto-rotate (seconds) | 0 (off) | For *One panel open* only. Pauses on hover or focus, stops when a visitor clicks, and is disabled for visitors who prefer reduced motion. A pause/play button appears automatically. |
| Cover Image / Cover Focus Point | — | For *All equal*. Spans all columns while nothing is open. |
| Cover Gradient | Off | Same options as the panel gradient. If there is no cover image or cover gradient, the cover uses the first panel's image, then the first panel's gradient. |

### Appearance tab

| Field | Default | Notes |
|---|---|---|
| Open Panel Width | 70% | Share of the hero taken by the open panel. The closed strips split the rest equally. |
| Minimum Strip Width | 56 px | Strips never get narrower than this; it takes priority over the open width. With 7 panels at 85%, for example, the open panel settles at about 72%. |
| Height | 88% | Percentage of the screen height (`svh`, which accounts for mobile browser toolbars). |
| Maximum Height | 760 px | 0 means no cap. |
| Accent Colour | #f2c14e | Buttons, focus rings and the rotation progress bar. |
| Text Colour | #ffffff | |
| Label Style | Uppercase | *Uppercase* or *As typed*. |
| Title Weight | Light | Light, Regular, Semi-bold or Bold. |
| Title Heading Level | H2 | With **H1**, only the first panel uses H1 and the rest use H2, so the page never has several H1s. |
| Corner Radius | 0 px | |

### Mobile tab

| Field | Default | Notes |
|---|---|---|
| Mobile Layout | Stacked | *Stacked* shows bars that expand on tap. *Swipe row* shows full cards that snap into place; it has no equal-columns state and starts on panel 1. |
| Mobile Breakpoint | 768 px | Below this width the mobile layout is used. |
| Mobile Open Height | 72% | Height of the open panel as a percentage of the screen height. |

### Advanced tab

The standard Joomla **Layout** (for alternative layouts or overrides) and **Module Class**. The module class is added to the Unfolder element itself, so you can target one instance in CSS (see [Theming](#theming)).

## Video sources

Every video plays as a **silent background loop**. It starts loading only when its panel is first opened, pauses when the panel closes, and never loads for visitors who have turned on reduced motion (they see the panel image instead).

| Source | What to enter | Notes |
|---|---|---|
| Media library file | Pick an MP4 or WebM | The media field's allowed video extensions must include your format (**Media → Options**). |
| Direct file URL | `https://…/video.mp4` | Must be **HTTPS**, because browsers block `http://` media on `https://` sites; non-HTTPS URLs are ignored. It must link to the file itself, not to a page containing a video. You are using the host's bandwidth, and if the file moves, the panel falls back to its image. |
| YouTube | Any YouTube link | `watch?v=`, `youtu.be/`, `/shorts/`, `/embed/` and bare 11-character IDs all work. Uses the privacy-enhanced `youtube-nocookie.com` domain. |
| Vimeo | Any Vimeo link | Handles `vimeo.com/ID`, private `vimeo.com/ID/HASH`, `player.vimeo.com/video/ID?h=HASH` and showcase links (`…/showcase/…?video=ID`). The do-not-track flag is set. |

YouTube and Vimeo videos are scaled to cover the panel without black bars, and they don't intercept clicks.

**Vimeo background mode:** Unfolder uses Vimeo's `background=1` player. Vimeo may limit this mode to paid accounts. If a Vimeo panel shows player controls instead of a clean loop, check the video owner's plan.

**Content-Security-Policy:** if your site sends a CSP header (e.g. through *System - HTTP Headers*), allow the video hosts in the relevant directives:

- `frame-src` for `https://www.youtube-nocookie.com` and `https://player.vimeo.com`
- `media-src` for any direct-URL hosts

## Sound and captions

Available for **media library** and **direct URL** videos. Sound for YouTube and Vimeo is planned for a later version (see [Roadmap](#roadmap)).

- **Allow Sound** adds a speaker button to the bottom-right of the open panel. Clicking it unmutes; closing or switching panels mutes again, so only one panel ever plays audio. Browsers permit this because the unmute is a direct click.
- **Captions File (.vtt)** takes a site-relative path (e.g. `media/captions/trail.vtt`) or an HTTPS URL.
- **Show Captions:**
  - *When sound is on* (default) shows captions only while the visitor has sound enabled.
  - *Always* shows them whenever the video plays.

Captions appear in Unfolder's own caption box at the top of the panel, not in the browser's default position, which would sit on top of the title and buttons. The cues still come from the VTT file through the browser's standard text-track API.

A minimal VTT file:

```
WEBVTT

00:00.000 --> 00:03.000
Morning on the east trail.

00:03.000 --> 00:06.500
The flowers open first.
```

**Caption file requirements:**

- **Media Manager:** if you upload `.vtt` files through the Media Manager and they're refused, add `vtt` to the allowed extensions and `text/vtt` to the allowed MIME types in **Media → Options**. Otherwise upload by FTP.
- **Correct MIME type:** the server must send `.vtt` files as `text/vtt`. Most do; if captions never appear, check this first.
- **Captions on another domain:** both the VTT file *and* the video must send CORS headers (`Access-Control-Allow-Origin`). Unfolder switches the video to CORS mode automatically when the captions are cross-origin, and a video host without CORS will then refuse to play. The simplest setup is to keep the captions on your own site.

**Accessibility note:** once a video can be heard, speech in it should be captioned (WCAG 1.2.2). If a panel allows sound and the video contains speech, add a VTT file.

## Accessibility

- **Keyboard and screen readers:**
  - Every panel opens from a real `<button>` with `aria-expanded` and `aria-controls`.
  - Content areas are labelled regions.
  - Links inside closed panels can't be tabbed into (`inert`).
- **Keyboard shortcuts:** ←/→ (or ↑/↓) move between panels, Home and End jump to the first or last panel, and Escape closes an open panel in *All equal* mode. Focus returns to the panel's tab when it closes.
- **Reduced motion:** transitions are removed, videos don't autoplay, and auto-rotation is disabled for visitors who have reduced motion turned on.
- **Auto-rotation** has a visible pause/play button, as WCAG 2.2.2 requires for content that moves on its own for more than five seconds.
- **Headings:** only one H1 is ever output (see *Title Heading Level*).
- **Background videos** are hidden from assistive technology; the sound button has a clear, translatable label.

## Performance

- CSS and JS are registered through Joomla's Web Asset Manager as `mod_unfolder.style` and `mod_unfolder.script`. They load once per page and `defer` so they don't block rendering. Unminified sources ship alongside the minified files for easy reading and debugging.
- The cover image (in *All equal* mode) or the initially open panel's image loads with high priority. The other panel images load lazily.
- Width and height are output from the Media Manager when available, to prevent layout shift.
- Videos and embeds cost nothing until their panel is opened.

The module makes no database queries of its own, so Joomla module caching isn't needed.

## Theming

Everything visual is a CSS custom property on the `.unf` element. The module settings write the main ones inline; set others (or override these) from your template's `user.css`. Use the **Module Class** to target a single instance:

```css
.unf.my-hero{--unf-accent:#34c9a0;--unf-title-font:"Fraunces",serif}
```

| Property | Default | Purpose |
|---|---|---|
| `--unf-accent` | `#f2c14e` | Buttons, focus rings, progress bar |
| `--unf-text` | `#fff` | Text colour |
| `--unf-bg-base` | `#222` | Background behind images |
| `--unf-height` | `min(88svh,760px)` | Desktop height |
| `--unf-open` | `.7` | Open panel share (0.5–0.85) |
| `--unf-strip-min` | `3.5rem` | Minimum strip width |
| `--unf-duration` | `.6s` | Open/close speed |
| `--unf-ease` | `cubic-bezier(.65,0,.35,1)` | Open/close easing |
| `--unf-title-font` | `inherit` | Title font; inherits the site font by default |
| `--unf-title-weight` | `300` | Title weight |
| `--unf-label-case` | `uppercase` | Label and kicker case |
| `--unf-radius` | `0` | Corner radius |
| `--unf-tab` | `4.25rem` | Collapsed bar height on mobile (stacked) |
| `--unf-mobile-open` | `72svh` | Open panel height on mobile |
| `--unf-mobile-rest` | `9rem` | Bar height in the equal state on mobile |
| `--unf-interval` | `6000ms` | Auto-rotate interval (set from the module) |

All classes use the `unf-` prefix (`.unf-panel`, `.unf-tab`, `.unf-content`, …). State classes are `is-active`, `is-rest`, `is-mobile`, `is-sound` and `is-playing`.

For a JavaScript hook, `window.Unfolder.init(element)` initialises an Unfolder element added to the page after load (e.g. by AJAX). Elements present at page load initialise automatically.

## Template overrides

Copy `modules/mod_unfolder/tmpl/default.php` to:

```
templates/YOUR_TEMPLATE/html/mod_unfolder/default.php
```

The layout receives `$panels` (a normalised list; see `UnfolderHelper::buildPanel()` for the shape) and `$settings`. Keep the `unf-` class names and `data-unf-*` attributes if you want the bundled JavaScript to keep working.

## Troubleshooting

**YouTube shows "Error 153: Video player configuration error".**
YouTube requires the embedding page to send a referrer. Unfolder's iframe already uses `referrerpolicy="strict-origin-when-cross-origin"` (YouTube's recommendation). If you still see the error, something else is removing the referrer:

- **Local file:** the page was opened from `file://`. Use a web server.
- **Joomla HTTP Headers:** *System - HTTP Headers* has Referrer-Policy set to `no-referrer` or `same-origin`. Change it to `strict-origin-when-cross-origin`.
- **Meta tag:** a template or plugin adds `<meta name="referrer" content="no-referrer">`.
- **Browser extensions:** a privacy extension or ad blocker is stripping referrers. Test in a private window.

**A Vimeo panel shows controls instead of a clean loop.** See *Vimeo background mode* under [Video sources](#video-sources).

**A direct-URL video doesn't play.** Check that the URL is HTTPS and opens the raw MP4/WebM file in a browser tab. Then check your CSP `media-src`.

**Captions never appear.**

- Confirm the VTT URL opens in a browser and is served as `text/vtt`.
- If *Show Captions* is *When sound is on*, click the speaker button first.
- Captions on another domain need CORS headers on both the VTT file and the video.

**Panels switch on hover when set to Click (or the reverse).** In the browser's DevTools, inspect the `<section class="unf …">` element and find `data-unf-trigger` on the `<section class="unf …">` element. If it doesn't match your setting, a cached copy is being served: clear Joomla's cache (**System → Clear Cache**) and your browser cache. Opening from the equal columns is always a click by design.

**Settings seem to be ignored.** All of Unfolder's attributes are prefixed `data-unf-*` so that other scripts leave them alone. Before 0.1.2 they weren't: a Bootstrap 4→5 compatibility script renamed `data-trigger` to `data-bs-trigger`, so the module never received its trigger setting. If a setting still doesn't take effect, inspect the section element and check that its `data-unf-*` attributes match your settings.

**Labels wrap in the equal columns.** Shorten the labels, or reduce the panel count. 3–5 panels work best.

**Everything is unstyled.** Make sure your template renders `<jdoc:include type="styles" />` and `<jdoc:include type="scripts" />`, which Web Asset Manager output needs.

## Compatibility notes

- Built on Joomla's namespaced module structure (service provider, Dispatcher, Helper) with no legacy `J*` class aliases, so it doesn't depend on the backward-compatibility plugins removed in Joomla 6.
- PHP code avoids syntax newer than PHP 8.1.
- **Recommended test setup:** Joomla 5.4 with *Behaviour - Backward Compatibility* switched **off**, plus a Joomla 6 site.

## Roadmap

- **Articles source:** build panels from Joomla articles (by category, tag or featured), with full access control. Only articles the current visitor may view are shown, which means checking:
  - the article's access level
  - the category's access level and published state
  - the article's published state and publish-up/down dates
  - the article's language

  Caching will be keyed per access level so one visitor's view is never served to another. The panel format was designed for this, so the layout, CSS and JS need no changes.
- **Sound for YouTube and Vimeo:** needs testing, as Vimeo's background mode forces the video muted.

## File structure

```
mod_unfolder-0.1.3.zip
├── mod_unfolder.xml              Manifest
├── services/provider.php         Service provider
├── src/
│   ├── Dispatcher/Dispatcher.php Gathers panels + settings for the layout
│   ├── Helper/UnfolderHelper.php Normalises panels, validates URLs, builds settings
│   └── Field/UnfolderrangeField.php  Slider with live value readout (admin)
├── tmpl/default.php              Layout (override-friendly)
├── forms/panel.xml               Panel fields (subform)
├── language/en-GB/               mod_unfolder.ini, mod_unfolder.sys.ini
├── media/                        → installed to media/mod_unfolder/
│   ├── joomla.asset.json         Web Asset Manager registry
│   ├── css/unfolder.css (+ .min)
│   └── js/unfolder.js (+ .min)
├── demo/unfolder-demo.html       Standalone demo (not installed)
├── README.md                     This file (not installed)
└── LICENSE.txt                   GNU GPL v2
```

## Changelog

### 0.1.3 (2026-09)
- **Gradient backgrounds** for panels and the cover: linear or radial, start/end colours plus an optional middle colour, and an angle. Colours are validated as hex values before output.
- Cover fallback order: cover image, cover gradient, first panel image, first panel gradient.

### 0.1.2 (2026-09)
- Fix: the **Switching Between Panels** setting was ignored on sites where a Bootstrap 4→5 compatibility script renamed `data-trigger` to `data-bs-trigger`.
- All Unfolder data attributes now use a `data-unf-` prefix (e.g. `data-unf-trigger`, `data-unf-src`), so Bootstrap shims and lazy-load scripts can't claim them. If you made a template override in 0.1.0 or 0.1.1, update its attribute names.

### 0.1.1 (2026-09)
- "Desktop Trigger" renamed **Switching Between Panels** (Click / Hover), now defaulting to **Click**. Existing modules keep their saved setting.
- JavaScript now treats a missing trigger value as click instead of hover.

### 0.1.0 (2026-09)
- First release.
- 1–7 panels with *All equal* and *One panel open* starting states.
- Open width and minimum strip width sliders.
- Hover or click trigger; stacked or swipe mobile layouts.
- Background video from the media library, a direct HTTPS URL, YouTube or Vimeo.
- Sound toggle and WebVTT captions for media-library and URL videos.
- Auto-rotation with a pause control (*One panel open* mode).
- Accessibility: keyboard navigation, focus handling, reduced motion, single H1.
- Standalone demo included.

## License and credits

Copyright © 2026 Chaotic Fish Design.
Released under the GNU General Public License version 2 or later; see `LICENSE.txt`.

The demo uses a CC0 sample video from MDN and public test videos on YouTube and Vimeo.
