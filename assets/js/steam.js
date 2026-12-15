/* Home hero: live steam rising from the tajine in the background photo.
   Soft puffs drawn on a canvas over the photo; their source is placed in photo coordinates,
   so it follows the tajine whatever the screen size and crop (object-fit: cover). */
(function () {
  var hero = document.querySelector('.hero');
  var img = hero && hero.querySelector('.hero-bg');
  if (!img || !window.requestAnimationFrame) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var NW = 2016, NH = 1134;               // photo size
  var SRC = { x1: 1330, x2: 1500, y: 640 }; // where the steam leaves the dish (photo pixels)

  var cv = document.createElement('canvas');
  cv.className = 'hero-steam';
  cv.setAttribute('aria-hidden', 'true');
  img.insertAdjacentElement('afterend', cv);
  var ctx = cv.getContext('2d');

  // one soft puff, drawn once and reused
  var puff = document.createElement('canvas');
  puff.width = puff.height = 128;
  (function () {
    var p = puff.getContext('2d');
    var g = p.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,250,240,.8)');
    g.addColorStop(.45, 'rgba(255,248,236,.34)');
    g.addColorStop(1, 'rgba(255,244,228,0)');
    p.fillStyle = g; p.fillRect(0, 0, 128, 128);
  })();

  var W = 0, H = 0, dpr = 1, map = { s: 1, ox: 0, oy: 0 };
  function pct(v, free) { return /%$/.test(v) ? parseFloat(v) / 100 * free : parseFloat(v) || 0; }
  function layout() {
    var hr = hero.getBoundingClientRect(), ir = img.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = hr.width; H = hr.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var s = Math.max(ir.width / NW, ir.height / NH);
    var pos = (getComputedStyle(img).objectPosition || '50% 50%').split(' ');
    map.s = s;
    map.ox = ir.left - hr.left + pct(pos[0], ir.width - NW * s);
    map.oy = ir.top - hr.top + pct(pos[1] || '50%', ir.height - NH * s);
  }

  var parts = [], last = 0, acc = 0, running = false;
  function spawn() {
    var s = map.s;
    parts.push({
      x: map.ox + (SRC.x1 + Math.random() * (SRC.x2 - SRC.x1)) * s,
      y: map.oy + SRC.y * s,
      vy: (34 + Math.random() * 26) * s * 1.5,
      size: (46 + Math.random() * 46) * s * 1.5,
      grow: (34 + Math.random() * 30) * s * 1.5,
      sway: (14 + Math.random() * 22) * s * 1.5,
      drift: (Math.random() - .65) * 10 * s * 1.5,
      f: .6 + Math.random() * .9, ph: Math.random() * 6.28,
      a: .22 + Math.random() * .16, age: 0, life: 4.2 + Math.random() * 2.6
    });
  }
  function frame(t) {
    if (!running) return;
    var dt = Math.min((t - (last || t)) / 1000, .05); last = t;
    acc += dt * 16;
    while (acc > 1) { spawn(); acc--; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen';
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.age += dt;
      if (p.age > p.life) { parts.splice(i, 1); continue; }
      var k = p.age / p.life;
      p.y -= p.vy * dt * (1 - k * .35);
      var x = p.x + p.drift * p.age + Math.sin(p.ph + p.age * p.f) * p.sway * k;
      var size = p.size + p.grow * p.age;
      // fade in fast, out slowly
      var alpha = p.a * Math.min(1, k * 5) * (1 - k) * (1 - k);
      ctx.globalAlpha = alpha;
      ctx.drawImage(puff, x - size / 2, p.y - size / 2, size, size * 1.15);
    }
    requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }
  function stop() { running = false; }

  layout();
  window.addEventListener('resize', layout);
  if (img.complete) layout(); else img.addEventListener('load', layout);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { e[0].isIntersecting && !document.hidden ? start() : stop(); }).observe(hero);
  } else start();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else if (hero.getBoundingClientRect().bottom > 0) start();
  });
})();
