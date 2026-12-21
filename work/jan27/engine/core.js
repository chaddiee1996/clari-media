// Shared engine for all January formats. Each format page defines window.FORMAT = { build(spec, root), seek(t) }.
// The renderer injects window.SPEC before load. Times in the spec are already resolved to seconds.
(function () {
  const css = `
@font-face{font-family:Fraunces;font-weight:600;src:url(fonts/Fraunces_600SemiBold.ttf)}
@font-face{font-family:Fraunces;font-weight:700;src:url(fonts/Fraunces_700Bold.ttf)}
@font-face{font-family:Fraunces;font-weight:800;src:url(fonts/Fraunces_800ExtraBold.ttf)}
@font-face{font-family:Fraunces;font-weight:600;font-style:italic;src:url(fonts/Fraunces_600SemiBold_Italic.ttf)}
@font-face{font-family:Fraunces;font-weight:500;font-style:italic;src:url(fonts/Fraunces_500Medium_Italic.ttf)}
@font-face{font-family:Figtree;font-weight:600;src:url(fonts/Figtree_600SemiBold.ttf)}
@font-face{font-family:Figtree;font-weight:700;src:url(fonts/Figtree_700Bold.ttf)}
@font-face{font-family:Figtree;font-weight:800;src:url(fonts/Figtree_800ExtraBold.ttf)}
@font-face{font-family:Caveat;font-weight:700;src:url(fonts/Caveat-700.woff2)}
@font-face{font-family:Caveat;font-weight:600;src:url(fonts/Caveat-600.woff2)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden}
#stage{position:absolute;inset:0;overflow:hidden}
.abs{position:absolute}
.hl{background:linear-gradient(transparent 60%,var(--hl,rgba(224,98,143,.35)) 60%) no-repeat;background-size:var(--hw,0%) 100%}
#cap{position:absolute;left:120px;width:768px;top:1134px;height:112px;display:flex;align-items:center;justify-content:flex-start;z-index:15}
#cap span{display:inline-block;padding:14px 26px;border-radius:22px;font:700 50px/1.1 Figtree;letter-spacing:-.005em}
#strip{position:absolute;left:120px;top:296px;width:768px;height:64px;z-index:16}
#endtag{position:absolute;inset:0;z-index:30;background:radial-gradient(90% 60% at 50% 40%,#5A2A8C 0%,#2A1046 60%,#1B0A30 100%)}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  const E = {
    clamp, lin,
    eo: x => 1 - Math.pow(1 - x, 3), eoq: x => 1 - Math.pow(1 - x, 5),
    eio: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    back: x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
    set(el, { x = 0, y = 0, s = 1, r = 0, o = 1, sx, sy } = {}) { el.style.transform = `translate(${x}px,${y}px) scale(${sx ?? s},${sy ?? s}) rotate(${r}deg)`; el.style.opacity = o; },
    el(tag, cls, style, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (style) e.style.cssText = style; if (html != null) e.innerHTML = html; (parent || E.stage).appendChild(e); return e; },
    // *word* -> highlighted span (marker sweep driven by --hw)
    rich(s) { return s.replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>'); },
    sweep(el, t, t0, d = .45) { el.querySelectorAll('.hl').forEach((h, i) => h.style.setProperty('--hw', (100 * E.eio(lin(t, t0 + i * .15, t0 + i * .15 + d))) + '%')); },
    // reveal: fade + rise with a fast settle
    rise(el, t, t0, d = .45, dy = 36, out) { const a = E.eoq(lin(t, t0, t0 + d)); const b = out ? E.eio(lin(t, out, out + .3)) : 0; E.set(el, { y: dy * (1 - a) - 30 * b, o: a * (1 - b) }); return a; },
    fit(el, maxW, minPx) { let fs = parseFloat(getComputedStyle(el).fontSize); while (el.scrollWidth > maxW && fs > (minPx || 30)) { fs -= 2; el.style.fontSize = fs + 'px'; } },
  };
  window.E = E;
  window.addEventListener('DOMContentLoaded', () => {
    const S = window.SPEC; E.stage = document.getElementById('stage');
    // label strip: mark + Clari, country label on the right
    const strip = E.el('div', '', '', `<img src="assets/mark.svg" class="abs" style="left:-14px;top:-12px;width:88px;height:88px"><div class="abs" id="stripname" style="left:74px;top:14px;font:600 40px/1 Fraunces"></div><div class="abs" id="country" style="right:0;top:18px;font:700 32px/1 Figtree;letter-spacing:.14em;text-transform:uppercase"></div>`);
    strip.id = 'strip';
    document.getElementById('stripname').textContent = 'Clari';
    document.getElementById('country').textContent = S.label || '';
    // captions from word timings: chunks of up to 4 words, split on punctuation
    const cap = E.el('div'); cap.id = 'cap'; const capSpan = E.el('span', '', '', '', cap);
    capSpan.style.background = S.capBg || 'rgba(36,16,58,.9)'; capSpan.style.color = S.capInk || '#FFF6EA';
    const chunks = [];
    if (S.words && S.captions !== false) {
      let cur = [];
      S.words.forEach((w, i) => { cur.push(w); const end = /[.,?!:]$/.test(w.text) || cur.length >= 4 || cur.map(x => x.text).join(' ').length > 22; if (end || i === S.words.length - 1) { chunks.push({ t0: cur[0].start, t1: cur[cur.length - 1].end, text: cur.map(x => x.text).join(' ') }); cur = []; } });
      chunks.forEach((c, i) => { c.t1 = Math.max(c.t1, (chunks[i + 1] ? Math.min(chunks[i + 1].t0, c.t1 + .5) : c.t1 + .4)); c.text = c.text.replace(/[,:]$/, ''); });
    }
    // end tag 1.5 s
    const end = E.el('div'); end.id = 'endtag';
    end.innerHTML = `<img id="em" src="assets/mark.svg" class="abs" style="left:400px;top:600px;width:280px;height:280px"><div id="en" class="abs" style="left:0;width:1080px;top:900px;text-align:center;font:600 140px/1 Fraunces;color:#FFF6EA">Clari</div><div id="el1" class="abs" style="left:0;width:1080px;top:1070px;text-align:center;font:600 46px/1.2 Figtree;color:#E9DDF8">Your private symptom diary</div><div id="el2" class="abs" style="left:0;width:1080px;top:1140px;text-align:center;font:700 40px/1.2 Figtree;color:#F7B8CF">Free to start on iPhone and Android</div>`;
    const fontsLoaded = Promise.all(['600 40px Fraunces','700 40px Fraunces','800 40px Fraunces','italic 600 40px Fraunces','italic 500 40px Fraunces','600 40px Figtree','700 40px Figtree','800 40px Figtree','700 40px Caveat','600 40px Caveat','600 40px TT','700 40px TT','800 40px TT'].map(f => document.fonts.load(f)));
    window.ready = fontsLoaded.then(() => {
    window.FORMAT.build(S, E.stage);
    const ink = S.stripInk || '#24103A';
    document.getElementById('stripname').style.color = ink; document.getElementById('country').style.color = S.labelInk || ink; document.getElementById('country').style.opacity = .62;
    capSpan.style.background = S.capBg || 'rgba(36,16,58,.9)'; capSpan.style.color = S.capInk || '#FFF6EA';
    window.seek = function (t) {
      window.FORMAT.seek(t);
      // captions
      const c = chunks.find(c => t >= c.t0 - .05 && t < c.t1);
      if (c && t < S.endAt) { capSpan.textContent = c.text; cap.style.opacity = 1; } else cap.style.opacity = 0;
      // end tag
      const e = lin(t, S.endAt, S.endAt + .3);
      end.style.opacity = t >= S.endAt ? 1 : 0; end.style.clipPath = `inset(${100 * (1 - E.eio(e))}% 0 0 0)`;
      const m = E.eoq(lin(t, S.endAt + .1, S.endAt + .6)); E.set(document.getElementById('em'), { y: 40 * (1 - m), s: .8 + .2 * E.back(clamp(m)), o: m });
      const n = E.eoq(lin(t, S.endAt + .2, S.endAt + .7)); E.set(document.getElementById('en'), { y: 30 * (1 - n), o: n });
      const l = E.eoq(lin(t, S.endAt + .3, S.endAt + .8)); E.set(document.getElementById('el1'), { y: 24 * (1 - l), o: l }); E.set(document.getElementById('el2'), { y: 24 * (1 - l), o: l });
      strip.style.opacity = 1 - lin(t, S.endAt, S.endAt + .2);
    };
    return Promise.all([...document.images].map(i => i.decode().catch(() => { }))).then(() => { window.seek(0); });
    });
  });
})();
