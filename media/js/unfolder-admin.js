/*! Unfolder v1.1.1 admin | (C) 2026 Chaotic Fish Design | GPL-2.0-or-later */
/* Edit screen only: slider readouts, panel row headers (thumbnail, pills, Duplicate),
   the focus point picker with crop previews, and the loop helper. */
(function () {
  'use strict';

  function t(key, fallback) {
    var s = window.Joomla && Joomla.Text ? Joomla.Text._('MOD_UNFOLDER_ADMIN_' + key) : '';
    return s && s !== 'MOD_UNFOLDER_ADMIN_' + key ? s : fallback;
  }

  function opts() {
    var o = window.Joomla && Joomla.getOptions ? Joomla.getOptions('mod_unfolder.admin') : null;
    return o || {};
  }

  function root() {
    var r = opts().root;
    if (!r) { var f = document.querySelector('.unf-focus[data-root]'); r = f ? f.getAttribute('data-root') : '/'; }
    return r.replace(/\/?$/, '/');
  }

  // Media field value or URL -> something an <img>/<video> can load.
  function mediaUrl(value) {
    var path = (value || '').split('#')[0].trim();
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path)) return path;
    return root() + path.replace(/^\//, '');
  }

  function fire(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // A field in a panel row (or, without a row, in the module form).
  function field(scope, name) { return scope.querySelector('[name$="[' + name + ']"]'); }
  function val(scope, name) {
    var radios = scope.querySelectorAll('input[type=radio][name$="[' + name + ']"]');
    if (radios.length) { for (var i = 0; i < radios.length; i++) if (radios[i].checked) return radios[i].value; return ''; }
    var f = field(scope, name);
    return f ? f.value : '';
  }
  // A module-level setting (Appearance, Mobile...), never one inside a panel row.
  function param(name) {
    var radios = document.querySelectorAll('input[type=radio][name="jform[params][' + name + ']"]');
    if (radios.length) { for (var i = 0; i < radios.length; i++) if (radios[i].checked) return radios[i].value; return ''; }
    var f = document.querySelector('[name="jform[params][' + name + ']"]');
    return f ? f.value : '';
  }
  function num(v, d) { var n = parseFloat(v); return isFinite(n) ? n : d; }

  function youTubeId(url) {
    url = (url || '').trim();
    if (/^[\w-]{11}$/.test(url)) return url;
    var m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(url);
    return m ? m[1] : '';
  }
  function vimeoLink(url) {
    url = (url || '').trim();
    var v = /[?&]video=(\d+)/.exec(url) || /vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-f0-9]+))?/i.exec(url);
    if (!v) return '';
    var h = /[?&]h=([a-f0-9]+)/i.exec(url);
    var hash = v[2] || (h && h[1]) || '';
    return 'https://vimeo.com/' + v[1] + (hash ? '/' + hash : '');
  }

  // 90, 1:30, 1:30.5 or 1:02:03 -> seconds (0 = not set). Same rules as the module.
  function seconds(v) {
    var m = /^(?:(\d{1,2}):)?(?:(\d{1,2}):)?(\d{1,5}(?:\.\d{1,3})?)$/.exec((v || '').trim());
    if (!m) return 0;
    var parts = [m[1], m[2]].filter(function (x) { return x !== undefined; });
    var total = parseFloat(m[3]);
    parts.reverse().forEach(function (p, i) { total += parseInt(p, 10) * (i === 0 ? 60 : 3600); });
    return total;
  }
  function timecode(s) {
    s = Math.max(0, Math.round(s * 10) / 10);
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
    var sec = (r < 10 ? '0' : '') + (Math.round(r * 10) / 10).toFixed(r % 1 ? 1 : 0);
    return h ? h + ':' + (m < 10 ? '0' : '') + m + ':' + sec : m + ':' + sec;
  }

  /* ---------- Slider readout ---------- */

  document.addEventListener('input', function (e) {
    var i = e.target;
    if (!i.closest || !i.closest('.unf-range') || i.type !== 'range') return;
    var o = i.closest('.unf-range').querySelector('output');
    if (o) o.textContent = i.value + (o.getAttribute('data-unit') || '');
  });

  /* ---------- Panel rows: header bar with thumbnail, pills and Duplicate ---------- */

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
    var tg = h && h.querySelector('.unf-admin-toggle');
    if (tg) tg.setAttribute('aria-expanded', String(!c));
  }
  function status(r) {
    var pills = [];
    if (val(r, 'published') === '0') pills.push(t('HIDDEN', 'Hidden'));
    if (val(r, 'publish_up').trim() || val(r, 'publish_down').trim()) pills.push(t('SCHEDULED', 'Scheduled'));
    var vid = val(r, 'video_source');
    if (vid && vid !== 'none') pills.push(t('VIDEO', 'Video'));
    return pills;
  }

  function gradientOf(scope, prefix) {
    prefix = prefix || '';
    if (val(scope, prefix + 'gradient') !== '1') return '';
    var hex = /^#[0-9a-f]{3,8}$/i;
    var stops = [val(scope, prefix + 'grad_c1'), val(scope, prefix + 'grad_c3'), val(scope, prefix + 'grad_c2')].filter(function (c) { return hex.test(c); });
    if (stops.length < 2) return '';
    return val(scope, prefix + 'grad_type') === 'radial'
      ? 'radial-gradient(circle at center,' + stops.join(',') + ')'
      : 'linear-gradient(' + num(val(scope, prefix + 'grad_angle'), 160) + 'deg,' + stops.join(',') + ')';
  }

  // Thumbnail: the image (or mobile image), else YouTube's own frame, else the gradient.
  function thumbOf(r) {
    var img = mediaUrl(val(r, 'image')) || mediaUrl(val(r, 'image_mobile'));
    if (img) return 'url(' + JSON.stringify(img) + ')';
    if (val(r, 'video_source') === 'youtube') {
      var id = youTubeId(val(r, 'video_embed'));
      if (id) return 'url("https://i.ytimg.com/vi/' + id + '/mqdefault.jpg")';
    }
    return gradientOf(r);
  }

  // Copies every value from one row to another, matching fields by name.
  function suffix(el, r) {
    var n = el.getAttribute('name') || '';
    var base = r.getAttribute('data-group') || '';
    var at = base ? n.indexOf('[' + base + ']') : -1;
    return at >= 0 ? n.slice(at + base.length + 2) : n.replace(/^.*?\[panels\]\[[^\]]+\]/, '');
  }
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
        media.validatedUrl = v.value;
        try { if (typeof media.updatePreview === 'function') media.updatePreview(); } catch (e) { /* preview only */ }
      }
      if (v.alt !== null) el.setAttribute('data-alt-value', v.alt); // calendar fields submit this one
      fire(el);
    });
  }

  // Link Names must be unique: the copy of "film" becomes "film-2", then "film-3"...
  function uniqueAnchor(sf, copy) {
    var a = field(copy, 'anchor');
    var v = a ? a.value.trim() : '';
    if (!v) return;
    var used = rows(sf).filter(function (x) { return x !== copy; }).map(function (x) { var f = field(x, 'anchor'); return f ? f.value.trim() : ''; });
    var base = v.replace(/-\d+$/, '');
    var n = 2;
    while (used.indexOf(base.slice(0, 40 - String(n).length - 1) + '-' + n) >= 0) n++;
    a.value = base.slice(0, 40 - String(n).length - 1) + '-' + n;
    fire(a);
  }

  function duplicate(sf, r) {
    if (typeof sf.addRow !== 'function') return;
    var max = parseInt(sf.getAttribute('maximum'), 10) || 0;
    if (max && rows(sf).length >= max) {
      if (window.Joomla && Joomla.renderMessages) Joomla.renderMessages({ warning: [t('DUPLICATE_FULL', 'Can’t duplicate: this module already has the most panels it allows (7).')] });
      return;
    }
    var copy = sf.addRow(r);
    if (!copy) return;
    copyRow(r, copy);
    uniqueAnchor(sf, copy);
    refresh(sf);
    setCollapsed(copy, false);
    var label = field(copy, 'label');
    if (label) label.focus();
  }

  function makeHead(sf, r) {
    var h = document.createElement('div');
    h.className = 'unf-admin-head';
    var tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'unf-admin-toggle';
    tg.setAttribute('aria-expanded', 'true');
    tg.addEventListener('click', function () { setCollapsed(r, !r.classList.contains('unf-collapsed')); });
    var dup = document.createElement('button');
    dup.type = 'button';
    dup.className = 'unf-dup btn btn-sm btn-outline-secondary';
    dup.setAttribute('aria-label', t('DUPLICATE', 'Duplicate this panel'));
    dup.innerHTML = '<span class="icon-copy" aria-hidden="true"></span>';
    dup.appendChild(document.createTextNode(' ' + t('DUPLICATE_SHORT', 'Duplicate')));
    dup.addEventListener('click', function () { duplicate(sf, r); });
    h.appendChild(tg);
    h.appendChild(dup);
    bound.add(h);
    return h;
  }

  function refresh(sf) {
    rows(sf).forEach(function (r, i) {
      var h = head(r);
      if (h && !bound.has(h)) { h.remove(); h = null; }
      if (!h) {
        h = makeHead(sf, r);
        r.insertBefore(h, r.firstChild);
        var update = function () { refresh(sf); };
        r.addEventListener('input', update);
        r.addEventListener('change', update);
      }
      var tg = h.querySelector('.unf-admin-toggle');
      var label = val(r, 'label').trim() || t('UNTITLED', '(no label yet)');
      var title = t('PANEL', 'Panel') + ' ' + (i + 1) + ' · ' + label;
      var pills = status(r);
      var thumb = thumbOf(r);
      var key = title + '|' + pills.join('|') + '|' + thumb;
      if (tg.dataset.key !== key) {
        tg.dataset.key = key;
        tg.textContent = '';
        var th = document.createElement('span');
        th.className = 'unf-admin-thumb';
        th.setAttribute('aria-hidden', 'true');
        if (thumb) th.style.backgroundImage = thumb; else th.hidden = true;
        tg.appendChild(th);
        var s = document.createElement('span');
        s.className = 'unf-admin-title';
        s.textContent = title;
        tg.appendChild(s);
        pills.forEach(function (p) {
          var pill = document.createElement('span');
          pill.className = 'unf-admin-pill';
          pill.textContent = p;
          tg.appendChild(pill);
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
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(function () { refresh(sf); redrawAll(); }, 50); })
      .observe(sf, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-invalid'] });
    document.addEventListener('invalid', function (e) {
      var r = e.target.closest && e.target.closest('.subform-repeatable-group');
      if (r && sf.contains(r)) setCollapsed(r, false);
    }, true);
  }

  /* ---------- Focus point picker and crop previews ---------- */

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

  function scopeOf(el) { return el.closest('.subform-repeatable-group') || el.closest('form') || document; }

  // Reference screens for the previews: a 1440 × 900 desktop and a 390 × 844 phone.
  var DESK = [1440, 900], PHONE = [390, 844], FRAME_H = 96;

  function geometry() {
    var maxH = num(param('max_height'), 760);
    var heroH = DESK[1] * num(param('height'), 88) / 100;
    if (maxH > 0) heroH = Math.min(heroH, maxH);
    var sf = document.querySelector('joomla-field-subform');
    var n = sf ? Math.max(1, rows(sf).length) : 1;
    var open = num(param('open_width'), 70) / 100;
    var stripMin = num(param('strip_min'), 56);
    var strip = n > 1 ? Math.max(stripMin, (1 - open) * DESK[0] / (n - 1)) : 0;
    var openW = DESK[0] - strip * (n - 1);
    var phoneH = PHONE[1] * num(param('mobile_open'), 72) / 100;
    var phoneW = param('mobile_layout') === 'swipe' ? PHONE[0] * 0.88 : PHONE[0];
    return { heroW: DESK[0], heroH: heroH, openW: openW, strip: strip, phoneW: phoneW, phoneH: phoneH };
  }

  function frame(cls, w, h, url, pos, label) {
    var f = document.createElement('figure');
    f.className = 'unf-pv ' + cls;
    var box = document.createElement('div');
    box.className = 'unf-pv-box';
    box.style.width = Math.max(4, Math.round(w / h * FRAME_H)) + 'px';
    if (url) {
      var img = document.createElement('img');
      img.alt = '';
      img.src = url;
      img.style.objectPosition = pos;
      box.appendChild(img);
    }
    f.appendChild(box);
    var cap = document.createElement('figcaption');
    cap.textContent = label;
    f.appendChild(cap);
    return f;
  }

  function sample(box, text, pos) {
    var s = document.createElement('span');
    s.className = 'unf-pv-title unf-pv-title--' + pos;
    s.textContent = text;
    box.appendChild(s);
  }

  function previews(box, url, pos) {
    var pv = box.querySelector('.unf-focus-preview');
    if (!pv) {
      pv = document.createElement('div');
      pv.className = 'unf-focus-preview';
      pv.setAttribute('aria-hidden', 'true');
      box.insertBefore(pv, box.querySelector('.unf-focus-row'));
    }
    if (!url) { pv.hidden = true; return; }
    var scope = scopeOf(box);
    var cover = box.getAttribute('data-source') === 'cover';
    var g = geometry();
    var mobileUrl = mediaUrl(cover ? param('cover_mobile') : val(scope, 'image_mobile')) || url;
    var shade = cover || val(scope, 'shading_custom') !== '1' ? num(param('overlay'), 100) : num(val(scope, 'shading'), 100);
    var tpos = (!cover && val(scope, 'content_position')) || param('content_position') || 'bottom-left';
    var title = cover ? '' : (val(scope, 'title').trim() || val(scope, 'label').trim() || t('PREVIEW_TITLE', 'Title'));
    var key = [url, mobileUrl, pos, shade, tpos, title, g.openW, g.strip, g.heroH, g.phoneW, g.phoneH].join('|');
    pv.hidden = false;
    pv.style.setProperty('--o', shade / 100);
    if (pv.dataset.key === key) return;
    pv.dataset.key = key;
    pv.textContent = '';
    var list = document.createElement('div');
    list.className = 'unf-pv-list';
    if (cover) {
      list.appendChild(frame('unf-pv--cover', g.heroW, g.heroH, url, pos, t('PREVIEW_COVER', 'Cover')));
      list.appendChild(frame('unf-pv--cover', PHONE[0], PHONE[1] * num(param('mobile_open'), 72) / 100, mobileUrl, pos, t('PREVIEW_PHONE', 'Phone')));
    } else {
      var o = frame('unf-pv--open', g.openW, g.heroH, url, pos, t('PREVIEW_OPEN', 'Open panel'));
      sample(o.firstChild, title, tpos);
      list.appendChild(o);
      if (g.strip) list.appendChild(frame('unf-pv--strip', g.strip, g.heroH, url, pos, t('PREVIEW_STRIP', 'Strip')));
      var p = frame('unf-pv--open', g.phoneW, g.phoneH, mobileUrl, pos, t('PREVIEW_PHONE', 'Phone'));
      sample(p.firstChild, title, tpos === 'bottom-left' ? 'bottom-left' : 'bottom-center');
      list.appendChild(p);
    }
    pv.appendChild(list);
    var note = document.createElement('p');
    note.className = 'unf-pv-note';
    note.textContent = t('PREVIEW_NOTE', 'Previews for a 1440 × 900 screen and a phone, with this panel’s shading and text position.');
    pv.appendChild(note);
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
    var src = field(scopeOf(box), box.getAttribute('data-source'));
    var url = mediaUrl(src ? src.value : '');
    if (img.getAttribute('src') !== url) { if (url) img.src = url; else img.removeAttribute('src'); }
    pad.hidden = !url;
    none.hidden = !!url;
    var p = parse(input.value);
    pad.style.setProperty('--x', p[0] + '%');
    pad.style.setProperty('--y', p[1] + '%');
    previews(box, url, p[0] + '% ' + p[1] + '%');
  }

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

  /* ---------- Loop helper: player with "use current time", or a link to check an embed ---------- */

  function button(text, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-sm btn-outline-secondary ' + cls;
    b.textContent = text;
    return b;
  }

  function loopHelper(box) {
    var scope = scopeOf(box);
    var source = val(scope, 'video_source');
    var from = seconds(val(scope, 'loop_start'));
    var until = seconds(val(scope, 'loop_end'));
    if (!(until > from)) until = 0;
    var raw = val(scope, 'loop_end').trim();

    // Summary line, for every source.
    var sum = box.querySelector('.unf-loop-sum');
    if (!sum) { sum = document.createElement('p'); sum.className = 'unf-loop-sum'; box.appendChild(sum); }
    if (raw && !until) sum.textContent = t('LOOP_BAD', 'Loop Until isn’t after Loop From, so it will be ignored.');
    else if (from || until) sum.textContent = t('LOOP_RANGE', 'Plays %1$s to %2$s, over and over.').replace('%1$s', timecode(from)).replace('%2$s', until ? timecode(until) : t('LOOP_END', 'the end'));
    else sum.textContent = t('LOOP_WHOLE', 'Plays the whole video.');
    sum.classList.toggle('text-danger', !!(raw && !until));

    // File sources get a player; embeds get a link that opens the video at Loop From.
    var file = source === 'media' ? mediaUrl(val(scope, 'video_file')) : source === 'url' ? mediaUrl(val(scope, 'video_url')) : '';
    var link = '';
    if (source === 'youtube') { var id = youTubeId(val(scope, 'video_embed')); if (id) link = 'https://www.youtube.com/watch?v=' + id + (from ? '&t=' + Math.floor(from) + 's' : ''); }
    if (source === 'vimeo') { var vl = vimeoLink(val(scope, 'video_embed')); if (vl) link = vl + (from ? '#t=' + Math.floor(from) + 's' : ''); }

    var tools = box.querySelector('.unf-loop-tools');
    var key = file + '|' + link;
    if (tools && tools.dataset.key === key) { tools.loopRange = [from, until]; return; }
    if (tools) tools.remove();
    if (!file && !link) return;
    tools = document.createElement('div');
    tools.className = 'unf-loop-tools';
    tools.dataset.key = key;
    tools.loopRange = [from, until];
    box.appendChild(tools);

    if (link) {
      var a = document.createElement('a');
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = 'unf-loop-link';
      a.textContent = (source === 'youtube' ? t('LOOP_CHECK_YT', 'Watch from Loop From on YouTube') : t('LOOP_CHECK_VIMEO', 'Watch from Loop From on Vimeo'));
      var hid = document.createElement('span');
      hid.className = 'visually-hidden';
      hid.textContent = ' ' + t('NEW_TAB', '(opens in a new tab)');
      a.appendChild(hid);
      tools.appendChild(a);
      return;
    }

    var v = document.createElement('video');
    v.controls = true;
    v.muted = true;
    v.preload = 'metadata';
    v.playsInline = true;
    v.src = file;
    v.className = 'unf-loop-video';
    tools.appendChild(v);
    var bar = document.createElement('div');
    bar.className = 'unf-loop-bar';
    var now = document.createElement('span');
    now.className = 'unf-loop-now';
    now.textContent = t('LOOP_NOW', 'At %s').replace('%s', '0:00');
    var setFrom = button(t('LOOP_SET_FROM', 'Set Loop From here'), 'unf-loop-from');
    var setUntil = button(t('LOOP_SET_UNTIL', 'Set Loop Until here'), 'unf-loop-until');
    var tryIt = button(t('LOOP_TRY', 'Play the loop'), 'unf-loop-try');
    [now, setFrom, setUntil, tryIt].forEach(function (el) { bar.appendChild(el); });
    tools.appendChild(bar);

    var trying = false;
    function set(name, s) { var f = field(scope, name); if (f) { f.value = timecode(s); fire(f); } }
    setFrom.addEventListener('click', function () { set('loop_start', v.currentTime); });
    setUntil.addEventListener('click', function () { set('loop_end', v.currentTime); });
    tryIt.addEventListener('click', function () {
      trying = !trying;
      tryIt.textContent = trying ? t('LOOP_STOP', 'Stop the loop') : t('LOOP_TRY', 'Play the loop');
      if (trying) { v.currentTime = tools.loopRange[0]; var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    });
    v.addEventListener('timeupdate', function () {
      now.textContent = t('LOOP_NOW', 'At %s').replace('%s', timecode(v.currentTime));
      var r = tools.loopRange;
      if (trying && r[1] && v.currentTime >= r[1]) v.currentTime = r[0];
    });
    v.addEventListener('ended', function () { if (trying) { v.currentTime = tools.loopRange[0]; v.play(); } });
  }

  /* ---------- Redraw when anything changes ---------- */

  function redrawAll() {
    document.querySelectorAll('.unf-focus').forEach(draw);
    document.querySelectorAll('.unf-loop').forEach(loopHelper);
  }
  var pending = 0;
  function soon() { cancelAnimationFrame(pending); pending = requestAnimationFrame(redrawAll); }

  document.addEventListener('change', soon);
  document.addEventListener('input', soon);
  // The media field doesn't always announce changes, so also redraw when a picker is about to be used.
  document.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.unf-focus'); if (b) draw(b); });
  document.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('.unf-focus'); if (b) draw(b); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[role="tab"],.nav-link,button[aria-controls]')) setTimeout(redrawAll, 0); });

  /* ---------- Start ---------- */

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('joomla-field-subform'), function (sf) {
      var name = sf.getAttribute('name') || '';
      if (/\[panels\]$/.test(name) || sf.querySelector('input[name*="[panels]["][name$="[label]"]')) initRows(sf);
    });
    redrawAll();
    document.addEventListener('subform-row-add', function () { setTimeout(redrawAll, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
