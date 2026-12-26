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
  var hint = document.getElementById('markHint');
  if (!pad || !line) return;
  var wall = pad.closest ? pad.closest('.mark') : null;
  var TEXT_IDLE = 'كمال كان هنا';
  var TEXT_MARKED = 'كمال وملاك كانو هنا';
  var HINT_MARKED = 'حطي الإصبع ديالك';
  var marked = false, active = false, moved = false, raf = 0, p = 0, sx = 0, sy = 0, holdTimer = 0;

  function setP(v) { p = v; pad.style.setProperty('--p', v.toFixed(3)); }

  function glide(to, ms) {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var from = p, t0 = performance.now();
    if (reduce || !ms) { setP(to); return; }
    (function step() {
      var k = (performance.now() - t0) / ms;
      if (k >= 1) { raf = 0; setP(to); return; }
      var e = 1 - (1 - k) * (1 - k);
      setP(from + (to - from) * e);
      raf = requestAnimationFrame(step);
    })();
  }

  function origin(e) {
    var r = pad.getBoundingClientRect();
    var x = r.width ? ((e.clientX - r.left) / r.width) * 100 : 50;
    var y = r.height ? ((e.clientY - r.top) / r.height) * 100 : 50;
    if (!isFinite(x) || !isFinite(y)) { x = 50; y = 50; }
    x = Math.max(10, Math.min(90, x));
    y = Math.max(10, Math.min(90, y));
    pad.style.setProperty('--mx', x.toFixed(1) + '%');
    pad.style.setProperty('--my', y.toFixed(1) + '%');
  }

  function ripple() {
    pad.classList.remove('land');
    void pad.offsetWidth;
    pad.classList.add('land');
    setTimeout(function () { pad.classList.remove('land'); }, 1300);
  }

  function land() {
    if (marked) return;
    marked = true;
    active = false;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
    pad.classList.remove('holding');
    glide(1, 300);
    ripple();
    if (wall) wall.classList.add('done');
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (e) {} }
    line.classList.add('swap');
    if (hint) hint.classList.add('swap');
    setTimeout(function () {
      line.textContent = TEXT_MARKED;
      if (hint) hint.textContent = HINT_MARKED;
      line.classList.remove('swap');
      if (hint) hint.classList.remove('swap');
    }, 240);
  }

  function abort() {
    active = false;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
    pad.classList.remove('holding');
    glide(0, 260);
  }

  function press(e) {
    if (e.pointerType === 'mouse' && e.button > 0) return;
    if (marked) { ripple(); return; }
    active = true;
    moved = false;
    sx = e.clientX; sy = e.clientY;
    origin(e);
    pad.classList.add('holding');
    glide(0.62, 240);
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = setTimeout(function () {
      holdTimer = 0;
      if (active && !moved) land();
    }, 650);
    try { pad.setPointerCapture(e.pointerId); } catch (err) {}
  }

  function lift() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
    if (!active) return;
    if (marked) { active = false; pad.classList.remove('holding'); return; }
    if (moved) { abort(); return; }
    land();
  }

  function move(e) {
    if (!active) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (dx * dx + dy * dy > 144) { moved = true; abort(); }
  }

  if (window.PointerEvent) {
    pad.addEventListener('pointerdown', press);
    pad.addEventListener('pointermove', move);
    pad.addEventListener('pointerup', lift);
    pad.addEventListener('pointercancel', function () {
      if (!active) return;
      if (moved) abort(); else land();
    });
  } else {
    pad.addEventListener('touchstart', function (e) {
      var t = e.changedTouches && e.changedTouches[0];
      if (t) press({ clientX: t.clientX, clientY: t.clientY, pointerType: 'touch', button: 0, pointerId: 1 });
    }, { passive: true });
    pad.addEventListener('touchmove', function (e) {
      var t = e.changedTouches && e.changedTouches[0];
      if (t) move({ clientX: t.clientX, clientY: t.clientY });
    }, { passive: true });
    pad.addEventListener('touchend', lift);
    pad.addEventListener('touchcancel', function () { if (active) abort(); });
  }
  pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  pad.addEventListener('click', function (e) {
    if (marked) return;
    if (!e.clientX && !e.clientY) {
      pad.style.setProperty('--mx', '50%');
      pad.style.setProperty('--my', '50%');
    }
    land();
  });
  line.textContent = TEXT_IDLE;
})();

/* ---------- wishes photos: tap to lift one ---------- */
(function () {
  'use strict';
  var pile = document.querySelector('.pile');
  if (!pile) return;
  var figs = Array.prototype.slice.call(pile.querySelectorAll('figure'));
  var current = null;

  function setLift(f) {
    var next = (current === f) ? null : f;
    if (current) {
      current.classList.remove('lifted');
      current.setAttribute('aria-pressed', 'false');
    }
    current = next;
    if (current) {
      current.classList.add('lifted');
      current.setAttribute('aria-pressed', 'true');
    }
  }

  for (var i = 0; i < figs.length; i++) {
    (function (f) {
      f.setAttribute('tabindex', '0');
      f.setAttribute('role', 'button');
      f.setAttribute('aria-pressed', 'false');
      f.addEventListener('click', function () { setLift(f); });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          setLift(f);
        }
      });
    })(figs[i]);
  }
})();

