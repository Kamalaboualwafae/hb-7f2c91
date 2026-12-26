(function () {
  'use strict';
  var gate = document.getElementById('gate');
  var enter = document.getElementById('enter');
  var audio = document.getElementById('song');
  var mute = document.getElementById('mute');
  var petals = document.getElementById('petals');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- falling petals ---------- */
  if (petals && !reduce) {
    var n = window.innerWidth < 420 ? 12 : 16;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      p.className = 'petal';
      var w = 7 + (i % 5) * 2.4;
      p.style.setProperty('--w', w.toFixed(1) + 'px');
      p.style.setProperty('--o', (0.24 + ((i * 7) % 5) * 0.07).toFixed(2));
      p.style.setProperty('--d', (11 + (i * 3.7) % 9).toFixed(1) + 's');
      p.style.setProperty('--dl', (-(i * 2.3) % 12).toFixed(1) + 's');
      p.style.setProperty('--dx', ((i % 2 ? 1 : -1) * (18 + (i * 11) % 60)) + 'px');
      p.style.left = ((i * 6.4 + 4) % 94).toFixed(1) + '%';
      frag.appendChild(p);
    }
    petals.appendChild(frag);
  }

  /* ---------- music + reveal ---------- */
  var VOLUME = 0.32;
  var started = false;
  var muted = false;

  function setMuted(v, label) {
    muted = v;
    audio.muted = v;
    mute.classList.toggle('is-muted', v);
    mute.setAttribute('aria-pressed', v ? 'true' : 'false');
    mute.setAttribute('aria-label', v ? 'تشغيل الموسيقى' : 'كتم الموسيقى');
    if (!v && started && audio.paused) {
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
  }

  function start() {
    if (started) return;
    started = true;
    audio.volume = VOLUME;
    audio.muted = false;
    var pr = audio.play();
    if (pr && pr.catch) {
      pr.catch(function () { setMuted(true); });
    }
    var seal = document.getElementById('seal');
    if (seal) { seal.classList.add('beat'); }
    var burst = document.getElementById('burst');
    if (burst && !reduce) {
      for (var k = 0; k < 14; k++) {
        var b = document.createElement('i');
        b.style.setProperty('--a', (k * 360 / 14) + 'deg');
        b.style.animationDelay = (k % 4) * 0.03 + 's';
        burst.appendChild(b);
      }
      setTimeout(function () { burst.innerHTML = ''; }, 1700);
    }
    gate.classList.add('hide');
    document.body.classList.remove('locked');
    mute.hidden = false;
    setTimeout(function () { gate.style.display = 'none'; }, 900);
    measure();
    lastY = -1;
    frame();
  }

  enter.addEventListener('click', start);
  gate.addEventListener('click', start);

  mute.addEventListener('click', function () { setMuted(!muted); });

  /* ---------- scroll-linked photo motion ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var centers = [], widths = [], heights = [], vh, vw;
  var raf = 0, lastY = -1;

  function measure() {
    vh = window.innerHeight;
    vw = document.documentElement.clientWidth;
    for (var i = 0; i < shots.length; i++) {
      var el = shots[i];
      var top = 0;
      // Layout offsets ignore the rotation already applied to the photo.
      for (var node = el; node; node = node.offsetParent) top += node.offsetTop;
      widths[i] = el.offsetWidth;
      heights[i] = el.offsetHeight;
      centers[i] = top + heights[i] / 2;
    }
  }

  function frame() {
    raf = 0;
    var y = window.pageYOffset;
    if (y === lastY) return;
    lastY = y;
    if (reduce) return;
    var mid = y + vh / 2;
    for (var i = 0; i < shots.length; i++) {
      var distance = centers[i] - mid;
      // Start noticeably tilted; reach level at center and stay there past it.
      var p = Math.min(1, Math.max(0, distance / (vh / 2 + heights[i] * 0.32)));
      var angle = (i % 2 ? 8 : -8) * p * p * (3 - 2 * p);
      var radians = Math.abs(angle) * Math.PI / 180;
      // Fit the tilted rectangle on narrow screens, even for tall portraits.
      var rotatedWidth = widths[i] * Math.cos(radians) + heights[i] * Math.sin(radians);
      var scale = Math.min(1, (vw - 16) / rotatedWidth);
      shots[i].style.transform = 'rotate(' + angle.toFixed(3) + 'deg) scale(' + scale.toFixed(4) + ')';
    }
  }

  function onScroll() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); lastY = -1; onScroll(); });
  window.addEventListener('load', function () { measure(); lastY = -1; frame(); });

  var imgs = document.querySelectorAll('.shot img');
  var t = 0;
  for (var j = 0; j < imgs.length; j++) {
    imgs[j].addEventListener('load', function () {
      clearTimeout(t);
      t = setTimeout(function () { measure(); lastY = -1; onScroll(); }, 80);
    });
  }

  measure();
  frame();
})();

/* ---------- wishes pile drift + fingerprint wall ---------- */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var figs = Array.prototype.slice.call(document.querySelectorAll('.pile figure'));
  if (figs.length && !reduce) {
    var speeds = [], raf = 0;
    for (var i = 0; i < figs.length; i++) speeds.push(((i % 3) - 1) * 0.07);
    var drift = function () {
      raf = 0;
      var pile = document.querySelector('.pile');
      if (!pile) return;
      var vh = window.innerHeight || 1;
      var r = pile.getBoundingClientRect();
      var prog = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
      if (prog > 1) prog = 1;
      if (prog < -1) prog = -1;
      for (var k = 0; k < figs.length; k++) {
        figs[k].style.setProperty('--dy', (prog * speeds[k] * 90).toFixed(2) + 'px');
      }
    };
    var onScroll = function () { if (!raf) raf = requestAnimationFrame(drift); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', drift);
    drift();
  }

  var pad = document.getElementById('pad');
  var line = document.getElementById('markLine');
  if (!pad || !line) return;
  var wall = pad.closest ? pad.closest('.mark') : null;
  var HOLD = 950;
  var TEXT_IDLE = 'كمال كان هنا';
  var TEXT_MARKED = 'كمال وملاك كانو هنا';
  var marked = false, holding = false, raf = 0, startedAt = 0, sx = 0, sy = 0;

  function setP(p) { pad.style.setProperty('--p', p.toFixed(3)); }
  function ripple() {
    pad.classList.add('land');
    setTimeout(function () { pad.classList.remove('land'); }, 1400);
  }
  function frame() {
    raf = 0;
    var p = (performance.now() - startedAt) / HOLD;
    if (p >= 1) { setP(1); land(); return; }
    setP(p);
    raf = requestAnimationFrame(frame);
  }
  function land() {
    holding = false;
    pad.classList.remove('holding');
    marked = true;
    ripple();
    if (wall) wall.classList.add('done');
    if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) {} }
    line.classList.add('swap');
    setTimeout(function () {
      line.textContent = TEXT_MARKED;
      line.classList.remove('swap');
    }, 280);
  }
  function release() {
    if (!holding) return;
    holding = false;
    pad.classList.remove('holding');
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (marked) return;
    var from = parseFloat(pad.style.getPropertyValue('--p')) || 0;
    if (!from) return;
    var t0 = performance.now();
    (function back() {
      var k = (performance.now() - t0) / 340;
      if (k >= 1) { setP(0); return; }
      setP(from * (1 - k) * (1 - k));
      requestAnimationFrame(back);
    })();
  }
  function down(e) {
    if (e.pointerType === 'mouse' && e.button > 0) return;
    if (marked) { ripple(); return; }
    holding = true;
    pad.classList.add('holding');
    startedAt = performance.now();
    sx = e.clientX; sy = e.clientY;
    try { pad.setPointerCapture(e.pointerId); } catch (err) {}
    if (!raf) raf = requestAnimationFrame(frame);
  }
  pad.addEventListener('pointerdown', down);
  pad.addEventListener('pointermove', function (e) {
    if (!holding) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (dx * dx + dy * dy > 196) release();
  });
  pad.addEventListener('pointerup', release);
  pad.addEventListener('pointercancel', release);
  pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  pad.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar') {
      e.preventDefault();
      if (!marked) { setP(1); land(); }
    }
  });
  line.textContent = TEXT_IDLE;
})();
