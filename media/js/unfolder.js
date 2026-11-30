/*! Unfolder v1.1.1 | (C) 2026 Chaotic Fish Design | GPL-2.0-or-later */
(() => {
  "use strict";

  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const FINE = matchMedia("(hover: hover) and (pointer: fine)");
  const LESS_DATA = matchMedia("(prefers-reduced-data: reduce)");

  // Data Saver (Chrome/Android "Save-Data", or the newer reduced-data preference).
  const saveData = () => !!((navigator.connection && navigator.connection.saveData) || LESS_DATA.matches);

  // Seconds from data-unf-loop-start / -end (0 = not set).
  const secs = (v) => { const n = parseFloat(v); return n > 0 && isFinite(n) ? n : 0; };

  // Background embeds. IDs are validated again here before any iframe is built.
  const EMBED = {
    youtube: {
      origin: "https://www.youtube-nocookie.com",
      ok: (d) => /^[\w-]{6,20}$/.test(d.unfEmbedId),
      url: (d) => `https://www.youtube-nocookie.com/embed/${d.unfEmbedId}?autoplay=1&mute=1&loop=1&playlist=${d.unfEmbedId}&controls=0&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&enablejsapi=1${d.unfEmbedCc === "1" ? "&cc_load_policy=1" : ""}${secs(d.unfLoopStart) ? "&start=" + Math.floor(secs(d.unfLoopStart)) : ""}${secs(d.unfLoopEnd) ? "&end=" + Math.ceil(secs(d.unfLoopEnd)) : ""}`,
      play: (on) => ({ event: "command", func: on ? "playVideo" : "pauseVideo", args: [] }),
      sound: (on) => ({ event: "command", func: on ? "unMute" : "mute", args: [] }),
      // Loop sections: ask the player to report its time, and jump back when it passes the end.
      listen: () => ({ event: "listening", id: 1, channel: "widget" }),
      seek: (t) => ({ event: "command", func: "seekTo", args: [t, true] }),
      time: (m) => m && m.event === "infoDelivery" && m.info && typeof m.info.currentTime === "number" ? m.info.currentTime : null
    },
    vimeo: {
      origin: "https://player.vimeo.com",
      ok: (d) => /^\d+$/.test(d.unfEmbedId) && (!d.unfEmbedHash || /^[a-f0-9]+$/i.test(d.unfEmbedHash)),
      url: (d) => `https://player.vimeo.com/video/${d.unfEmbedId}?background=1&autoplay=1&loop=1&muted=1&dnt=1${d.unfEmbedHash ? "&h=" + d.unfEmbedHash : ""}${secs(d.unfLoopStart) ? "#t=" + Math.floor(secs(d.unfLoopStart)) + "s" : ""}`,
      play: (on) => ({ method: on ? "play" : "pause" }),
      sound: null, // Vimeo's background mode is always muted.
      listen: () => ({ method: "addEventListener", value: "timeupdate" }),
      seek: (t) => ({ method: "setCurrentTime", value: t }),
      time: (m) => m && m.event === "timeupdate" && m.data && typeof m.data.seconds === "number" ? m.data.seconds : null
    }
  };

  const play = (v) => { const p = v.play(); if (p) p.catch(() => {}); };

  function init(root) {
    if (!root || root.dataset.unfReady) return;
    root.dataset.unfReady = "1";

    const track = root.querySelector(".unf-track");
    if (!track) return;
    const panels = [...track.children].filter((el) => el.classList.contains("unf-panel"));
    if (!panels.length) return;

    const tabs = panels.map((p) => p.querySelector(".unf-tab"));
    const toggle = root.querySelector(".unf-toggle");
    const text = (key, fallback) => root.dataset["unfL" + key] || fallback;
    const trigger = root.dataset.unfTrigger === "hover" ? "hover" : "click";
    const restMode = root.dataset.unfStart === "rest";
    const mq = matchMedia(`(max-width: ${(parseInt(root.dataset.unfBreakpoint, 10) || 768) - 0.02}px)`);
    const interval = panels.length > 1 && !restMode ? (parseInt(root.dataset.unfAutoplay, 10) || 0) : 0;
    const wrap = (i) => (i + panels.length) % panels.length;
    const isSwipe = () => mq.matches && root.classList.contains("unf--swipe");

    const saver = root.dataset.unfSaveData === "1";

    let active = restMode ? -1 : Math.max(0, Math.min(parseInt(root.dataset.unfActive, 10) || 0, panels.length - 1));
    let hoverTimer = 0;
    let playing = false;
    let offscreen = false; // the whole hero is scrolled out of view
    const away = () => offscreen || document.hidden;

    root.classList.add("unf--" + (root.dataset.unfMobile === "swipe" ? "swipe" : "stack"));
    if (restMode) root.classList.add("unf--rest-mode");
    root.style.setProperty("--unf-count", panels.length);
    if (interval) root.style.setProperty("--unf-interval", interval + "ms");

    /* ---------- Captions (local / direct-URL files) ---------- */

    function renderCaptions(p) {
      const box = p.querySelector(".unf-captions");
      const v = p.querySelector("video");
      if (!box || !v) return;
      const tt = v.textTracks && v.textTracks[0];
      const cues = tt && tt.activeCues ? [...tt.activeCues].map((c) => (c.text || "").replace(/<[^>]*>/g, "")).join("\n") : "";
      const wanted = p.dataset.unfCaptions === "always" || p.classList.contains("is-sound");
      box.textContent = cues;
      box.hidden = !cues || !wanted || !p.classList.contains("is-active");
    }

    /* ---------- Embeds (YouTube / Vimeo) ---------- */

    function embedOf(p) {
      const m = p.querySelector(".unf-media");
      const e = m && EMBED[m.dataset.unfEmbed];
      return e && e.ok(m.dataset) ? { m, e } : null;
    }

    function post(x, msg) {
      const f = x.m.querySelector("iframe");
      if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify(msg), x.e.origin);
    }

    // Creates the iframe on first use. Returns true if it was just created (it autoplays itself).
    function ensureIframe(x, p) {
      if (x.m.querySelector("iframe")) return false;
      const f = document.createElement("iframe");
      f.src = x.e.url(x.m.dataset);
      f.title = "";
      f.tabIndex = -1;
      f.setAttribute("aria-hidden", "true");
      f.allow = "autoplay; fullscreen; picture-in-picture";
      f.referrerPolicy = "strict-origin-when-cross-origin"; // YouTube requires a referrer (Error 153 without it).
      f.addEventListener("load", () => {
        if (loopOf(x.m)) [0, 400, 1500].forEach((ms) => setTimeout(() => post(x, x.e.listen()), ms)); // players can miss the first one
        setTimeout(() => {
          f.classList.add("is-loaded");
          if (p.classList.contains("is-sound") && x.e.sound) post(x, x.e.sound(true)); // sound was requested before the player was ready
          if (!p.classList.contains("is-active") || away() || userPaused(p)) post(x, x.e.play(false)); // closed or scrolled away while loading
        }, 700);
      }, { once: true });
      x.m.appendChild(f);
      return true;
    }

    /* ---------- Loop a section: Loop From / Loop Until ---------- */

    // { start, end } in seconds, or null when the panel plays the whole video.
    function loopOf(m) {
      const start = secs(m.dataset.unfLoopStart);
      const end = secs(m.dataset.unfLoopEnd);
      return start || end ? { start, end: end > start ? end : 0 } : null;
    }

    // Keeps a playing position inside the section; returns a time to jump to, or null.
    function loopJump(lp, t) {
      if (lp.end && t >= lp.end - 0.15) return lp.start;
      if (lp.start && t < lp.start - 1) return lp.start; // the player looped back to 0:00 on its own
      return null;
    }

    function loopFile(v, lp) {
      if (lp.start) v.loop = false; // "ended" brings it back to the start of the section, not 0:00
      const toStart = () => { try { v.currentTime = lp.start; } catch (e) { /* not seekable yet */ } };
      v.addEventListener("loadedmetadata", () => { if (lp.start && v.currentTime < lp.start) toStart(); });
      v.addEventListener("timeupdate", () => { if (loopJump(lp, v.currentTime) !== null) toStart(); });
      v.addEventListener("ended", () => { toStart(); play(v); });
    }

    window.addEventListener("message", (e) => {
      const p = panels.find((q) => { const f = q.querySelector(".unf-media iframe"); return f && f.contentWindow === e.source; });
      const x = p && embedOf(p);
      const lp = x && e.origin === x.e.origin && loopOf(x.m);
      if (!lp) return;
      let m = e.data;
      if (typeof m === "string") { try { m = JSON.parse(m); } catch (err) { return; } }
      const t = x.e.time(m);
      const to = t === null ? null : loopJump(lp, t);
      if (to !== null) post(x, x.e.seek(to));
    });

    /* ---------- Pause / play and sound controls ---------- */

    const userPaused = (p) => p.dataset.unfUserPaused === "1";

    function setPausedUI(p, paused) {
      p.classList.toggle("is-paused", paused);
      const b = p.querySelector(".unf-playback");
      if (b) b.setAttribute("aria-label", paused ? text("PlayVideo", "Play video") : text("PauseVideo", "Pause video"));
    }

    function resume(p) {
      delete p.dataset.unfUserPaused;
      p.dataset.unfStarted = "1"; // pressed play: Data Saver no longer holds this panel back
      const v = p.querySelector(".unf-media video");
      const x = embedOf(p);
      if (v) { loadVideo(p, v); play(v); }
      else if (x && !ensureIframe(x, p)) post(x, x.e.play(true));
      setPausedUI(p, false);
    }

    function pause(p, byUser) {
      if (byUser) p.dataset.unfUserPaused = "1";
      const v = p.querySelector(".unf-media video");
      const x = embedOf(p);
      if (v) v.pause();
      else if (x) post(x, x.e.play(false));
      setPausedUI(p, true);
    }

    function setSound(p, on) {
      const b = p.querySelector(".unf-sound");
      if (!b) return;
      const v = p.querySelector(".unf-media video");
      const x = embedOf(p);
      p.classList.toggle("is-sound", on);
      b.setAttribute("aria-label", on ? text("SoundOff", "Turn sound off") : text("SoundOn", "Turn sound on"));
      if (v) v.muted = !on;
      else if (x && x.e.sound) post(x, x.e.sound(on));
      if (on) resume(p); // A click is a user gesture, so browsers allow unmuted playback.
      renderCaptions(p);
    }

    function loadVideo(p, v) {
      if (v.dataset.unfLoaded) return;
      v.dataset.unfLoaded = "1";
      const tr = v.querySelector("track[data-unf-src]");
      if (tr) {
        // Cross-origin caption files need CORS on both the VTT and the video.
        try {
          if (new URL(tr.dataset.unfSrc, location.href).origin !== location.origin) v.crossOrigin = "anonymous";
        } catch (e) { /* ignore malformed URL */ }
        tr.src = tr.dataset.unfSrc;
        if (tr.track) {
          tr.track.mode = "hidden"; // Load cues without the browser drawing them; we draw our own box.
          tr.track.addEventListener("cuechange", () => renderCaptions(p));
        }
      }
      const lp = loopOf(p.querySelector(".unf-media"));
      if (lp) loopFile(v, lp);
      v.addEventListener("play", () => setPausedUI(p, false));
      v.addEventListener("pause", () => setPausedUI(p, true));
      v.querySelectorAll("source[data-unf-src]").forEach((s) => { s.src = s.dataset.unfSrc; });
      v.load();
    }

    /* ---------- Media per panel ---------- */

    function media(p, on) {
      const v = p.querySelector(".unf-media video");
      const x = embedOf(p);
      if (!v && !x) return;

      if (!on) {
        pause(p, false);
        setSound(p, false);
        return;
      }

      // Data Saver: nothing is downloaded until the visitor presses play (the image or gradient shows meanwhile).
      const held = saver && saveData() && !p.dataset.unfStarted;

      // Autoplay unless the visitor paused this panel, prefers reduced motion (then the play button starts it),
      // or the hero is off-screen / the tab is hidden (it starts again when it comes back).
      const wanted = !held && !userPaused(p) && (!RM.matches || p.classList.contains("is-sound"));
      const go = wanted && !away();
      if (v) {
        if (!held) loadVideo(p, v);
        if (go) play(v);
        else if (!v.paused) v.pause();
      } else if (go && !ensureIframe(x, p)) {
        post(x, x.e.play(true));
      } else if (!go) {
        post(x, x.e.play(false));
      }
      setPausedUI(p, !wanted); // off-screen isn't a pause the visitor has to undo

      renderCaptions(p);
    }

    /* ---------- Events for analytics ----------
       document.addEventListener("unfolder:open", (e) => console.log(e.detail));
       detail = { id, index, label, source }  source: click | hover | keyboard | auto | swipe | dot | link | close */
    const emit = (name, i, source) => root.dispatchEvent(new CustomEvent("unfolder:" + name, {
      bubbles: true,
      detail: { id: root.id, index: i, label: tabs[i] ? tabs[i].getAttribute("aria-label") || "" : "", source }
    }));

    /* ---------- State ---------- */

    function activate(i, focus, source) {
      if (i >= 0) i = wrap(i);
      const prev = active;
      active = i;
      const sw = isSwipe();
      root.classList.toggle("is-rest", i < 0);
      panels.forEach((p, n) => {
        const on = n === i;
        p.classList.toggle("is-active", on);
        tabs[n].setAttribute("aria-expanded", String(on));
        const c = p.querySelector(".unf-content");
        if (c) c.inert = sw ? false : !on;
        media(p, on);
        if (dots[n]) { if (on) dots[n].setAttribute("aria-current", "true"); else dots[n].removeAttribute("aria-current"); }
      });
      if (focus && i >= 0) tabs[i].focus();
      if (source && source !== "init" && i !== prev) {
        if (i >= 0) emit("open", i, source);
        else if (prev >= 0) emit("close", prev, source);
      }
    }

    function close() {
      if (active < 0) return;
      const was = active;
      activate(-1, false, "close");
      tabs[was].focus();
    }

    function centre(i) {
      const p = panels[i];
      track.scrollTo({ left: p.offsetLeft - (track.clientWidth - p.clientWidth) / 2, behavior: RM.matches ? "auto" : "smooth" });
    }

    function setPlaying(on) {
      const allowed = interval > 0 && !RM.matches;
      playing = on && allowed;
      root.classList.toggle("is-playing", playing);
      if (toggle) {
        toggle.hidden = !allowed;
        toggle.setAttribute("aria-label", playing ? text("Pause", "Pause rotation") : text("Play", "Play rotation"));
        toggle.textContent = playing ? "\u275A\u275A" : "\u25B6";
      }
    }

    // Rotation waits while the visitor is pointing at or inside the hero, or can't see it.
    let pointing = false;
    let focused = false;
    const hold = () => root.classList.toggle("is-hold", pointing || focused || away());

    // Off-screen or hidden tab: hold the rotation and pause the open panel's video; resume when it's back.
    function seen() {
      hold();
      if (active >= 0) media(panels[active], true);
    }

    /* ---------- Swipe-row position dots ---------- */

    let dots = [];
    if (root.dataset.unfMobile === "swipe" && panels.length > 1) {
      const nav = document.createElement("div");
      nav.className = "unf-dots";
      nav.setAttribute("role", "group");
      nav.setAttribute("aria-label", text("Dots", "Choose a panel"));
      dots = panels.map((p, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "unf-dot";
        b.setAttribute("aria-label", text("Dot", "%1$s (%2$s of %3$s)").replace("%1$s", tabs[i].getAttribute("aria-label") || "").replace("%2$s", i + 1).replace("%3$s", panels.length));
        b.addEventListener("click", () => { setPlaying(false); activate(i, false, "dot"); centre(i); });
        nav.appendChild(b);
        return b;
      });
      track.after(nav);
    }

    /* ---------- Events ---------- */

    panels.forEach((p, i) => {
      tabs[i].addEventListener("click", () => { if (i !== active) activate(i, false, "click"); setPlaying(false); });

      const x = p.querySelector(".unf-close");
      if (x) x.addEventListener("click", close);

      const sb = p.querySelector(".unf-sound");
      if (sb) sb.addEventListener("click", () => { setSound(p, !p.classList.contains("is-sound")); setPlaying(false); });

      const pb = p.querySelector(".unf-playback");
      if (pb) pb.addEventListener("click", () => {
        setPlaying(false);
        if (p.classList.contains("is-paused")) resume(p);
        else pause(p, true);
      });

      p.addEventListener("mouseenter", () => {
        if (trigger !== "hover" || !FINE.matches || mq.matches || active < 0) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => activate(i, false, "hover"), 120);
      });
      p.addEventListener("mouseleave", () => clearTimeout(hoverTimer));
    });

    track.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(e.target);
      if (i < 0) return;
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      let n = null;
      if (step) n = i + step;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = panels.length - 1;
      if (n === null) return;
      e.preventDefault();
      setPlaying(false);
      if (active < 0) tabs[wrap(n)].focus();
      else activate(n, true, "keyboard");
    });

    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && restMode && active >= 0 && !isSwipe()) { e.preventDefault(); close(); }
    });

    track.addEventListener("animationend", (e) => {
      if (!playing || active < 0 || !e.target.classList.contains("unf-progress")) return;
      const n = wrap(active + 1);
      activate(n, false, "auto");
      if (isSwipe()) centre(n);
    });

    root.addEventListener("mouseenter", () => { pointing = true; hold(); });
    root.addEventListener("mouseleave", () => { pointing = false; hold(); });
    root.addEventListener("focusin", () => { focused = true; hold(); });
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { focused = false; hold(); } });
    document.addEventListener("visibilitychange", seen);
    if (toggle) toggle.addEventListener("click", () => setPlaying(!playing));

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (!isSwipe()) return;
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const i = panels.indexOf(en.target);
            if (i !== active) activate(i, false, "swipe");
          }
        });
      }, { root: track, threshold: 0.6 });
      panels.forEach((p) => io.observe(p));

      new IntersectionObserver((entries) => {
        const out = !entries[entries.length - 1].isIntersecting;
        if (out !== offscreen) { offscreen = out; seen(); }
      }).observe(root);
    }

    function layout() {
      root.classList.toggle("is-mobile", mq.matches);
      if (isSwipe() && active < 0) active = 0;
      activate(active, false, "init");
      if (isSwipe()) centre(active);
    }

    /* ---------- Link to a panel: page.html#stables opens the panel named "stables" ---------- */

    function fromHash() {
      let name = "";
      try { name = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
      if (!name) return;
      const i = panels.findIndex((p) => p.dataset.unfAnchor === name);
      if (i < 0) return;
      setPlaying(false);
      activate(i, false, "link");
      if (isSwipe()) centre(i);
    }

    mq.addEventListener("change", layout);
    RM.addEventListener("change", () => setPlaying(playing));
    layout();
    setPlaying(true);
    fromHash();
    window.addEventListener("hashchange", fromHash);
  }

  window.Unfolder = { init };
  const boot = () => document.querySelectorAll(".unf").forEach(init);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
