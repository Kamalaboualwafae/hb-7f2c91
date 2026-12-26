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
    frame();
  }

  enter.addEventListener('click', start);
  gate.addEventListener('click', start);

  mute.addEventListener('click', function () { setMuted(!muted); });

  /* ---------- scroll-linked photo motion ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var tops = [], heights = [], vh = window.innerHeight;
  var raf = 0, lastY = -1;

  function measure() {
    vh = window.innerHeight;
    for (var i = 0; i < shots.length; i++) {
      var el = shots[i];
      var r = el.getBoundingClientRect();
      tops[i] = r.top + window.pageYOffset;
      heights[i] = r.height;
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
      var p = (tops[i] + heights[i] / 2 - mid) / (vh + heights[i]);
      if (p > 0.5) p = 0.5;
      if (p < -0.5) p = -0.5;
      var ty = p * 46;
      var sc = 1 + (0.5 - Math.abs(p)) * 0.055;
      shots[i].style.transform = 'translate3d(0,' + ty.toFixed(2) + 'px,0) scale(' + sc.toFixed(4) + ')';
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
