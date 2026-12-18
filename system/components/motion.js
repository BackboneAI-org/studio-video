// Reusable motion for HyperFrames Reels.
// prepare.mjs copies this file into public/; the template loads it after gsap.min.js, then:  const m = Motion(tl);
// Every helper adds tweens to the paused timeline `tl` at an absolute time `at`, in seconds.
// Brand colours, read from brand.css at load time (never written in this file).
const cssVar = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d);
const C_ACC = cssVar("--accent", "#FF6B4A"), C_TEXT = cssVar("--text", "#232323"), C_SURF = cssVar("--surface-2", "#E9E9E3"),
      C_BG = cssVar("--bg", "#FFFFFF"), C_OK = cssVar("--ok", "#20653C");
window.Motion = function (tl) {
  const gsap = window.gsap;
  const $ = s => (typeof s === "string" ? document.querySelector(s) : s);
  const $$ = s => (typeof s === "string" ? Array.from(document.querySelectorAll(s)) : Array.from(s));

  // Pops in with a small overshoot. `from` adds start values, e.g. { y: 40, scale: .7 }; it always ends straight (rotation 0).
  const pop = (sel, at, from, d) => tl.fromTo(sel, Object.assign({ opacity: 0, scale: .6 }, from || {}),
    { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0, duration: d || .32, ease: "back.out(1.8)", immediateRender: false }, at);

  // Draws an SVG path. The path stays hidden until `at`: a dash with round caps would
  // otherwise show a small dot before the line is drawn.
  const draw = (path, at, d) => {
    const p = $(path), L = p.getTotalLength();
    gsap.set(p, { strokeDasharray: L, strokeDashoffset: L, opacity: 0 });
    tl.set(p, { opacity: 1 }, at);
    return tl.to(p, { strokeDashoffset: 0, duration: d || .25, ease: "power2.out" }, at);
  };

  // A hand-drawn strike across labels. Put this SVG inside each label (position: relative):
  //   <svg viewBox="0 0 100 30" preserveAspectRatio="none" style="position:absolute; left:-10px; top:50%;
  //     width:calc(100% + 20px); height:30px; margin-top:-15px; overflow:visible">
  //     <path d="M2 18 C 30 12, 60 20, 98 11" stroke="var(--accent)" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
  // Vary the curve a little from one label to the next so it looks drawn by hand.
  const strike = (labels, at, gap) => $$(labels).forEach((el, i) => draw(el.querySelector("path"), at + i * (gap ?? .06), .22));

  // Turns a card over: front and back are two absolute children of the card. The back is
  // shown with visibility "inherit", never "visible": a child set to "visible" stays on
  // screen after its scene is hidden.
  const flip = (card, front, back, at) => {
    const c = $(card);
    tl.to(c, { scaleX: 0, duration: .13, ease: "power2.in" }, at);
    tl.set($(front), { visibility: "hidden" }, at + .13);
    tl.set($(back), { visibility: "inherit" }, at + .13);
    return tl.to(c, { scaleX: 1, duration: .16, ease: "back.out(2)" }, at + .13);
  };

  // Types a text character by character into an element; returns the time it ends.
  const type = (sel, text, at, perChar) => {
    const step = perChar ?? .026;
    for (let i = 1; i <= text.length; i++) tl.set($(sel), { textContent: text.slice(0, i) }, at + i * step);
    return at + text.length * step;
  };

  // A keyword typed letter by letter (one <span> per letter, opacity 0 in CSS), then a small settle.
  const letters = (sel, at, gap) => {
    const step = gap ?? .07, spans = $$($(sel).children);
    spans.forEach((el, i) => tl.fromTo(el, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: .12, ease: "power3.in", immediateRender: false }, at + i * step));
    const end = at + spans.length * step;
    tl.fromTo($(sel), { y: 0 }, { y: 6, duration: .06, yoyo: true, repeat: 1, immediateRender: false }, end);
    return end;
  };

  // A hub (a logo) with cards around it: each dotted link draws, then its card pops in and
  // lights up in the accent colour. `links` and `cards` are in the same order; `order` is the lighting order.
  const hub = (hubSel, links, cards, at, order, gap) => {
    const L = $$(links), C = $$(cards), seq = order || L.map((_, i) => i);
    tl.fromTo($(hubSel), { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: "back.out(2)", immediateRender: false }, at);
    seq.forEach((k, j) => {
      const t = at + .25 + j * (gap ?? .14), p = L[k], len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
      tl.set(p, { opacity: 1 }, t);
      tl.to(p, { strokeDashoffset: 0, duration: .22, ease: "power1.out" }, t);
      tl.set(p, { strokeDasharray: "8 10", strokeDashoffset: 0 }, t + .23);
      pop(C[k], t + .12, { scale: .7 }, .28);
      tl.to(C[k], { backgroundColor: C_ACC, borderColor: C_ACC, color: C_TEXT, duration: .14 }, t + .2);
    });
  };

  // Wireframe phones of a generic app. phone(kind, style) returns the HTML of one screen:
  // "a" calendar, "b" list of slots, "c" confirmation. Tiles are outlined (off-white, accent
  // accents); fill(phoneEl, at) fills them one by one like puzzle pieces; filled(phoneEl)
  // shows a finished screen at once.
  // CSS needed:
  //   .phone { position:absolute; border-radius:30px; border:3px solid var(--bg) }
  //   .phone .blk { position:absolute; border:2px solid rgba(247,247,245,.75); border-radius:8px }
  //   .phone .blk.acc { border-color:var(--accent) }   .phone .blk.round { border-radius:50% }
  //   .phone .notch { position:absolute; left:38%; width:24%; top:2.5%; height:2.4%; border-radius:8px; background:var(--bg) }
  const SCREENS = {
    a: [["7%", "8%", "55%", "5%", "t"], ...[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => [`${7 + c * 22}%`, `${20 + r * 12}%`, "18%", "9%", r === 1 && c === 2 ? "a" : "s"])), ["7%", "82%", "86%", "9%", "a"]],
    b: [["7%", "8%", "48%", "5%", "t"], ...[0, 1, 2, 3, 4].map(r => ["7%", `${19 + r * 12.5}%`, "86%", "9.5%", r === 1 ? "a" : "s"])],
    c: [["35%", "10%", "30%", "", "s", "round"], ["15%", "33%", "70%", "5%", "t"], ["25%", "42%", "50%", "4%", "s"], ["7%", "53%", "86%", "20%", "s"], ["7%", "82%", "86%", "9%", "a"]],
  };
  const FILL = { t: C_TEXT, s: C_SURF, a: C_ACC };
  const phone = (kind, style) => `<div class="phone" style="${style || ""}"><div class="notch"></div>${SCREENS[kind].map(([l, t, w, h, f, r]) =>
    `<div class="blk${f === "a" ? " acc" : ""}${r ? " round" : ""}" data-f="${f}" style="left:${l}; top:${t}; width:${w}; ${r ? "aspect-ratio:1" : "height:" + h}"></div>`).join("")}</div>`;
  const fill = (ph, at, span) => {
    const p = $(ph), blks = Array.from(p.querySelectorAll(".blk"));
    tl.to(p, { backgroundColor: C_BG, borderColor: C_BG, duration: .2 }, at);
    tl.to(p.querySelector(".notch"), { backgroundColor: C_TEXT, duration: .2 }, at);
    blks.forEach((b, j) => tl.fromTo(b, { y: -18, scale: .8 }, { y: 0, scale: 1, backgroundColor: FILL[b.dataset.f], borderColor: FILL[b.dataset.f], duration: .22, ease: "back.out(2)", immediateRender: false },
      at + .08 + j * Math.min(.035, (span ?? .55) / blks.length)));
  };
  const filled = ph => {
    const p = $(ph);
    gsap.set(p, { backgroundColor: C_BG, borderColor: C_BG });
    gsap.set(p.querySelector(".notch"), { backgroundColor: C_TEXT });
    p.querySelectorAll(".blk").forEach(b => gsap.set(b, { backgroundColor: FILL[b.dataset.f], borderColor: FILL[b.dataset.f] }));
  };

  // Status slots (round, 48 px): check() pops a check in the validation colour, bug() shows a bug in the accent colour that blinks.
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
  const BUG = '<svg viewBox="0 0 24 24" fill="none" stroke="' + C_TEXT + '" stroke-width="2.2" stroke-linecap="round"><rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8V5M9 5l1.5 2M15 5l-1.5 2M4 12h3M17 12h3M4 18l3-1M20 18l-3-1"/></svg>';
  const check = (sel, at) => {
    tl.set($(sel), { innerHTML: CHECK, backgroundColor: C_OK }, at);
    tl.fromTo($(sel), { scale: .4 }, { scale: 1, duration: .25, ease: "back.out(2.5)", immediateRender: false }, at);
  };
  const bug = (sel, at) => {
    tl.set($(sel), { innerHTML: BUG, backgroundColor: C_ACC }, at);
    tl.fromTo($(sel), { opacity: 1 }, { opacity: .25, duration: .14, yoyo: true, repeat: 3, ease: "none", immediateRender: false }, at + .05);
  };

  // A gauge that fills to 100 % with its counter, then turns green.
  const gauge = (fillSel, pctSel, at, d) => {
    tl.fromTo($(fillSel), { width: "0%" }, { width: "100%", duration: d, ease: "power1.inOut", immediateRender: false }, at);
    const v = { n: 0 };
    tl.to(v, { n: 100, duration: d, ease: "power1.inOut", onUpdate: () => { $(pctSel).textContent = Math.round(v.n) + " %"; } }, at);
    tl.to($(fillSel), { backgroundColor: C_OK, duration: .15 }, at + d);
  };

  return { pop, draw, strike, flip, type, letters, hub, phone, fill, filled, check, bug, gauge };
};