/* ---------- scroll cue under the greeting ---------- */
(function () {
  'use strict';
  var cue = document.getElementById('scrollCue');
  if (!cue) return;
  var hidden = false;
  function check() {
    if (hidden) return;
    if (window.pageYOffset > 40) {
      hidden = true;
      cue.classList.add('gone');
      window.removeEventListener('scroll', check);
    }
  }
  window.addEventListener('scroll', check, { passive: true });
  check();
})();

/* ---------- cake, days counter, voice note ---------- */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* cake: one tap blows the candle out */
  var cake = document.getElementById('cake');
  var cakeBtn = document.getElementById('cakeBtn');
  var confetti = document.getElementById('confetti');
  var blown = false;

  function burst() {
    if (!confetti || reduce) return;
    var colors = ['#e18ba4', '#c95f7e', '#f0bfcd', '#f7d9a8', '#d9b8e8', '#f6b0c4'];
    for (var i = 0; i < 30; i++) {
      var s = document.createElement('i');
      var a = (i * 360 / 30 + (Math.random() * 26 - 13)) * Math.PI / 180;
      var r = 46 + Math.random() * 58;
      s.style.setProperty('--dx', (Math.cos(a) * r).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * r - 54).toFixed(0) + 'px');
      s.style.setProperty('--rot', (Math.random() * 700 - 350).toFixed(0) + 'deg');
      s.style.setProperty('--d', (1.05 + Math.random() * 0.85).toFixed(2) + 's');
      s.style.setProperty('--dl', (Math.random() * 0.16).toFixed(2) + 's');
      s.style.width = (5 + Math.round(Math.random() * 4)) + 'px';
      s.style.height = (7 + Math.round(Math.random() * 5)) + 'px';
      s.style.background = colors[i % colors.length];
      confetti.appendChild(s);
    }
    setTimeout(function () { confetti.innerHTML = ''; }, 2800);
  }

  function blow() {
    if (!cake || blown) return;
    blown = true;
    cake.classList.add('done');
    if (navigator.vibrate) { try { navigator.vibrate(16); } catch (e) {} }
    burst();
  }

  if (cakeBtn) cakeBtn.addEventListener('click', blow);

  /* days together + his voice: one section, each part appears when it is ready */
  var gifts = document.getElementById('gifts');
  var giftsTitle = document.getElementById('giftsTitle');
  var giftsSep = document.getElementById('giftsSep');
  var days = document.getElementById('days');
  var daysNum = document.getElementById('daysNum');
  var voice = document.getElementById('voice');
  var note = document.getElementById('note');
  var vbtn = document.getElementById('voiceBtn');
  var wave = document.getElementById('voiceWave');

  function openGifts() {
    if (gifts) gifts.hidden = false;
    if (giftsSep) giftsSep.hidden = !(days && !days.hidden);
  }

  if (days && daysNum) {
    var raw = (days.getAttribute('data-start') || '').trim();
    var from = raw ? Date.parse(raw + 'T00:00:00') : NaN;
    if (!isNaN(from)) {
      var n = Math.floor((Date.now() - from) / 86400000) + 1;
      if (n < 1) n = 1;
      daysNum.textContent = String(n);
      var dateEl = document.getElementById('daysDate');
      if (dateEl) {
        try {
          dateEl.textContent = new Intl.DateTimeFormat('ar-MA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(from));
        } catch (e) {
          dateEl.textContent = raw;
        }
      }
      days.hidden = false;
      if (giftsTitle) giftsTitle.hidden = false;
    }
  }

  if (voice && note && vbtn) {
    if (wave) {
      for (var i = 0; i < 26; i++) {
        var bar = document.createElement('i');
        bar.style.setProperty('--h', (7 + ((i * 5) % 17)).toFixed(0) + 'px');
        bar.style.setProperty('--dl', ((i % 9) * 0.07).toFixed(2) + 's');
        wave.appendChild(bar);
      }
    }
    note.addEventListener('loadedmetadata', function () { vbtn.disabled = false; });
    note.addEventListener('error', function () { vbtn.disabled = true; });

    var song = document.getElementById('song');
    var resumeSong = false;

    vbtn.addEventListener('click', function () {
      if (note.paused) {
        if (song && !song.paused) { resumeSong = true; song.pause(); }
        var pr = note.play();
        if (pr && pr.catch) pr.catch(function () {});
      } else {
        note.pause();
      }
    });
    note.addEventListener('play', function () {
      voice.classList.add('is-playing');
      vbtn.setAttribute('aria-pressed', 'true');
    });
    note.addEventListener('pause', function () {
      voice.classList.remove('is-playing');
      vbtn.setAttribute('aria-pressed', 'false');
    });
    note.addEventListener('ended', function () {
      voice.classList.remove('is-playing');
      vbtn.setAttribute('aria-pressed', 'false');
      if (resumeSong && song && !song.muted) {
        resumeSong = false;
        var pr = song.play();
        if (pr && pr.catch) pr.catch(function () {});
      }
    });
  }

  openGifts();
})();
