/*!
 * Moroccan (Tetouan) animated day/night background, framework-free.
 * Drop-in for any page:   <script src="/tetouan-bg.js"></script>
 *
 * Which mode is shown (first match wins):
 *   1. ?theme=dark | ?theme=light       in the page URL (used by iframes)
 *   2. localStorage 'baraem_theme_v1'   ('dark' | 'light', written by the main app)
 *   3. light
 * It also reacts live to:  postMessage({type:'theme', theme:'dark'|'light'}) from the parent,
 * to 'storage' events from other tabs, and to  window.TetouanBG.setDark(true|false).
 * While night mode is on, <html> gets the class "night".
 */
(function () {
  'use strict';
  if (window.TetouanBG) return;
  // The quiz window (?embed=quiz) is shown over the first app's own scene: stay out of it.
  if (/[?&]embed=quiz(&|$)/.test(location.search)) return;

  var KEY = 'baraem_theme_v1';
  var root = document.documentElement;

  function fromUrl() {
    try {
      var v = new URLSearchParams(location.search).get('theme');
      return v === 'dark' ? true : v === 'light' ? false : null;
    } catch (e) { return null; }
  }
  function fromStorage() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'dark' ? true : v === 'light' ? false : null;
    } catch (e) { return null; }
  }

  var urlTheme = fromUrl();
  var isDark = urlTheme !== null ? urlTheme : (fromStorage() === true);
  var nightMix = isDark ? 1 : 0;

  function applyClass() { root.classList.toggle('night', isDark); }
  applyClass();

  function setDark(v) { isDark = !!v; applyClass(); }

  // ---- canvas ---------------------------------------------------------
  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;z-index:-1;pointer-events:none';
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  // The canvas lives directly under <html>, so frameworks that rebuild <body> cannot wipe it.
  function mount() {
    if (canvas.parentNode !== root) root.insertBefore(canvas, root.firstChild);
  }
  mount();
  // If anything removes it anyway, put it back.
  new MutationObserver(function () { if (canvas.parentNode !== root) mount(); })
    .observe(root, { childList: true });

  // Apps often paint an opaque background on html/body/#root once they load, hiding the canvas.
  // Make those layers see-through so the animated sky shows behind the whole UI.
  var st = document.createElement('style');
  st.setAttribute('data-tetouan-bg', '');
  st.textContent =
    'html,body,#root,#app,#__next,#app-root,main#root{background:transparent!important;background-image:none!important}';
  (document.head || root).appendChild(st);

  var width = 0, height = 0, tick = 0, raf = 0, pointerX = 0.5, pointerY = 0.5;
  var clouds = [], stars = [], fireflies = [];
  var PALM = [0.2, 0.9, 1.6, 2.3, 3.0, 3.7];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    return 'rgb(' + Math.round(lerp((x >> 16) & 255, (y >> 16) & 255, t)) + ',' +
      Math.round(lerp((x >> 8) & 255, (y >> 8) & 255, t)) + ',' +
      Math.round(lerp(x & 255, y & 255, t)) + ')';
  }

  function initEntities() {
    var i, n = Math.max(3, Math.floor(width / 320));
    clouds = [];
    for (i = 0; i < n; i++) clouds.push({ x: (width / n) * i + Math.random() * 140, y: height * (0.08 + Math.random() * 0.16), scale: 0.7 + Math.random() * 0.55, speed: 0.16 + Math.random() * 0.16 });
    var sc = Math.min(110, Math.floor((width * height) / 9500));
    stars = [];
    for (i = 0; i < sc; i++) stars.push({ x: Math.random() * width, y: Math.random() * height * 0.62, r: 0.8 + Math.random() * 2.1, phase: Math.random() * Math.PI * 2, speed: 0.02 + Math.random() * 0.035, sparkle: i % 9 === 0 });
    fireflies = [];
    for (i = 0; i < 16; i++) fireflies.push({ x: Math.random() * width, y: height * (0.45 + Math.random() * 0.45), vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.25, phase: Math.random() * Math.PI * 2 });
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initEntities();
  }

  function drawSky(mix) {
    var g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, lerpColor('#4aa3e8', '#040b1c', mix));
    g.addColorStop(0.55, lerpColor('#96d2fb', '#091838', mix));
    g.addColorStop(1, lerpColor('#e8f6ff', '#112858', mix));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  function drawSunAndMoon(time, mix, px) {
    var sunX = width * 0.15 + px * 10, sunY = height * 0.14, sa = 1 - mix, i;
    if (sa > 0.02) {
      ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(time * 0.004);
      for (i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = 'rgba(255,225,70,' + (0.28 * sa) + ')';
        ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-5, -52); ctx.lineTo(5, -52); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      var glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 95);
      glow.addColorStop(0, 'rgba(255,232,95,' + (0.75 * sa) + ')');
      glow.addColorStop(0.5, 'rgba(250,204,21,' + (0.25 * sa) + ')');
      glow.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 95, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,224,51,' + (0.95 * sa) + ')';
      ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
    }
    if (mix > 0.02) {
      var mx = width * 0.16 + px * 8, my = height * 0.14;
      var mg = ctx.createRadialGradient(mx, my, 6, mx, my, 88);
      mg.addColorStop(0, 'rgba(254,249,195,' + (0.42 * mix) + ')');
      mg.addColorStop(1, 'rgba(254,249,195,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 88, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(254,243,199,' + (0.95 * mix) + ')';
      ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lerpColor('#96d2fb', '#071430', mix);
      ctx.beginPath(); ctx.arc(mx + 10, my - 5, 22, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawStars(time, mix, px) {
    if (mix <= 0.02) return;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], p = 0.35 + 0.65 * Math.sin(time * s.speed + s.phase);
      var sx = (s.x + px * 6 + width) % width, sy = s.y;
      ctx.fillStyle = 'rgba(255,251,235,' + (p * mix * 0.95) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI * 2); ctx.fill();
      if (s.sparkle && p > 0.75) {
        ctx.strokeStyle = 'rgba(254,240,138,' + (p * mix * 0.8) + ')'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(sx - s.r * 2.6, sy); ctx.lineTo(sx + s.r * 2.6, sy);
        ctx.moveTo(sx, sy - s.r * 2.6); ctx.lineTo(sx, sy + s.r * 2.6);
        ctx.stroke();
      }
    }
  }

  function drawClouds(mix, px) {
    ctx.save();
    ctx.globalAlpha = 0.72 - mix * 0.42;
    ctx.fillStyle = lerpColor('#ffffff', '#183263', mix);
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i], cx = ((c.x + px * 12) % (width + 180)) - 90, cy = c.y;
      ctx.beginPath();
      ctx.arc(cx, cy, 22 * c.scale, 0, Math.PI * 2);
      ctx.arc(cx + 20 * c.scale, cy - 7 * c.scale, 26 * c.scale, 0, Math.PI * 2);
      ctx.arc(cx + 42 * c.scale, cy, 20 * c.scale, 0, Math.PI * 2);
      if (ctx.roundRect) ctx.roundRect(cx - 8 * c.scale, cy - 2 * c.scale, 58 * c.scale, 24 * c.scale, 12 * c.scale);
      else ctx.rect(cx - 8 * c.scale, cy - 2 * c.scale, 58 * c.scale, 24 * c.scale);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCity(mix, px, py) {
    var baseY = height, i, r, c;
    var mtnFar = lerpColor('#5aa5d8', '#0c234d', mix), mtnNear = lerpColor('#3f9164', '#0d3b46', mix);
    var white = lerpColor('#f8fafc', '#cbd5e1', mix), shade = lerpColor('#e2e8f0', '#94a3b8', mix);
    var roof = lerpColor('#d97757', '#9a3412', mix);
    ctx.save();
    ctx.fillStyle = mtnFar; ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(0, baseY - height * 0.42 + py * 4);
    ctx.quadraticCurveTo(width * 0.25 + px * 8, baseY - height * 0.56, width * 0.52 + px * 8, baseY - height * 0.38);
    ctx.quadraticCurveTo(width * 0.78 + px * 8, baseY - height * 0.54, width, baseY - height * 0.4);
    ctx.lineTo(width, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mtnNear; ctx.beginPath(); ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(width * 0.22 + px * 12, baseY - height * 0.38, width * 0.5 + px * 12, baseY - height * 0.26);
    ctx.quadraticCurveTo(width * 0.8 + px * 12, baseY - height * 0.42, width, baseY - height * 0.28);
    ctx.lineTo(width, baseY); ctx.closePath(); ctx.fill();

    var cols = Math.max(12, Math.floor(width / 62)), cellW = width / cols;
    for (i = 0; i < cols; i++) {
      var hx = i * cellW + px * 16, prof = Math.sin((i / cols) * Math.PI) * (height * 0.14);
      var hy = baseY - height * 0.19 - prof + ((i * 19) % 28), hw = cellW * 0.86, hh = 56 + ((i * 13) % 26);
      ctx.fillStyle = i % 2 === 0 ? white : shade; ctx.fillRect(hx, hy, hw, hh);
      if (i % 3 === 0) { ctx.fillStyle = roof; ctx.fillRect(hx - 2, hy - 4, hw + 4, 5); }
      for (r = 0; r < 2; r++) for (c = 0; c < 2; c++) {
        var lit = mix > 0.35 && (i + r + c) % 2 === 0;
        ctx.fillStyle = lit ? 'rgba(253,224,71,' + Math.min(1, mix * 1.15) + ')' : lerpColor('#2563eb', '#1e3a8a', mix);
        ctx.fillRect(hx + 8 + c * 15, hy + 9 + r * 16, 6, 8);
      }
    }

    var tx = width * 0.84 + px * 15, tb = baseY - height * 0.16, tw = 46, th = Math.min(175, height * 0.24);
    ctx.fillStyle = white; ctx.fillRect(tx - tw / 2, tb - th, tw, th);
    ctx.strokeStyle = lerpColor('#1d4ed8', '#fbbf24', mix); ctx.lineWidth = 2;
    ctx.strokeRect(tx - tw / 2 + 5, tb - th + 12, tw - 10, th - 22);
    ctx.fillStyle = shade; ctx.fillRect(tx - 13, tb - th - 22, 26, 22);
    ctx.fillStyle = lerpColor('#0284c7', '#f59e0b', mix);
    ctx.beginPath(); ctx.arc(tx, tb - th - 22, 13, Math.PI, 0); ctx.fill();

    var ax = width * 0.79 + px * 15, ay = baseY - height * 0.08;
    ctx.fillStyle = lerpColor('#f8fafc', '#1e293b', mix);
    ctx.beginPath(); ctx.arc(ax, ay, 26, Math.PI, 0); ctx.lineTo(ax + 26, ay + 34); ctx.lineTo(ax - 26, ay + 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = lerpColor('#d99306', '#fbbf24', mix); ctx.lineWidth = 2.5; ctx.stroke();

    var lx = width * 0.72 + px * 15, ly = baseY - height * 0.07;
    ctx.strokeStyle = lerpColor('#334155', '#94a3b8', mix); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, ly + 28); ctx.lineTo(lx, ly - 12); ctx.stroke();
    var gr = 16 + mix * 24, lg = ctx.createRadialGradient(lx, ly - 16, 2, lx, ly - 16, gr);
    lg.addColorStop(0, 'rgba(253,224,71,' + (0.45 + mix * 0.5) + ')'); lg.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly - 16, gr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(lx, ly - 16, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPalm(time, mix, px) {
    var baseY = height, sway = Math.sin(time * 0.025) * 0.04, i;
    var palmX = width * 0.08 + px * 18, pb = baseY - 14, ptx = palmX + 12 + sway * 70, pty = pb - Math.min(165, height * 0.22);
    ctx.save();
    ctx.strokeStyle = lerpColor('#854d0e', '#713f12', mix); ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(palmX, pb); ctx.quadraticCurveTo(palmX + 16, (pb + pty) / 2, ptx, pty); ctx.stroke();
    ctx.strokeStyle = lerpColor('#16a34a', '#15803d', mix); ctx.lineWidth = 6;
    for (i = 0; i < 6; i++) {
      var a = -Math.PI * 0.95 + i * 0.42 + sway + Math.sin(time * 0.03 + PALM[i]) * 0.04, len = 38 + (i % 2) * 10;
      ctx.beginPath(); ctx.moveTo(ptx, pty);
      ctx.quadraticCurveTo(ptx + Math.cos(a - 0.25) * len * 0.6, pty + Math.sin(a - 0.25) * len * 0.6, ptx + Math.cos(a) * len, pty + Math.sin(a) * len + 10);
      ctx.stroke();
    }
    ctx.fillStyle = lerpColor('#16a34a', '#065f46', mix);
    ctx.beginPath(); ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(width * 0.25 + px * 20, baseY - 38, width * 0.5 + px * 20, baseY - 22);
    ctx.quadraticCurveTo(width * 0.78 + px * 20, baseY - 42, width, baseY - 24);
    ctx.lineTo(width, baseY); ctx.closePath(); ctx.fill();
    var spots = [0.05, 0.14, 0.23, 0.76, 0.87, 0.95], pal = ['#ffffff', '#fef08a', '#fda4af', '#93c5fd'];
    for (i = 0; i < spots.length; i++) {
      var fx = width * spots[i] + px * 22, fy = baseY - 15 - (i % 2) * 6;
      ctx.fillStyle = pal[i % pal.length];
      for (var p = 0; p < 5; p++) {
        var pa = (p * Math.PI * 2) / 5;
        ctx.beginPath(); ctx.arc(fx + Math.cos(pa) * 4.5, fy + Math.sin(pa) * 4.5, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawFireflies(time, mix, px) {
    if (mix <= 0.05) return;
    for (var i = 0; i < fireflies.length; i++) {
      var f = fireflies[i], g = 0.3 + 0.7 * Math.sin(time * 0.04 + f.phase);
      ctx.fillStyle = 'rgba(254,240,138,' + (g * mix * 0.85) + ')';
      ctx.beginPath(); ctx.arc((f.x + px * 16 + width) % width, f.y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame() {
    tick++;
    nightMix += ((isDark ? 1 : 0) - nightMix) * 0.06;
    var i;
    for (i = 0; i < clouds.length; i++) { clouds[i].x += clouds[i].speed; if (clouds[i].x > width + 140) clouds[i].x = -140; }
    for (i = 0; i < fireflies.length; i++) {
      var f = fireflies[i];
      f.x += f.vx; f.y += f.vy + Math.sin(tick * 0.02 + f.phase) * 0.15;
      if (f.x < 0) f.x = width; if (f.x > width) f.x = 0;
    }
    var px = (pointerX - 0.5) * -1.4, py = (pointerY - 0.5) * -1.4;
    ctx.clearRect(0, 0, width, height);
    drawSky(nightMix);
    drawStars(tick, nightMix, px);
    drawSunAndMoon(tick, nightMix, px);
    drawClouds(nightMix, px);
    drawCity(nightMix, px, py);
    drawFireflies(tick, nightMix, px);
    drawPalm(tick, nightMix, px);
    raf = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', function (e) {
    if (!width || !height) return;
    pointerX = Math.max(0, Math.min(1, e.clientX / width));
    pointerY = Math.max(0, Math.min(1, e.clientY / height));
  }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  });
  window.addEventListener('message', function (e) {
    if (window.parent === window || e.source !== window.parent) return;
    var d = e.data;
    if (d && d.type === 'theme') setDark(d.theme === 'dark');
  });
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && urlTheme === null) setDark(e.newValue === 'dark');
  });

  window.TetouanBG = { setDark: setDark, isDark: function () { return isDark; } };
  resize();
  raf = requestAnimationFrame(frame);
})();
