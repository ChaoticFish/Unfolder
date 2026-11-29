/*! Unfolder v1.1.0 admin | (C) 2026 Chaotic Fish Design | GPL-2.0-or-later */
/* Edit screen only: slider readouts, collapsible panel rows, Duplicate, and the focus point picker. */
(function () {
  'use strict';

  function t(key, fallback) {
    var s = window.Joomla && Joomla.Text ? Joomla.Text._('MOD_UNFOLDER_ADMIN_' + key) : '';
    return s && s !== 'MOD_UNFOLDER_ADMIN_' + key ? s : fallback;
  }

  /* ---------- Slider readout ---------- */

  document.addEventListener('input', function (e) {
    var i = e.target;
    if (!i.closest || !i.closest('.unf-range') || i.type !== 'range') return;
    var o = i.closest('.unf-range').querySelector('output');
    if (o) o.textContent = i.value + (o.getAttribute('data-unit') || '');
  });

  /* ---------- Panel rows: collapsible headers and Duplicate ---------- */

  var bound = new WeakSet();

  function rows(sf) {
    return Array.prototype.filter.call(sf.querySelectorAll('.subform-repeatable-group'), function (r) { return r.closest('joomla-field-subform') === sf; });
  }
  function head(r) {
    for (var i = 0; i < r.children.length; i++) { if (r.children[i].classList.contains('unf-admin-head')) return r.children[i]; }
    return null;
  }
  function setCollapsed(r, c) {
    r.classList.toggle('unf-collapsed', c);
    var h = head(r);
    if (h) h.setAttribute('aria-expanded', String(!c));
  }
  function field(r, name) { return r.querySelector('[name$="[' + name + ']"]'); }
  function status(r) {
    var pills = [];
    var pub = r.querySelector('input[name$="[published]"]:checked');
    if (pub && pub.value === '0') pills.push(t('HIDDEN', 'Hidden'));
    var up = field(r, 'publish_up'), down = field(r, 'publish_down');
    if ((up && up.value.trim()) || (down && down.value.trim())) pills.push(t('SCHEDULED', 'Scheduled'));
    var vid = field(r, 'video_source');
    if (vid && vid.value && vid.value !== 'none') pills.push(t('VIDEO', 'Video'));
    return pills;
  }

  // The part of a field name after the row's own key: jform[params][panels][panels3][label] -> [label]
  function suffix(el, r) {
    var n = el.getAttribute('name') || '';
    var base = r.getAttribute('data-group') || '';
    var at = base ? n.indexOf('[' + base + ']') : -1;
    return at >= 0 ? n.slice(at + base.length + 2) : n.replace(/^.*?\[panels\]\[[^\]]+\]/, '');
  }

  function fire(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Copies every value from one row to another, matching fields by name.
  // A guess for some field types (media preview, colour swatch, menu item list): checked in a live admin.
  function copyRow(from, to) {
    var map = {};
    from.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (el) {
      var k = suffix(el, from);
      if (el.type === 'radio' || el.type === 'checkbox') { if (el.checked) map[k + '=' + el.value] = true; return; }
      map[k] = { value: el.value, alt: el.getAttribute('data-alt-value') };
    });
    to.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (el) {
      var k = suffix(el, to);
      if (el.type === 'radio' || el.type === 'checkbox') {
        var on = !!map[k + '=' + el.value];
        if (el.checked !== on) { el.checked = on; fire(el); }
        return;
      }
      var v = map[k];
      if (!v || el.type === 'file') return;
      el.value = v.value;
      // Media field: refresh its preview. (Its setValue() needs the media dialog's state, so it isn't used.)
      var media = el.closest('joomla-field-media');
      if (media) {
        media.validatedUrl = v.value; // skips its URL check for a value that was already valid
        try { if (typeof media.updatePreview === 'function') media.updatePreview(); } catch (e) { /* preview only */ }
      }
      if (v.alt !== null) el.setAttribute('data-alt-value', v.alt); // calendar fields submit this one
      fire(el);
    });
  }

  function duplicate(sf, r) {
    if (typeof sf.addRow !== 'function') return;
    var max = parseInt(sf.getAttribute('maximum'), 10) || 0;
    if (max && rows(sf).length >= max) {
      if (window.Joomla && Joomla.renderMessages) Joomla.renderMessages({ warning: [t('DUPLICATE_FULL', 'Can’t duplicate: that is the most panels this module allows.')] });
      return;
    }
    var copy = sf.addRow(r);
    if (!copy) return;
    copyRow(r, copy);
    setCollapsed(copy, false);
    var label = field(copy, 'label');
    if (label) label.focus();
  }

  function addDuplicate(sf, r) {
    if (r.querySelector('.unf-dup')) return;
    var add = r.querySelector('.group-add');
    if (!add || !add.parentNode) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'unf-dup btn btn-sm btn-secondary';
    b.title = t('DUPLICATE', 'Duplicate this panel');
    b.setAttribute('aria-label', b.title);
    b.innerHTML = '<span class="icon-copy" aria-hidden="true"></span>';
    b.addEventListener('click', function () { duplicate(sf, r); });
    add.parentNode.insertBefore(b, add.nextSibling);
  }

  function refresh(sf) {
    rows(sf).forEach(function (r, i) {
      var h = head(r);
      if (h && !bound.has(h)) { h.remove(); h = null; } // a cloned header has no click handler
      var d = r.querySelector('.unf-dup');
      if (d && !bound.has(d)) { d.remove(); } // nor does a cloned Duplicate button
      if (!h) {
        h = document.createElement('button');
        h.type = 'button';
        h.className = 'unf-admin-head btn btn-link';
        h.setAttribute('aria-expanded', 'true');
        h.addEventListener('click', function () { setCollapsed(r, !r.classList.contains('unf-collapsed')); });
        bound.add(h);
        r.insertBefore(h, r.firstChild);
        var update = function () { refresh(sf); };
        r.addEventListener('input', update);
        r.addEventListener('change', update);
      }
      addDuplicate(sf, r);
      var nd = r.querySelector('.unf-dup');
      if (nd) bound.add(nd);
      var label = field(r, 'label');
      var name = label && label.value.trim() ? label.value.trim() : t('UNTITLED', '(no label yet)');
      var title = t('PANEL', 'Panel') + ' ' + (i + 1) + ' · ' + name;
      var pills = status(r);
      var key = title + '|' + pills.join('|');
      if (h.dataset.key !== key) {
        h.dataset.key = key;
        h.textContent = '';
        var s = document.createElement('span');
        s.textContent = title;
        h.appendChild(s);
        pills.forEach(function (p) {
          var pill = document.createElement('span');
          pill.className = 'unf-admin-pill';
          pill.textContent = p;
          h.appendChild(pill);
        });
      }
      if (r.classList.contains('unf-collapsed') && r.querySelector('.invalid,[aria-invalid="true"]')) setCollapsed(r, false);
    });
  }

  function initRows(sf) {
    if (sf.dataset.unfAdmin) return;
    sf.dataset.unfAdmin = '1';
    var bar = document.createElement('div');
    bar.className = 'unf-admin-bar';
    [['COLLAPSE_ALL', 'Collapse all', true], ['EXPAND_ALL', 'Expand all', false]].forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-sm btn-outline-secondary';
      b.textContent = t(a[0], a[1]);
      b.addEventListener('click', function () { rows(sf).forEach(function (r) { setCollapsed(r, a[2]); }); });
      bar.appendChild(b);
    });
    sf.parentNode.insertBefore(bar, sf);
    refresh(sf);
    var all = rows(sf);
    if (all.length > 1) all.forEach(function (r) { setCollapsed(r, true); });
    var timer;
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(function () { refresh(sf); focusAll(); }, 50); })
      .observe(sf, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-invalid'] });
    document.addEventListener('invalid', function (e) {
      var r = e.target.closest && e.target.closest('.subform-repeatable-group');
      if (r && sf.contains(r)) setCollapsed(r, false);
    }, true);
  }

  /* ---------- Focus point picker ---------- */

  var NAMED = { left: 0, center: 50, right: 100, top: 0, bottom: 100 };

  // "x% y%" or a named position -> [x, y] in percent.
  function parse(v) {
    v = (v || '').trim().toLowerCase();
    var m = /^(\d{1,3}(?:\.\d)?)%\s+(\d{1,3}(?:\.\d)?)%$/.exec(v);
    if (m) return [Math.min(100, +m[1]), Math.min(100, +m[2])];
    var x = 50, y = 50;
    v.split(/\s+/).forEach(function (w) {
      if (w === 'left' || w === 'right') x = NAMED[w];
      if (w === 'top' || w === 'bottom') y = NAMED[w];
    });
    return [x, y];
  }

  function sourceOf(box) {
    var scope = box.closest('.subform-repeatable-group') || box.closest('form') || document;
    return scope.querySelector('[name$="[' + box.getAttribute('data-source') + ']"]');
  }

  function imageUrl(value, root) {
    var path = (value || '').split('#')[0].trim();
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path)) return path;
    return root.replace(/\/?$/, '/') + path.replace(/^\//, '');
  }

  function draw(box) {
    var input = box.querySelector('.unf-focus-input');
    // New panel rows get new input ids from Joomla; keep the hint and list ids matching.
    var hint = box.querySelector('.unf-focus-hint');
    var list = box.querySelector('datalist');
    if (hint && hint.id !== input.id + '_hint') { hint.id = input.id + '_hint'; input.setAttribute('aria-describedby', hint.id); }
    if (list && list.id !== input.id + '_named') { list.id = input.id + '_named'; input.setAttribute('list', list.id); }
    var pad = box.querySelector('.unf-focus-pad');
    var img = pad.querySelector('img');
    var none = box.querySelector('.unf-focus-none');
    var src = sourceOf(box);
    var url = imageUrl(src ? src.value : '', box.getAttribute('data-root') || '/');
    if (img.getAttribute('src') !== url) { if (url) img.src = url; else img.removeAttribute('src'); }
    pad.hidden = !url;
    none.hidden = !!url;
    var p = parse(input.value);
    pad.style.setProperty('--x', p[0] + '%');
    pad.style.setProperty('--y', p[1] + '%');
  }

  function focusAll() { document.querySelectorAll('.unf-focus').forEach(draw); }

  document.addEventListener('click', function (e) {
    var pad = e.target.closest && e.target.closest('.unf-focus-pad');
    if (pad) {
      var box = pad.closest('.unf-focus');
      var r = pad.querySelector('img').getBoundingClientRect(); // the picture itself, not the frame's border
      if (!r.width || !r.height) return;
      var round = function (n) { return Math.round(Math.max(0, Math.min(100, n)) * 10) / 10; };
      var input = box.querySelector('.unf-focus-input');
      input.value = round((e.clientX - r.left) / r.width * 100) + '% ' + round((e.clientY - r.top) / r.height * 100) + '%';
      fire(input);
      draw(box);
      return;
    }
    var reset = e.target.closest && e.target.closest('.unf-focus-reset');
    if (reset) {
      var b = reset.closest('.unf-focus');
      var i = b.querySelector('.unf-focus-input');
      i.value = 'center';
      fire(i);
      draw(b);
    }
  });

  // Re-read the image when it changes, or when the picker is about to be used (the media field
  // doesn't always announce its changes).
  document.addEventListener('change', focusAll);
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.unf-focus')) draw(e.target.closest('.unf-focus')); });
  document.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.unf-focus'); if (b) draw(b); });
  document.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('.unf-focus'); if (b) draw(b); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[role="tab"],.nav-link,button[aria-controls]')) setTimeout(focusAll, 0); });

  /* ---------- Start ---------- */

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('joomla-field-subform'), function (sf) {
      var name = sf.getAttribute('name') || '';
      if (/\[panels\]$/.test(name) || sf.querySelector('input[name*="[panels]["][name$="[label]"]')) initRows(sf);
    });
    focusAll();
    document.addEventListener('subform-row-add', function () { setTimeout(focusAll, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
