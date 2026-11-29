# Unfolder 1.1.0 — test checklist

Test on **Joomla 5.4** (Behaviour - Backward Compatibility off) and **Joomla 6**, in T4 and Cassiopeia. Check pages in light and dark mode where the template has both.

## Install and update
- [ ] On a 1.0.1 site, install `mod_unfolder-1.1.0.zip` over it. Existing modules keep all their settings, including Image Focus Point and Cover Focus Point.
- [ ] **System → Update → Update Sites** lists "Chaotic Fish Design" for Unfolder.
- [ ] Unpack the zip, delete one file, re-zip it and install: it's refused with *"This copy of the Unfolder zip is incomplete…"*, and nothing changes.
- [ ] *(If you have one)* a PHP 8.1 test site: install is refused with the PHP message.
- [ ] After uploading to jDownloads, the downloaded file's SHA-256 matches `updates/mod_unfolder.xml`.

## Admin
- [ ] Open an Unfolder module: no console errors, rows collapse as before, Collapse all / Expand all work.
- [ ] **Duplicate** (copy icon beside + and −): the copy appears straight after, expanded, label focused, with **every** field copied. Check especially:
  - [ ] the image preview *(this is a guess)*
  - [ ] colour swatches *(this is a guess)*
  - [ ] Button menu items *(this is a guess)*
  - [ ] Show From dates
- [ ] Save after duplicating: the copy saves, and its focus point and dates are kept.
- [ ] At 7 panels, Duplicate shows a warning and adds nothing.
- [ ] **Focus picker**, panel image: the thumbnail appears once an image is chosen (also right after picking a new one). A click moves the dot and fills e.g. `32.5% 60%`; **Centre** resets it. Typing `left top` moves the dot.
- [ ] **Focus picker**, cover (Behaviour tab, All equal): same as above.
- [ ] Save, then check the front end crops the image at that spot.
- [ ] Per-panel **Own Image Shading** and **Text Position** save and show correctly.
- [ ] **Loop From / Loop Until** fields appear for every video source.
- [ ] **Images tab:** the note and three settings appear.
- [ ] Admin in dark mode: picker, pills and buttons readable.

## Front end
- [ ] **Loop, file video** (Loop From 0:05, Loop Until 0:12): it plays 5–12 s over and over.
- [ ] **Loop, YouTube** (e.g. 1:00 to 1:20) *(this is a guess)*: it starts at 1:00 and jumps back around 1:20. Note how far it overruns.
- [ ] **Loop, Vimeo** (e.g. 2:00 to 2:20) *(this is a guess)*: starts at 2:00; note whether it jumps back.
- [ ] **Off-screen pause:** open a video panel and scroll the hero fully out of view, then back. The video pauses, then carries on. Sound stays on if it was on. Auto-rotate also waits.
- [ ] **Data Saver:** Chrome on Android with Lite mode/Data Saver, or DevTools → Network conditions, or the Chrome flag for `prefers-reduced-data`. Videos don't load; the Play button loads and plays them. With **Respect Data Saver** set to No, they autoplay as before.
- [ ] **Per-panel overrides:** a panel with its own Text Position and shading looks different from the others, on desktop and on mobile (mobile text stays at the bottom).
- [ ] **ShrinkRay:** for an image with ShrinkRay copies, DevTools shows `srcset`/`sizes` on the `<img>`, and on a phone width the Network tab loads a `--640`-type WebP. An image without copies has no `srcset`.
- [ ] **Swipe-row dots** (Mobile Layout: Swipe row, phone width):
  - [ ] the dots follow swiping
  - [ ] tapping one moves to that panel
  - [ ] a screen reader announces e.g. "Film (3 of 4)", with the current dot marked
- [ ] **No JavaScript** (DevTools → Disable JavaScript): panels stack with title, text and buttons visible; the buttons work.
- [ ] **Print preview:** titles, text and buttons as a list, with the links written out; no images or controls.
- [ ] Two Unfolder modules on one page still work independently.
- [ ] Lighthouse accessibility and A11ytoolbar checks, light and dark.

## Package
- [ ] The install zip has no `demo/` or `docs/`. The source zip has `build.py` and `demo/`.
- [ ] `unfolder-demo.html` runs from a web server, and the Film panel's loop matches what you saw on the site.
