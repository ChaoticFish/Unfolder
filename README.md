# Unfolder

**A lightweight hero accordion module for Joomla 5.4+ and Joomla 6.**
By Chaotic Fish Design · Version 1.1.1 · GPL-2.0-or-later

Unfolder replaces a scrolling hero banner with 1–7 panels that unfold on hover or click. Each panel can carry an image, a background video (media library file, direct URL, YouTube or Vimeo), a headline, short text and up to two buttons. It works with any template and does not rely on UIkit, Bootstrap, jQuery or any other framework.

> **Live demo included.** The source zip (`mod_unfolder-1.1.1-source.zip`) contains `demo/unfolder-demo.html`, and the same file is published beside the download. Try every option before installing. See [Demo](#demo).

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
9. [Linking to a panel](#linking-to-a-panel)
10. [Tracking panel opens](#tracking-panel-opens)
11. [Accessibility](#accessibility)
12. [Performance](#performance)
13. [Theming](#theming)
14. [Template overrides](#template-overrides)
15. [Troubleshooting](#troubleshooting)
16. [Compatibility notes](#compatibility-notes)
17. [Known limitations](#known-limitations)
18. [Roadmap](#roadmap)
19. [File structure](#file-structure)
20. [Changelog](#changelog)
21. [License and credits](#license-and-credits)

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
- **Loop a section** of a video with **Loop From** / **Loop Until** times.
- **Pause/play button** on every video panel. Videos and auto-rotation also pause by themselves while the hero is scrolled out of view or the tab is hidden.
- **Data Saver respected:** visitors with Data Saver on see the image until they press play.
- **Optional sound** for media-library, direct-URL and YouTube videos, with WebVTT captions for files and YouTube's own captions for YouTube.
- **Mobile images:** an optional portrait crop per panel (and for the cover) used below the mobile breakpoint.
- **Scheduling:** show-from and show-until dates per panel, checked on the server.
- **Image shading, text position and animation speed** controls, with per-panel overrides for shading and text position.
- **Visual focus point:** click a thumbnail to choose the part of an image that stays in view when it's cropped.
- **ShrinkRay srcset:** when the ShrinkRay plugin has made smaller WebP copies, each browser downloads the size it needs.
- **Swipe-row dots** under the mobile swipe row show where you are, and can be tapped.
- **Duplicate** button on each panel row in the admin.
- **Works without JavaScript and in print:** panels stack with their text and buttons, and print as a plain list with each button's link.
- **Links to a panel:** `page#stables` opens the panel named *stables*.
- **Analytics hook:** `unfolder:open` and `unfolder:close` events for Matomo, GA or anything else.
- **Custom CSS** field for per-module tweaks.
- **Accessible by default:** real buttons, keyboard navigation, focus handling, reduced-motion support and a pause control for auto-rotation.
- **Small:** about 3 KB of CSS and 4 KB of JavaScript, gzipped. Assets load once per page, however many Unfolder modules it has.
- **Themeable** through CSS custom properties, and fully overridable from your template.

## Requirements

| | Minimum |
|---|---|
| Joomla | 5.4 or 6.x |
| PHP | 8.2 |
| Browsers | Current Chrome, Edge, Firefox and Safari. Container query units (2023+) are used for YouTube/Vimeo sizing. |

Unfolder does **not** need the *Behaviour - Backward Compatibility* plugins. You can switch them off.

The installer checks these minimums and stops with a plain message if the server or site is too old. It also checks that every file in the zip arrived intact, so a download that was unpacked and repacked (some browsers and hosts do this) is refused before anything is copied. If you see *"This copy of the Unfolder zip is incomplete"*, download the zip again and install it as it is.

## Demo

`unfolder-demo.html` is a single-file demo that runs **the exact CSS and JavaScript shipped in the module**. It is in the source zip (`demo/unfolder-demo.html`) and published beside the download. It is not in the install zip, so it never reaches your site.

The demo bar lets you switch:

- the starting state (all equal or one open)
- the number of panels (1–7)
- hover or click
- the mobile layout
- the open width slider
- auto-rotation

The demo is a made-up open-air film night. *Garden* is a direct MP4 file with captions set to always show, *Film* is YouTube with a sound button, *Cast* is Vimeo (always silent), and the other panels use linear and radial gradient backgrounds. *Film* and *Cast* each loop a 20-second section, and *Stars* has its own text position and shading.

**YouTube needs a web server.** If you open the demo straight from your drive (`file://`), YouTube shows *Error 153* because the browser sends no referrer. Serve the folder instead:

```
cd demo
py -m http.server 8000
```

Then open `http://localhost:8000/unfolder-demo.html`. On macOS or Linux, use `python3 -m http.server 8000`, or with Node use `npx serve -l 8000`.

## Installation

1. In Joomla administrator go to **System → Install → Extensions**.
2. Upload `mod_unfolder-1.1.1.zip` as it is (don't unpack it first).
3. Go to **Content → Site Modules → New → Unfolder**.

The installer copies the module to `modules/mod_unfolder` and its assets to `media/mod_unfolder`.

**Updates:** from 1.1.0, Unfolder is listed on the Chaotic Fish Design update server, so new versions appear in **System → Update → Extensions** like any other extension. Sites on 1.0.x need to install 1.1.0 by hand once; after that, updates arrive automatically.

## Quick start

1. Create an **Unfolder** module and give it a title. The title becomes the hero's accessible name for screen readers, so keep it meaningful even if you hide it with *Show Title: Hide*.
2. On the **Panels** tab, add 1–7 panels. Each needs at least a **Label**; add an image, a title, text and buttons as you like.
3. On **Behaviour**, choose the starting state. For *All equal*, pick a **Cover Image** (if you leave it empty, the first panel's image is used).
4. Assign the module to a position and menu items, set **Show Title** to *Hide*, and save.

**Working with several panels:** each panel row has a header showing its number and label. Click it to collapse or expand the row, or use **Collapse all / Expand all**. Collapsed rows show teal pills for **Hidden** (Show This Panel is off), **Scheduled** (a Show From or Show Until date is set) and **Video** (a video source is chosen), so you can check every panel's state without opening it.

**Row headers:** each header is a tinted bar across the row; click anywhere on it to fold the row away or open it again. A folded row shows a small thumbnail: the panel image, else YouTube's own frame for a YouTube panel, else the gradient.

**Duplicate:** the **Duplicate** button at the right of each header adds a copy of that panel straight after it, with every field filled in. A Link Name gets a number so it stays unique (`film` → `film-2`, then `film-3`). Change the label as you like. At 7 panels it shows a warning instead.

**Tip:** for a homepage hero where this is the page's main heading, set **Appearance → Title Heading Level** to **H1**.

## Settings reference

### Panels tab (per panel)

| Field | Notes |
|---|---|
| Show This Panel | Hide a panel without deleting it, e.g. for seasonal content. |
| Show From / Show Until | Optional schedule. Leave empty for no limit. Checked on the server, so hidden panels never reach the page. If page caching is on, changes appear when the cache refreshes. |
| Label | **Required.** The short name on the column and on the collapsed strip. Keep it to one or two words, especially with 6–7 panels. |
| Link Name | Optional, e.g. `stables`. A link ending in `#stables` opens this panel (see [Linking to a panel](#linking-to-a-panel)). Letters, numbers and dashes; must be unique on the page. |
| Kicker | Small line above the title, e.g. "Restaurant". |
| Title | Headline shown when the panel is open. Defaults to the label. |
| Text | Short supporting text. Allowed: bold, italic, links and line breaks; everything else is stripped. |
| Image | Background image. It is also used as the video poster. |
| Mobile Image | Optional portrait crop used below the mobile breakpoint. If the panel has no main image, the mobile image is used everywhere. |
| Decorative Image / Alt Text | Mark the image as decorative when it adds no information; otherwise describe it. |
| Image Focus Point | Which part of the image stays visible when it is cropped into a narrow strip or the open panel. **Click the thumbnail** to choose a spot (saved as e.g. `30% 70%`), or type a position: `30% 70%`, or a named one such as `center` or `left top`. **Centre** resets it. Panels saved in 1.0 keep their named position. Under the picker, **crop previews** show the image as an open panel, a closed strip and on a phone, with the panel's shading and a sample title at its Text Position. They use your Appearance and Mobile settings on a 1440 × 900 screen. |
| Own Image Shading / Image Shading | Off. Turn on to give this panel its own shading (0–150%) instead of **Appearance → Image Shading**, e.g. for one much brighter image. |
| Text Position | *Use module setting* (default), *Bottom left*, *Bottom centre* or *Centre*, for this panel only. On mobile, text always sits at the bottom. |
| Background Gradient | Linear or radial; start, end and optional middle colour; angle for linear (0 = bottom to top, 90 = left to right, 180 = top to bottom). Fills the panel when there is no image or video, and shows behind the image while it loads. |
| Video Source | None, Media library file, Direct file URL, YouTube or Vimeo. See [Video sources](#video-sources). |
| Allow Sound | Media library, direct URL and YouTube videos. Adds a speaker button to the open panel. Vimeo background videos are always silent. |
| Show YouTube Captions | YouTube only. Turns on YouTube's own captions (if the video has them), shown inside the video frame. |
| Captions File (.vtt) | WebVTT captions for media library and URL videos. See [Sound and captions](#sound-and-captions). |
| Loop From / Loop Until | Optional. Play only part of the video, over and over: seconds (`90`) or minutes:seconds (`1:30`). Leave both empty for the whole video. Only From: plays from there to the end, then back to From. Only Until: plays from the start to there. A line underneath says what will play. **Media library and URL videos** get a small player: pause where you want, then **Set Loop From here** or **Set Loop Until here**, and **Play the loop** to check it. **YouTube and Vimeo** get a link that opens the video at Loop From. See [Loop a section](#loop-a-section). |
| Button 1 / Button 2 | Text plus a menu item or URL, with an optional new tab. Button 1 uses the accent style and Button 2 the outline style. A button with empty text is hidden. |

### Behaviour tab

| Field | Default | Notes |
|---|---|---|
| Starting State | All equal | *All equal* or *One panel open*. |
| Initially Open Panel | 1 | For *One panel open*. |
| Switching Between Panels | Click | How visitors move between panels once one is open. *Click* switches only when a strip is clicked; *Hover* switches as the mouse moves over a strip. Opening a panel from the equal columns is always a click, so the layout doesn't jump as the mouse passes over it. |
| Auto-rotate (seconds) | 0 (off) | For *One panel open* only. Pauses on hover or focus and while the hero is off-screen, stops when a visitor clicks, and is disabled for visitors who prefer reduced motion. A pause/play button appears automatically. |
| Respect Data Saver | Yes | Visitors with Data Saver on (Chrome on Android, some other browsers, or the `prefers-reduced-data` setting) get no background video until they press play; the panel shows its image or gradient meanwhile. |
| Cover Image / Cover Focus Point | — | For *All equal*. Spans all columns while nothing is open. Click the cover thumbnail to set its focus point, as for panel images. |
| Cover Image (Mobile) | — | Optional portrait cover used below the mobile breakpoint. |
| Cover Gradient | Off | Same options as the panel gradient. If there is no cover image or cover gradient, the cover uses the first panel's image, then the first panel's gradient. |

### Appearance tab

| Field | Default | Notes |
|---|---|---|
| Open Panel Width | 70% | Share of the hero taken by the open panel. The closed strips split the rest equally. |
| Minimum Strip Width | 56 px | Strips never get narrower than this; it takes priority over the open width. With 7 panels at 85%, for example, the open panel settles at about 72%. |
| Image Shading | 100% | How dark the shading over images and videos is (0–150%). Lower it for dark images; raise it for bright ones so white text stays readable. A panel can override it (**Own Image Shading**). |
| Text Position | Bottom left | *Bottom left*, *Bottom centre* or *Centre*. A panel can override it. On mobile, text always sits at the bottom. |
| Animation Speed | Normal | *Snappy* (0.4 s), *Normal* (0.6 s) or *Relaxed* (0.9 s). |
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
| Mobile Layout | Stacked | *Stacked* shows bars that expand on tap. *Swipe row* shows full cards that snap into place, with position dots underneath that can be tapped; it has no equal-columns state and starts on panel 1. |
| Mobile Breakpoint | 768 px | Below this width the mobile layout is used. |
| Mobile Open Height | 72% | Height of the open panel as a percentage of the screen height. |

### Images tab

| Field | Default | Notes |
|---|---|---|
| ShrinkRay srcset | Yes | When the ShrinkRay plugin has made smaller WebP copies of a panel or cover image, Unfolder lists them in `srcset` with a matching `sizes`, so phones download a phone-sized file. Images with no copies are output exactly as before, so leaving this on costs nothing. |
| Only These Widths | (empty) | Empty uses every copy ShrinkRay made. Or list widths, e.g. `640, 1280, 1920`. |
| ShrinkRay Output Folder | `images/_sized` | Change only if you changed ShrinkRay's output folder. |

How copies are found: ShrinkRay saves `images/<folders>/photo.jpg` as `<output folder>/<folders>/photo--<width>.webp`. Unfolder lists that folder (once per page) and uses every `photo--<width>.webp` it finds. The original is added as the largest size when it is wider than every copy. Only images inside `images/` are converted, the same rule ShrinkRay uses. `sizes` is `100vw` below the mobile breakpoint and the **Open Panel Width** above it.

### Advanced tab

The standard Joomla **Layout** (for alternative layouts or overrides) and **Module Class**. The module class is added to the Unfolder element itself, so you can target one instance in CSS (see [Theming](#theming)).

**Custom CSS** is loaded after the module's own styles, so it wins without `!important`. Target the module with `#unf` plus its module ID (e.g. `#unf87`) or with the Module Class. The `<` character is stripped from this field, so it can never close the style block and inject markup, whatever the editing user's Text Filter permissions.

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

## Loop a section

**Loop From** and **Loop Until** play part of a video over and over, e.g. the best 20 seconds of a long clip.

- **Media library and direct-URL files** jump back to Loop From when they reach Loop Until (or the end).
- **YouTube** gets `start` and `end` in its player address, and Unfolder also listens to the player's time reports and jumps back to Loop From when the section ends. **This is a guess that needs testing on your video:** YouTube's API may report the time too seldom for an exact cut, so expect up to about a second of overrun.
- **Vimeo** starts at Loop From (`#t=` in the player address), and Unfolder jumps back using the player's `timeupdate` messages. **Also a guess to test:** Vimeo's background player may not send time updates on every plan.

If the jump-back doesn't work for an embed, the video still starts at Loop From and loops the whole video from there (YouTube) or from the start (Vimeo).

## Sound and captions

Every video panel has a **pause/play button** in the bottom-right corner of the open panel. A panel the visitor paused stays paused when they come back to it. For visitors who prefer reduced motion, videos don't start by themselves; the button shows *Play* instead. The same goes for visitors with Data Saver on (see **Respect Data Saver**), except the video doesn't even download until they press play.

When the hero is scrolled completely out of view, or the browser tab is hidden, the open panel's video pauses and carries on when it's back. This isn't a visitor pause, so the button keeps showing *Pause*, and sound stays on if it was on.

**Sound** is available for **media library**, **direct URL** and **YouTube** videos. Vimeo's background mode is always silent. For YouTube, captions come from YouTube itself (**Show YouTube Captions**); the VTT options below apply to file videos.

- **Allow Sound** adds a speaker button to the bottom-right of the open panel. Clicking it unmutes; closing or switching panels mutes again, so only one panel ever plays audio. Browsers permit this because the unmute is a direct click.
- **Captions File (.vtt)** takes a path relative to the Joomla root, without a leading slash (e.g. `files/captions/trail.vtt`), or an HTTPS URL. Unfolder renders it as `/files/captions/trail.vtt`, adding the subfolder automatically if Joomla is installed in one. A path that starts with `/` is used from the domain root as-is.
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

- **Where to keep them:** a dedicated folder such as `files/captions/` works well. To manage it from the admin, add `files` as a directory in **System → Plugins → Filesystem - Local**; it then appears in the Media Manager.
- **Uploading:** if the Media Manager refuses `.vtt` files, add `vtt` to Legal Extensions and `text/vtt` to Legal MIME Types in **Media → Options**. Otherwise upload by FTP.
- **Correct MIME type:** the server must send `.vtt` files as `text/vtt`. Most Apache hosts do; if captions never appear, check this first, and if needed add `AddType text/vtt .vtt` to `.htaccess`.
- **Captions on another domain:** both the VTT file *and* the video must send CORS headers (`Access-Control-Allow-Origin`). Unfolder switches the video to CORS mode automatically when the captions are cross-origin, and a video host without CORS will then refuse to play. The simplest setup is to keep the captions on your own site.

**Accessibility note:** once a video can be heard, speech in it should be captioned (WCAG 1.2.2). If a panel allows sound and the video contains speech, add a VTT file.

## Linking to a panel

Give a panel a **Link Name** (e.g. `stables`) and any link ending in `#stables` opens that panel, from another page, a menu item, or a button elsewhere on the same page:

```html
<a href="/about#stables">Meet the horses</a>
```

The panel also gets `id="stables"`, so the browser scrolls to the hero when the page loads. Opening a panel by clicking doesn't change the address bar, so there's no back-button clutter. Link names must be unique on the page; if two panels share one, only the first keeps it.

## Tracking panel opens

Unfolder doesn't include any tracking itself. Instead, it fires two browser events that your existing analytics can listen for:

| Event | When |
|---|---|
| `unfolder:open` | A panel opens |
| `unfolder:close` | A panel closes back to equal columns |

Each event's `detail` holds `id` (the module element's ID, e.g. `unf87`), `index` (0-based), `label` (the panel label) and `source`, which says what triggered it: `click`, `hover`, `keyboard`, `auto` (rotation), `swipe`, `dot` (a swipe-row dot), `link` (a `#name` link) or `close`. The panel that is open when the page loads doesn't fire an event, so page views don't inflate the counts.

Matomo, e.g. in a Custom module or your template's custom code:

```html
<script>
document.addEventListener('unfolder:open', function (e) {
  window._paq && _paq.push(['trackEvent', 'Unfolder', 'Open', e.detail.label]);
});
</script>
```

Google Analytics 4:

```html
<script>
document.addEventListener('unfolder:open', function (e) {
  window.gtag && gtag('event', 'unfolder_open', { panel: e.detail.label, source: e.detail.source });
});
</script>
```

To ignore auto-rotation, check `e.detail.source !== 'auto'`.

## Accessibility

- **Keyboard and screen readers:**
  - Every panel opens from a real `<button>` with `aria-expanded` and `aria-controls`.
  - Content areas are labelled regions.
  - Links inside closed panels can't be tabbed into (`inert`).
- **Keyboard shortcuts:** ←/→ (or ↑/↓) move between panels, Home and End jump to the first or last panel, and Escape closes an open panel in *All equal* mode. Focus returns to the panel's tab when it closes.
- **Reduced motion:** transitions are removed, videos don't autoplay, and auto-rotation is disabled for visitors who have reduced motion turned on.
- **Auto-rotation** has a visible pause/play button, as WCAG 2.2.2 requires for content that moves on its own for more than five seconds.
- **Headings:** only one H1 is ever output (see *Title Heading Level*).
- **Every video has a pause/play button** (WCAG 2.2.2). Background videos are hidden from assistive technology; the pause and sound buttons have clear, translatable labels that change with their state.
- **Swipe-row dots** are real buttons (24 × 24 px targets, WCAG 2.5.8) named after their panel, e.g. *Film (3 of 4)*; the current one has `aria-current`.
- **No JavaScript:** panels stack, with every title, text and button visible and reachable.
- **Print:** titles, text and buttons print as a plain list, with each button's link written after it.
- **Admin focus picker:** the thumbnail is a mouse shortcut; the same value can be typed into the box beside it, so keyboard and screen reader users aren't left out.

## Performance

- CSS and JS are registered through Joomla's Web Asset Manager as `mod_unfolder.style` and `mod_unfolder.script`. They load once per page and `defer` so they don't block rendering. Unminified sources ship alongside the minified files for easy reading and debugging.
- The cover image (in *All equal* mode) or the initially open panel's image loads with high priority. The other panel images load lazily.
- Width and height are output from the Media Manager when available, to prevent layout shift.
- Videos and embeds cost nothing until their panel is opened, pause while the hero is off-screen, and wait for the play button when Data Saver is on.
- With ShrinkRay copies, images get `srcset` and `sizes`, so phones don't download desktop-sized files.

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
| `--unf-overlay` | `1` | Image shading multiplier (0–1.5) |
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

All classes use the `unf-` prefix (`.unf-panel`, `.unf-tab`, `.unf-content`, `.unf-dots`, …). State classes are `is-active`, `is-rest`, `is-mobile`, `is-sound` and `is-playing`.

**Changed in 1.1.0:** the text-position classes (`unf--content-center`, `unf--content-bottom-center`) are now on each `.unf-panel`, not on the `.unf` element, so a panel can have its own position. If your custom CSS used `.unf.unf--content-center …`, change it to `.unf .unf--content-center …`. Per-panel shading is an inline `--unf-overlay` on the panel.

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

**A scheduled panel doesn't appear or disappear on time.** Dates are entered in your user timezone and stored in UTC. If Joomla's page cache or a host cache is on, the change appears when the cached page expires.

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
- Needs PHP 8.2 or later. The installer script itself is written in old PHP syntax, so it can still run on an old server and explain why it won't install.
- **Recommended test setup:** Joomla 5.4 with *Behaviour - Backward Compatibility* switched **off**, plus a Joomla 6 site.

## Known limitations

- **Without JavaScript, panels don't unfold.** They stack instead, each showing its image, title, text and buttons. Videos don't play.
- **Vimeo videos are always silent.** Vimeo's background player forces mute. Use a media library file, direct URL or YouTube if a panel needs sound.
- **YouTube may briefly show its logo or title** when a video starts. That is YouTube's player, not something a site can fully hide.
- **The collapsible panel rows and Duplicate button in the admin** enhance Joomla's own repeatable subform. If a future Joomla release changes that form's markup, the rows may simply stop collapsing or the copy button may not appear; the panel fields themselves keep working.
- **Duplicate** copies field values by name. Checked on Joomla 6.2 with text, lists, switches, dates, sliders, images and video.
- **Loop sections for YouTube and Vimeo** depend on each player's messages; see [Loop a section](#loop-a-section).

## Roadmap

- **Articles source:** build panels from Joomla articles (by category, tag or featured), with full access control. Only articles the current visitor may view are shown, which means checking:
  - the article's access level
  - the category's access level and published state
  - the article's published state and publish-up/down dates
  - the article's language

  Caching will be keyed per access level so one visitor's view is never served to another. The panel format was designed for this, so the layout, CSS and JS need no changes.
- **Sound for Vimeo:** would mean switching from Vimeo's background player to its normal player; needs testing.
- **Tide Table source:** panels from upcoming events.
- **"Watch the full video"** button that opens the panel's video in Reel Fishy.

## File structure

```
mod_unfolder-1.1.1.zip               Install zip
├── mod_unfolder.xml                 Manifest (with the CFD update server)
├── script.php                       Install checks: PHP 8.2, Joomla 5.4, complete zip
├── services/provider.php            Service provider
├── src/
│   ├── Dispatcher/Dispatcher.php    Gathers panels + settings for the layout
│   ├── Helper/UnfolderHelper.php    Normalises panels, validates URLs, srcset, builds settings
│   └── Field/
│       ├── AdminAssets.php          Loads the edit-screen script and styles once
│       ├── UnfolderrangeField.php   Slider with live value readout (admin)
│       ├── UnfolderfocusField.php   Focus point picker and crop previews (admin)
│       └── UnfolderloopField.php    Loop helper under Loop From / Until (admin)
├── tmpl/default.php                 Layout (override-friendly)
├── forms/panel.xml                  Panel fields (subform)
├── language/en-GB/                  mod_unfolder.ini, mod_unfolder.sys.ini
├── media/                           → installed to media/mod_unfolder/
│   ├── joomla.asset.json            Web Asset Manager registry
│   ├── css/unfolder.css, unfolder-admin.css (+ .min)
│   └── js/unfolder.js, unfolder-admin.js (+ .min)
├── README.md                        This file (not installed)
└── LICENSE.txt                      GNU GPL v2

mod_unfolder-1.1.1-source.zip        Everything above, plus:
├── build.py                         Checks, minifies, refreshes the demo, builds both zips, releases
└── demo/unfolder-demo.html          Standalone demo (also published beside the download)
```

## Changelog

### 1.1.1 (2026-11)
- **Admin row headers:** a tinted bar across each panel row, so it's clear the whole header folds the row away; the text no longer sits in the middle on Joomla 6.
- **Duplicate** moved into the header bar, with a visible label. On Joomla 6 the copy button sat over the first field.
- **Duplicate** numbers the Link Name of the copy (`film-2`, `film-3`…), so two panels never share one.
- **Thumbnails** in folded rows: the panel image, else the YouTube frame, else the gradient.
- **Crop previews** under the focus point picker: open panel, strip and phone, with the panel's shading and text position.
- **Loop helper:** a summary of what will play, a small player with **Set Loop From here** / **Set Loop Until here** / **Play the loop** for file videos, and a link to check YouTube and Vimeo at Loop From.

### 1.1.0 (2026-11)
- **Updates:** listed on the Chaotic Fish Design update server, so future versions appear in **System → Update → Extensions**. Sites on 1.0.x install this version by hand once.
- **Install checks:** the installer refuses PHP below 8.2 or Joomla below 5.4 with a plain message, and refuses a zip with missing or changed files. PHP minimum raised from 8.1 to 8.2.
- **Off-screen pause:** videos and auto-rotation pause while the hero is scrolled out of view or the tab is hidden, and carry on when it's back.
- **Respect Data Saver** (Behaviour, on by default): with Data Saver on, videos don't download until the visitor presses play.
- **Loop From / Loop Until** per panel, to play only part of a video. Files loop exactly; YouTube and Vimeo are a guess that needs testing (see [Loop a section](#loop-a-section)).
- **Per-panel Image Shading and Text Position**, overriding the module settings for one panel.
- **Visual focus point picker:** click the image thumbnail to set Image Focus Point and Cover Focus Point. Typed and named positions still work; 1.0 settings are kept.
- **ShrinkRay srcset** (new Images tab): uses ShrinkRay's WebP copies in `srcset` and `sizes` when they exist.
- **Swipe-row dots** under the mobile swipe row, tappable, with an analytics `source` of `dot`.
- **Admin: Duplicate** button on each panel row.
- **No JavaScript:** panels stack with their text and buttons visible, instead of being unreachable.
- **Print:** the hero prints as a list of titles, text and buttons with their links.
- **Admin script and styles** moved from inline code into `media/mod_unfolder` files (asset `mod_unfolder.admin`).
- **Theming change:** text-position classes are now on each panel (see [Theming](#theming)).
- **Packaging:** `build.py` checks versions and CSS order, minifies, and builds a deterministic install zip and a source zip. The demo is no longer in the install zip; it's in the source zip and beside the download.

### 1.0.1 (2026-11)
- **Admin:** collapsed panel rows show teal status pills for **Hidden**, **Scheduled** and **Video**, updating as you edit.
- **Admin:** row headers follow the admin template's colours, so they work in dark mode; the expand arrow matches the other CFD extensions and stops animating for reduced motion.
- **Fix:** in the equal-columns view, panels whose kickers wrapped to different numbers of lines had their titles out of line. Kickers now sit at the top, so titles and ⊕ icons always line up (mobile layouts unchanged).
- **Help text:** the Video Source description no longer says videos are always silent, and mentions the pause button and Allow Sound.
- **Demo:** new "Meadow Nights" content that matches its videos, with each of the first four panels showing a different option (gradient only, MP4 with captions, YouTube with sound, silent Vimeo).
- **README:** demo video credits now name *Big Buck Bunny* and its licence.

### 1.0.0 (2026-09)
First stable release. Tested on Joomla 5.4 and Joomla 6, in T4 and Cassiopeia, with two instances on one page, and checked with A11ytoolbar and Lighthouse.
- Hover, press and sound-on styles for the pause, sound and rotation buttons (disabled for reduced motion).
- Everything from the 0.1.x pre-releases below.

### Pre-releases

#### 0.1.5
- **Pause/play button** on every video panel (media library, direct URL, YouTube and Vimeo), meeting WCAG 2.2.2. A paused panel stays paused when the visitor returns to it; with reduced motion, videos wait for the play button.
- **Sound for YouTube** via **Allow Sound**, plus **Show YouTube Captions**.
- **Admin:** panel rows can collapse and expand, with *Collapse all* / *Expand all*. Each row's header shows its number and label, updating as you type. Rows with validation errors open automatically.
- Sound and pause buttons now announce their state through changing labels rather than `aria-pressed`.

#### 0.1.4
- **Image Shading** slider (0–150%).
- **Mobile Image** per panel and **Cover Image (Mobile)**, served below the mobile breakpoint via `<picture>`.
- **Show From / Show Until** scheduling per panel, checked on the server.
- **Text Position:** bottom left, bottom centre or centre.
- **Link Name:** links ending in `#name` open that panel.
- **Analytics events:** `unfolder:open` and `unfolder:close`, with the panel label and what triggered the change.
- **Animation Speed:** snappy, normal or relaxed.
- **Custom CSS** field (the `<` character is stripped for safety).
- Fix: the open panel's text box could be wider than the panel at narrow open widths (e.g. 50%), clipping the right edge of the text. It now sizes to the panel's actual open width.

#### 0.1.3
- **Gradient backgrounds** for panels and the cover: linear or radial, start/end colours plus an optional middle colour, and an angle. Colours are validated as hex values before output.
- Cover fallback order: cover image, cover gradient, first panel image, first panel gradient.

#### 0.1.2
- Fix: the **Switching Between Panels** setting was ignored on sites where a Bootstrap 4→5 compatibility script renamed `data-trigger` to `data-bs-trigger`.
- All Unfolder data attributes now use a `data-unf-` prefix (e.g. `data-unf-trigger`, `data-unf-src`), so Bootstrap shims and lazy-load scripts can't claim them. If you made a template override in 0.1.0 or 0.1.1, update its attribute names.

#### 0.1.1
- "Desktop Trigger" renamed **Switching Between Panels** (Click / Hover), now defaulting to **Click**. Existing modules keep their saved setting.
- JavaScript now treats a missing trigger value as click instead of hover.

#### 0.1.0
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

The demo's MP4 panel uses a CC0 sample video from MDN. Its YouTube and Vimeo panels embed *Big Buck Bunny* (© 2008 Blender Foundation, www.bigbuckbunny.org), licensed CC BY 3.0. The demo is not copied to your site when you install the module.
