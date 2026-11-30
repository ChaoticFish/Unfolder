# Unfolder 1.1.1 — test checklist

Install over 1.1.0, either through **System → Update → Extensions** or by uploading `mod_unfolder-1.1.1.zip`. Test in light and dark mode.

## Row headers
- [ ] Each panel row has a tinted header bar. The text starts at the left, and clicking anywhere on the bar folds or opens the row.
- [ ] Folded rows show a thumbnail:
  - [ ] panel with an image: the image
  - [ ] YouTube panel with no image: YouTube's frame
  - [ ] gradient-only panel: the gradient
  - [ ] panel with none of these: no thumbnail
- [ ] Open rows hide the thumbnail.
- [ ] Keyboard: Tab reaches each header and its Duplicate button; Enter or Space folds the row.

## Duplicate
- [ ] The **Duplicate** button sits at the right of the header bar and doesn't overlap any field, folded or open.
- [ ] Duplicating a panel with Link Name `film` gives `film-2`. Duplicating it again gives `film-3`.
- [ ] Save works with no "duplicate link name" problem.
- [ ] A panel with an empty Link Name copies with an empty one.
- [ ] At 7 panels, the warning shows.

## Focus point previews
- [ ] Under the picker, three small frames (Open panel, Strip, Phone) show the crop and move with the focus dot.
- [ ] Turning on **Own Image Shading** and moving its slider darkens or lightens the previews.
- [ ] Changing **Text Position** moves the sample title.
- [ ] Changing **Appearance → Open Panel Width** or the number of panels changes the frame widths after you click back into the row.
- [ ] Cover Focus Point shows Cover and Phone frames.

## Loop helper
- [ ] The line under Loop Until says e.g. "Plays 0:02 to 0:05, over and over".
  - [ ] With no times, it says "Plays the whole video".
  - [ ] With Until before From, it shows a red warning.
- [ ] Media library or URL video: a small player appears.
  - [ ] Pause it, then **Set Loop From here** fills e.g. `0:03.4`.
  - [ ] **Set Loop Until here** works the same way.
  - [ ] **Play the loop** repeats only that section; **Stop the loop** ends it.
- [ ] YouTube: the link opens YouTube in a new tab at Loop From. Vimeo: the same.
- [ ] Save, then check the front end loops the same section.
