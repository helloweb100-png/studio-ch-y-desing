/* ==========================================================================
   STUDIO CH & DESIGN — motor de movimiento propio (sin librerías externas)
   Principios: el contenido es visible por defecto; cada efecto es una mejora
   con respaldo. Un solo listener de scroll (rAF) y respaldos por geometría.
   ========================================================================== */

/* Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos). */
const WHATSAPP_NUMERO = "525532530080";

(function () {
  'use strict';
  window.__ok = true;

  const d = document, root = d.documentElement;
  root.classList.add('js');
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const safe = fn => { try { fn(); } catch (e) { if (window.console) console.warn(e); } };
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (RM) root.classList.add('rm');
  const FINE = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  const isMobile = () => innerWidth < 900;
  const STICKY = () => root.classList.contains('js') && !root.classList.contains('rm');
  let vh = innerHeight, vw = innerWidth;

  /* ---------------- WhatsApp ---------------- */
  const HAS_WA = /^\d{10,15}$/.test(WHATSAPP_NUMERO);
  const waUrl = t => 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(t);
  safe(() => {
    if (!HAS_WA) { root.classList.add('no-wa'); }
    $$('[data-wa]').forEach(a => {
      if (!HAS_WA) { a.hidden = true; return; }
      a.href = waUrl(a.dataset.wa || 'Hola, vi su página y quiero cotizar un proyecto.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  });

  /* ---------------- Cargador (≤ 2.3 s) ---------------- */
  let loaderDone = false;
  const finishLoader = () => {
    if (loaderDone) return; loaderDone = true;
    const L = $('#loader');
    root.classList.add('ready');
    d.dispatchEvent(new Event('loader:done'));
    if (L) setTimeout(() => L.remove(), 600);
  };
  safe(() => {
    const L = $('#loader');
    if (!L || RM) { if (L) L.remove(); finishLoader(); return; }
    const pct = $('#ldPct'), bar = $('#ldBar');
    const t0 = performance.now(), DUR = 1700;
    let opened = false;
    const tick = setInterval(() => {
      const p = clamp((performance.now() - t0) / DUR);
      const e = 1 - Math.pow(1 - p, 2);
      if (pct) pct.textContent = String(Math.round(e * 100)).padStart(3, '0');
      if (bar) bar.style.transform = 'scaleX(' + e + ')';
      if (p >= 1 && !opened) { opened = true; clearInterval(tick); L.classList.add('open'); finishLoader(); }
    }, 40);
    setTimeout(() => { if (!opened) { opened = true; clearInterval(tick); L.classList.add('open'); finishLoader(); } }, 2200);
  });

  /* Entrada del hero tras el cargador (con respaldo) */
  const hero = $('#inicio');
  const goHero = () => hero && hero.classList.add('go');
  d.addEventListener('loader:done', goHero);
  setTimeout(goHero, 3200);

  /* ---------------- Header, menú, progreso ---------------- */
  const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
  };
  safe(() => {
    if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    d.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    addEventListener('resize', () => { if (innerWidth >= 1000) setMenu(false); });
  });

  /* ---------------- Cursor chevrón ---------------- */
  safe(() => {
    const cur = $('#cur');
    if (!cur || !FINE || RM) return;
    root.classList.add('has-cur');
    const lbl = $('span', cur);
    let x = -100, y = -100, tx = -100, ty = -100;
    d.addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      const t = e.target.closest ? e.target.closest('[data-cur]') : null;
      cur.classList.toggle('big', !!t);
      if (t && lbl) lbl.textContent = 'VER';
    }, { passive: true });
    (function loop() {
      x += (tx - x) * .2; y += (ty - y) * .2;
      cur.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      requestAnimationFrame(loop);
    })();
  });

  /* ---------------- Títulos en máscara + revelados ---------------- */
  safe(() => {
    $$('.split').forEach(h => {
      const words = h.textContent.trim().split(/\s+/);
      h.setAttribute('aria-label', h.textContent.trim());
      h.innerHTML = words.map((w, i) => '<span class="wm" aria-hidden="true"><span class="wi" style="--i:' + i + '">' + w + '</span></span>').join(' ');
    });
  });
  const revealEls = $$('.rv, .split');
  const reveal = el => el.classList.add('in');
  safe(() => {
    if (!('IntersectionObserver' in window)) { revealEls.forEach(reveal); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
    }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  });
  /* Respaldo por geometría: nada se queda oculto */
  const revealByGeometry = () => {
    revealEls.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > 0) reveal(el);
    });
  };
  setTimeout(revealByGeometry, 900);
  setTimeout(revealByGeometry, 2000);
  setTimeout(() => revealEls.forEach(reveal), 7000);

  /* ---------------- Hero: carrusel, partículas, parallax ---------------- */
  let heroVis = true;
  safe(() => {
    if (!hero) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => {
        heroVis = e.isIntersecting; hero.classList.toggle('paused', !heroVis);
      })).observe(hero);
    }
    /* carrusel */
    const imgs = $$('.hc-frame img'), n = $('#hcN'); let k = 0;
    if (imgs.length > 1 && !RM) {
      setInterval(() => {
        if (!heroVis || d.hidden) return;
        imgs[k].classList.remove('on'); k = (k + 1) % imgs.length;
        void imgs[k].offsetWidth; imgs[k].classList.add('on');
        if (n) n.textContent = '0' + (k + 1);
      }, 3600);
    }
    /* parallax con mouse / orientación */
    const em = $('#emP');
    if (em && !RM) {
      if (FINE) {
        hero.addEventListener('mousemove', e => {
          em.style.setProperty('--mx', ((e.clientX / vw) * 2 - 1).toFixed(3));
          em.style.setProperty('--my', ((e.clientY / vh) * 2 - 1).toFixed(3));
        }, { passive: true });
      } else if ('DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function') {
        addEventListener('deviceorientation', e => {
          if (e.gamma == null) return;
          em.style.setProperty('--mx', clamp(e.gamma / 30, -1, 1).toFixed(3));
          em.style.setProperty('--my', clamp((e.beta - 45) / 30, -1, 1).toFixed(3));
        }, { passive: true });
      }
    }
    /* partículas */
    const cv = $('#fx');
    if (!cv || !cv.getContext || RM) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, P = [];
    const low = isMobile() || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const COUNT = isMobile() ? 28 : (low ? 40 : 70);
    const mk = (init) => ({
      x: Math.random() * W, y: init ? Math.random() * H : H + 10,
      r: .8 + Math.random() * 2.2, vy: .25 + Math.random() * .9, ph: Math.random() * 6.28,
      c: Math.random() < .55 ? '242,138,24' : '64,189,175', a: .35 + Math.random() * .55
    });
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      P = Array.from({ length: COUNT }, () => mk(true));
    };
    size();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 200); });
    let last = performance.now();
    (function frame(t) {
      requestAnimationFrame(frame);
      if (!heroVis || d.hidden) { last = t; return; }
      const dt = Math.min(48, t - last) / 16.7; last = t;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.vy * dt; p.ph += .02 * dt; p.x += Math.sin(p.ph) * .35 * dt;
        if (p.y < -10) Object.assign(p, mk(false));
        const fl = .6 + .4 * Math.sin(p.ph * 3);
        ctx.fillStyle = 'rgba(' + p.c + ',' + (p.a * .18 * fl).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(' + p.c + ',' + (p.a * fl).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    })(last);
  });

  /* ---------------- Botones magnéticos ---------------- */
  safe(() => {
    if (!FINE || RM) return;
    $$('.btn').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1) * 8;
        const dy = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1) * 6;
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  });

  /* ---------------- Manifiesto: palabras ---------------- */
  const mfText = $('#mfText');
  let mfWords = [];
  safe(() => {
    if (!mfText) return;
    const walk = (node, key) => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = d.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(d.createTextNode(' ')); return; }
            const s = d.createElement('span'); s.className = 'w' + (key ? ' key' : ''); s.textContent = tok;
            if (key === 2) s.classList.add('k2');
            frag.appendChild(s); mfWords.push(s);
          });
          ch.replaceWith(frag);
        } else if (ch.classList && ch.classList.contains('key')) {
          const idx = $$('.key', mfText).indexOf(ch);
          const w = d.createElement('span'); w.className = 'w key' + (idx === 1 ? ' k2' : ''); w.textContent = ch.textContent;
          ch.replaceWith(w); mfWords.push(w);
        }
      });
    };
    walk(mfText, 0);
    mfText.setAttribute('aria-label', mfText.textContent);
    mfWords.forEach(w => w.style.setProperty('--v', 0));
  });

  /* ---------------- Servicios (acordeón / tarjetas apiladas) ---------------- */
  const svPans = $$('.sv-p');
  let svCur = 0, svPause = 0, svVis = false;
  const svSet = i => {
    svCur = i;
    svPans.forEach((p, j) => {
      const on = isMobile() ? true : j === i;
      p.classList.toggle('on', j === i);
      const b = $('.sv-t', p); if (b) b.setAttribute('aria-expanded', String(on));
    });
  };
  safe(() => {
    if (!svPans.length) return;
    svPans.forEach((p, i) => {
      const b = $('.sv-t', p);
      b.addEventListener('click', () => { svPause = Date.now() + 9000; svSet(i); });
      b.addEventListener('focus', () => { svPause = Date.now() + 9000; if (!isMobile()) svSet(i); });
      p.addEventListener('mouseenter', () => { if (FINE && !isMobile()) { svPause = Date.now() + 9000; svSet(i); } });
      const link = $('.more', p); if (link) link.addEventListener('focus', () => { svPause = Date.now() + 9000; if (!isMobile()) svSet(i); });
    });
    svSet(0);
    addEventListener('resize', () => svSet(svCur));
    const sv = $('#sv');
    if (sv && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { svVis = e.isIntersecting; })).observe(sv);
    else svVis = true;
    if (!RM) setInterval(() => {
      if (isMobile() || !svVis || d.hidden || Date.now() < svPause) return;
      svSet((svCur + 1) % svPans.length);
    }, 4500);
  });

  /* ---------------- Anatomía ---------------- */
  const AN = [{ x: 87, y: 17 }, { x: 16, y: 37 }, { x: 10, y: 57 }, { x: 62, y: 45 }, { x: 67, y: 68 }, { x: 32, y: 84 }];
  const anTrack = $('#anTrack'), cam = $('#cam');
  const anCards = $$('#anCards li'), anMarks = $$('#anMarks i'), hots = $$('.hot');
  let anStep = -1;
  safe(() => {
    hots.forEach(h => h.addEventListener('click', () => {
      if (!STICKY() || !anTrack) return;
      const s = +h.dataset.s, r = anTrack.getBoundingClientRect();
      const total = anTrack.offsetHeight - vh;
      const top = scrollY + r.top + total * ((s + .5) / 7);
      scrollTo({ top, behavior: 'smooth' });
    }));
  });
  const anUpdate = () => {
    if (!anTrack || !cam) return;
    if (!STICKY()) { cam.style.transform = ''; cam.style.removeProperty('--inv'); return; }
    const p = prog(anTrack), step = clamp(Math.floor(p * 7), 0, 6);
    if (step === anStep) return; anStep = step;
    let s = 1, tx = 0, ty = 0;
    if (step > 0) {
      const pt = AN[step - 1]; s = isMobile() ? 2.3 : 1.9;
      tx = clamp(50 - s * pt.x, 100 - 100 * s, 0); ty = clamp(50 - s * pt.y, 100 - 100 * s, 0);
    }
    cam.style.transform = 'translate(' + tx.toFixed(2) + '%,' + ty.toFixed(2) + '%) scale(' + s + ')';
    cam.style.setProperty('--inv', (1 / s).toFixed(3));
    hots.forEach((h, i) => h.classList.toggle('on', i === step - 1));
    anCards.forEach((c, i) => c.classList.toggle('on', i === step));
    anMarks.forEach((m, i) => m.classList.toggle('on', i < step));
  };

  /* ---------------- Proceso ---------------- */
  const prTrack = $('#prTrack'), proc = $('#proceso');
  const prSteps = $$('#prSteps li'), prLine = $('#prLine'), prCta = $('.pr-cta');
  let prStep = -1;
  const prUpdate = () => {
    if (!prTrack || !proc) return;
    if (!STICKY()) return;
    const p = prog(prTrack);
    if (prLine) prLine.style.setProperty('--p', p.toFixed(3));
    const step = clamp(Math.floor(p * 5.2), 0, 4);
    if (step === prStep) return; prStep = step;
    for (let i = 1; i <= 5; i++) proc.classList.toggle('on-' + i, i <= step + 1);
    prSteps.forEach((s, i) => s.classList.toggle('on', i === step));
    if (prCta) prCta.classList.toggle('show', step === 4);
  };

  /* ---------------- Galería: parallax + lightbox ---------------- */
  const galWrap = $('#galWrap'), gcols = $$('.gcol');
  const galUpdate = () => {
    if (!galWrap) return;
    if (isMobile() || RM) { gcols.forEach(c => c.style.transform = ''); return; }
    const r = galWrap.getBoundingClientRect();
    if (r.bottom < -300 || r.top > vh + 300) return;
    const c = r.top + r.height / 2;
    gcols.forEach(col => {
      const sp = parseFloat(col.dataset.speed) || 1;
      const y = clamp((vh / 2 - c) * (1 - sp), -200, 200);
      col.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    });
  };
  safe(() => {
    const items = $$('.gi'), dlg = $('#lb'), im = $('#lbImg'), cnt = $('#lbCnt');
    if (!dlg || !items.length) return;
    let idx = 0, lastFocus = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      const src = $('img', items[idx]);
      im.src = src.currentSrc || src.src; im.alt = src.alt;
      cnt.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0') + ' · ' + $('span', items[idx]).textContent;
    };
    const open = i => {
      lastFocus = d.activeElement; show(i);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      d.body.style.overflow = 'hidden';
    };
    const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    dlg.addEventListener('close', () => { d.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    $('#lbX').addEventListener('click', close);
    $('#lbP').addEventListener('click', () => show(idx - 1));
    $('#lbN').addEventListener('click', () => show(idx + 1));
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    let sx = 0;
    dlg.addEventListener('touchstart', e => { sx = e.changedTouches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    /* inclinación 3D (escritorio) */
    if (FINE && !RM) items.forEach(it => {
      it.addEventListener('mousemove', e => {
        const r = it.getBoundingClientRect();
        it.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(2) + 'deg');
        it.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2) + 'deg');
      });
      it.addEventListener('mouseleave', () => { it.style.setProperty('--rx', '0deg'); it.style.setProperty('--ry', '0deg'); });
    });
  });

  /* ---------------- FAQ ---------------- */
  safe(() => {
    $$('.fi').forEach(fi => {
      const b = $('button', fi);
      b.addEventListener('click', () => {
        const open = !fi.classList.contains('open');
        fi.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
      });
    });
  });

  /* ---------------- Formulario → WhatsApp ---------------- */
  safe(() => {
    const f = $('#ctForm'); if (!f) return;
    if (!HAS_WA) { f.hidden = true; return; }
    const val = n => (f.elements[n] ? f.elements[n].value.trim() : '');
    const bad = (n, msg) => {
      const fld = f.elements[n].closest('.fld'); fld.classList.toggle('bad', !!msg);
      const e = $('.err', fld); if (e) e.textContent = msg || '';
      if (f.elements[n].setAttribute) f.elements[n].setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    ['nombre', 'tipo'].forEach(n => f.elements[n].addEventListener('input', () => bad(n, '')));
    f.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = val('nombre'), marca = val('marca'), tipo = val('tipo'), fecha = val('fecha'), msg = val('mensaje');
      bad('nombre', nombre ? '' : 'Dinos tu nombre para saludarte.');
      bad('tipo', tipo ? '' : 'Elige qué tipo de proyecto tienes.');
      if (!nombre || !tipo) { (f.querySelector('.bad input,.bad select') || {}).focus && f.querySelector('.bad input,.bad select').focus(); return; }
      const texto = 'Hola, soy ' + nombre + (marca ? ' de ' + marca : '') + '. Quiero cotizar: ' + tipo + '.' +
        (fecha ? ' Fecha del evento: ' + fecha + '.' : '') + (msg ? ' Detalles: ' + msg + '.' : '');
      const ok = $('#ctOk'); if (ok) ok.hidden = false;
      const url = waUrl(texto);
      const w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
  });

  /* ---------------- WhatsApp flotante ---------------- */
  safe(() => {
    const bub = $('#waBub'); if (!bub || !HAS_WA) return;
    setTimeout(() => { bub.classList.add('show'); setTimeout(() => bub.classList.remove('show'), 5000); }, 6000);
  });

  /* ---------------- Motor de scroll (un solo rAF) ---------------- */
  function prog(el) {
    const r = el.getBoundingClientRect(), t = r.height - vh;
    return t > 0 ? clamp(-r.top / t) : 0;
  }
  const near = el => { const r = el.getBoundingClientRect(); return r.top < vh * 1.5 && r.bottom > -vh * .5; };
  const bar = $('#progress i'), ribbon = $('#ribbon');
  const mfTrack = $('#mfTrack'), mfImg = $('#mfImg'), mfCta = $('#mfCta');
  const pjTrack = $('#pjTrack'), scenes = $$('.scene'), pjHead = $('#pjHead'), pjCta = $('#pjCta');
  const hsSec = $('#escenarios'), hsTrack = $('#hsTrack'), bdWords = $('#bdWords span');
  const footBig = $('#footBig');
  let lastY = scrollY, sk = 0, skRaf = 0;

  function update() {
    vh = innerHeight; vw = innerWidth;
    const y = scrollY, doc = root.scrollHeight - vh;
    /* barra LED */
    safe(() => { if (bar) bar.style.transform = 'scaleX(' + (doc > 0 ? clamp(y / doc) : 0).toFixed(4) + ')'; });
    /* header oculta al bajar */
    safe(() => {
      if (hdr && !root.classList.contains('menu-open')) hdr.classList.toggle('hide', y > lastY + 4 && y > 240);
      if (hdr && y < lastY - 4) hdr.classList.remove('hide');
    });
    /* cinta: skew por velocidad */
    safe(() => {
      if (!ribbon || RM) return;
      sk = clamp((y - lastY) * .12, -4, 4);
      ribbon.style.setProperty('--sk', sk.toFixed(2) + 'deg');
      cancelAnimationFrame(skRaf);
      const decay = () => { sk *= .88; ribbon.style.setProperty('--sk', sk.toFixed(2) + 'deg'); if (Math.abs(sk) > .05) skRaf = requestAnimationFrame(decay); else ribbon.style.setProperty('--sk', '0deg'); };
      skRaf = requestAnimationFrame(decay);
    });
    lastY = y;

    /* manifiesto */
    safe(() => {
      if (!mfTrack || !STICKY() || !near(mfTrack)) return;
      const p = prog(mfTrack), q = clamp(p / .7), N = mfWords.length;
      mfWords.forEach((w, i) => {
        const v = clamp(q * (N + 3) - i);
        w.style.setProperty('--v', v.toFixed(2));
        w.classList.toggle('full', v > .98);
      });
      const o = ease(clamp((p - .2) / .7));
      if (mfImg) mfImg.style.setProperty('--k', (1 - o).toFixed(3));
      if (mfCta) mfCta.classList.toggle('show', p > .82);
    });
    if (!STICKY() && mfTrack) safe(() => { mfWords.forEach(w => w.style.setProperty('--v', 1)); });

    /* proyectos: zoom a pantalla completa */
    safe(() => {
      if (!pjTrack || !STICKY() || !near(pjTrack)) return;
      const p = prog(pjTrack), n = scenes.length;
      scenes.forEach((s, i) => {
        const raw = p * n - i;
        const o = raw <= 0 ? 0 : ease(clamp(raw / .6));
        let op = raw <= 0 ? 0 : 1;
        if (i < n - 1 && raw > .85) op = clamp(1 - (raw - .85) / .15);
        s.style.setProperty('--k', (1 - o).toFixed(3));
        s.style.setProperty('--s', (1 + .3 * (1 - o)).toFixed(3));
        s.style.opacity = op.toFixed(2);
        s.style.zIndex = 2 + i;
        const cap = $('.cap', s); if (cap) cap.style.opacity = clamp((raw - .45) / .25).toFixed(2);
      });
      if (pjHead) pjHead.style.opacity = clamp(1 - (p * n - .05) / .2).toFixed(2);
      if (pjCta) pjCta.classList.toggle('show', p > .86);
    });

    safe(anUpdate);
    safe(prUpdate);

    /* tarjetas apiladas de servicios (móvil) */
    safe(() => {
      if (!isMobile() || RM || !svPans.length) { svPans.forEach(p => p.style.transform = ''); return; }
      svPans.forEach((p, i) => {
        const nx = svPans[i + 1];
        if (!nx) { p.style.transform = ''; return; }
        const dd = nx.getBoundingClientRect().top - p.getBoundingClientRect().top;
        const c = clamp(1 - (dd - 14) / (vh * .6));
        p.style.transform = 'scale(' + (1 - .05 * c).toFixed(3) + ')';
      });
    });

    /* franja horizontal */
    safe(() => {
      if (!hsSec || !hsTrack || !STICKY()) { if (hsTrack) hsTrack.style.transform = ''; return; }
      const r = hsSec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const pr = clamp((vh - r.top) / (vh + r.height));
      const max = Math.max(0, hsTrack.scrollWidth - (vw - 20));
      hsTrack.style.transform = 'translate3d(' + (-max * pr).toFixed(1) + 'px,0,0)';
      if (bdWords) bdWords.style.setProperty('--bx', (-300 + pr * 700).toFixed(1) + 'px');
    });

    safe(galUpdate);

    /* pie: palabra que se rellena */
    safe(() => {
      if (!footBig) return;
      if (RM) { footBig.style.setProperty('--f', 1); return; }
      const r = footBig.getBoundingClientRect();
      footBig.style.setProperty('--f', clamp((vh - r.top) / (vh * .75)).toFixed(3));
    });
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); revealByGeometry(); });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { anStep = -1; prStep = -1; onScroll(); });
  addEventListener('load', () => { anStep = -1; prStep = -1; update(); revealByGeometry(); });
  update();
  setTimeout(() => { anStep = -1; prStep = -1; update(); }, 600);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { anStep = -1; prStep = -1; update(); });
})();
