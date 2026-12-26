/* Hero: solver scene (schematic), plus the groove lines between sections. */
(function () {
  'use strict';
  // Executed EEF paths of the paper's representative LIBERO pair, as drawn in Fig. 4(b) of static/paper/groove.pdf
  // (figure points, start-relative). Used only for the lines between sections.
  const PATH = {
    raw: [[0.0,0.0],[0.02,0.13],[0.41,0.44],[1.91,1.26],[7.67,5.25],[11.27,7.55],[13.52,9.27],[15.36,10.98],[17.02,13.0],[17.9,14.41],[18.54,16.0],[19.14,18.44],[20.89,26.92],[22.4,38.39],[22.87,43.61],[22.83,54.58],[23.02,54.88],[23.17,54.75],[23.4,54.1],[23.71,53.02],[24.5,51.43],[25.1,49.74],[26.72,44.49],[28.41,39.71],[30.66,34.42],[35.7,23.45],[37.06,21.12],[38.43,19.42],[40.06,17.52],[41.61,15.59],[41.73,15.57],[41.78,15.74],[41.61,16.43],[39.02,23.15],[38.49,25.1],[38.62,25.43],[39.17,25.65],[39.78,26.04],[39.91,27.28],[40.43,30.59],[40.35,32.67],[40.09,35.06],[40.07,34.47],[40.22,31.25],[40.74,27.74],[41.58,23.36],[41.45,23.56],[39.98,26.71],[38.55,29.36],[38.11,30.43],[37.74,31.61],[37.47,32.91],[37.29,35.7],[37.38,38.41],[37.57,39.63],[37.87,40.72],[38.26,41.67],[38.74,42.51],[39.32,43.16],[39.97,43.66],[41.36,44.32],[42.84,44.65],[43.55,44.72],[44.99,44.17],[46.34,43.67],[48.3,42.89],[49.59,42.19],[56.66,37.74],[56.63,37.76]],
    groove: [[0.0,0.0],[0.01,0.07],[0.45,0.39],[4.04,2.56],[15.62,11.24],[16.79,12.48],[17.81,13.84],[18.69,15.33],[19.42,16.91],[19.99,18.56],[20.66,21.16],[21.37,24.85],[22.14,30.02],[22.68,35.63],[22.81,38.84],[22.75,42.87],[22.56,45.85],[22.11,50.42],[22.01,54.2],[22.06,55.22],[22.12,54.99],[23.33,48.94],[24.52,44.89],[26.3,39.92],[28.49,34.52],[31.57,27.53],[34.46,21.51],[36.31,18.08],[37.76,15.81],[38.74,14.66],[39.15,14.49],[39.28,14.56],[39.44,15.02],[39.45,15.88],[39.13,18.68],[38.77,22.38],[38.98,22.92],[40.07,22.96],[41.21,23.3],[42.14,23.94],[42.8,24.75],[43.53,26.06],[43.67,26.61],[43.91,32.4],[43.5,35.28],[43.65,35.42],[44.13,34.99],[44.26,34.05],[45.0,26.76],[45.09,26.51],[45.11,26.66],[45.15,28.84],[44.96,31.7],[44.54,36.45],[44.49,39.02],[44.6,40.21],[44.86,41.27],[45.28,42.15],[45.85,42.86],[46.55,43.38],[48.14,44.04],[50.48,44.55],[51.21,44.25],[53.38,42.92],[56.11,40.95],[58.8,38.84],[60.55,37.29],[62.01,35.67],[62.43,35.1],[62.57,34.68]]
  };

  const RED = '#ff3b30', BLUE = '#3b8bff', NS = 'http://www.w3.org/2000/svg';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const line = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');

  /* ---------- hero scene: the raw chunk inside each of the 14 constraint sets, with the path solved for that set.
     Paths, bases and half widths come from method_abc_data.js; only the 0.35 s change between two settings is interpolated. */
  (function () {
    const D = window.GROOVE_ABC_DATA, G = window.GROOVE_GEOMETRY, cv = document.getElementById('hero-scene'), fam = document.getElementById('hero-family');
    if (!D || !G || !cv) return;
    const ctx = cv.getContext('2d'), C = D.candidates, O = [0, 0, 0], shape = C.map(c => G.corners(O, c));
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const camera = (yaw, pitch) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      return p => { const a = -p[0] * sy + p[1] * cy; return [p[0] * cy + p[1] * sy, -(a * sp + p[2] * cp)]; };
    };
    const PITCH = .62, YAW = .12, SWAY = .2;

    const view = camera(.55, .5);
    fam.innerHTML = [['cube', 0, 1], ['3 axes', 1, 4], ['6 face diagonals', 4, 10], ['4 body diagonals', 10, 14]].map(([name, a, b]) => {
      const box = c => { const q = c.map(view); return `<svg viewBox="-.38 -.38 .76 .76"><path d="${G.edges.map(([m, n]) => `M${q[m].map(v => v.toFixed(3))}L${q[n].map(v => v.toFixed(3))}`).join('')}"/></svg>`; };
      return `<div style="flex-grow:${b - a}"><span>${shape.slice(a, b).map(box).join('')}</span>${name}</div>`;
    }).join('');
    const glyphs = [...fam.querySelectorAll('svg')];

    // Fit once for every setting and the whole camera sway, so nothing is clipped and the scale never jumps.
    const reach = [YAW - SWAY, YAW, YAW + SWAY].flatMap(y => { const P = camera(y, PITCH); return shape.flatMap(s => D.raw_path.flatMap(r => s.map(c => P([c[0] + r[0] - 1.44, c[1] + r[1], c[2] + r[2]]))).concat([P([-1.44, 0, 0])])); });
    const lim = [0, 1].map(i => [Math.min(...reach.map(p => p[i])), Math.max(...reach.map(p => p[i]))]);
    const order = [...C.keys(), D.selected_k], hold = order.map((_, i) => i === C.length ? 3.2 : .95), total = hold.reduce((a, b) => a + b);
    let W = 0, H = 0, active = -1, clock = motion.matches ? 2 * total - hold[C.length] : 0;   // still frame: selected setting, camera at a clear angle

    function draw() {
      if (!W) return;
      let u = clock % total, i = 0; while (u > hold[i] && i < hold.length - 1) u -= hold[i++];
      const m = Math.min(1, Math.max(0, (u - hold[i] + .35) / .35)), e = m * m * (3 - 2 * m), a = order[i], b = order[(i + 1) % order.length];
      const P0 = camera(YAW + SWAY * Math.sin(clock * .28), PITCH), s = Math.min((W - 24) / (lim[0][1] - lim[0][0]), (H - 16) / (lim[1][1] - lim[1][0]));
      const P = p => { const v = P0([p[0] - 1.44, p[1], p[2]]); return [W / 2 + (v[0] - (lim[0][0] + lim[0][1]) / 2) * s, H / 2 + (v[1] - (lim[1][0] + lim[1][1]) / 2) * s]; };
      const poly = pts => pts.forEach((p, n) => n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      const stroke = (pts, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); poly(pts); ctx.stroke(); };
      const small = W < 600, box = shape[a].map((c, n) => mix(c, shape[b][n], e));
      ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
      D.raw_path.forEach(r => {
        const q = box.map(c => P([c[0] + r[0], c[1] + r[1], c[2] + r[2]]));
        ctx.fillStyle = BLUE; ctx.globalAlpha = .035; G.faces.forEach(f => { ctx.beginPath(); poly(f.map(n => q[n])); ctx.fill(); });
        ctx.globalAlpha = .62; ctx.strokeStyle = '#8fbcff'; ctx.lineWidth = small ? .8 : 1.1; ctx.beginPath(); G.edges.forEach(([m, n]) => poly([q[m], q[n]])); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      const raw = [O, ...D.raw_path].map(P);
      stroke(raw, RED, small ? 1.8 : 2.8); ctx.fillStyle = RED; raw.slice(1).forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], small ? 2.8 : 4.2, 0, 7); ctx.fill(); });
      stroke([O, ...C[a].path.map((p, n) => mix(p, C[b].path[n], e))].map(P), BLUE, small ? 3.2 : 5);
      const now = e > .5 ? b : a; if (now !== active) { active = now; glyphs.forEach((g, k) => g.classList.toggle('on', k === now)); cv.dataset.setting = now; }
    }
    new ResizeObserver(() => {
      const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); draw();
    }).observe(cv);

    // Runs only while playing, on screen and in a visible tab. Reduced motion starts paused on the selected setting.
    const btn = document.getElementById('hero-toggle');
    let run = !motion.matches, visible = false, raf = 0, last = 0;
    function frame(t) {
      raf = 0; if (!run || !visible || document.hidden) return;
      if (last) { clock = (clock + Math.min(50, t - last) / 1000) % (total * 1000); draw(); }
      last = t; raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && run && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    const set = v => { run = v; btn.textContent = run ? 'Pause' : 'Play'; kick(); };
    btn.addEventListener('click', () => set(!run));
    motion.addEventListener('change', () => set(!motion.matches));
    document.addEventListener('visibilitychange', kick);
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; kick(); }).observe(cv);
    set(run);
  })();

  /* ---------- between sections: the recorded pair's executed path, unrolled by path length ----------
     Each divider starts at the height where the previous one ended. */
  (function () {
    const divs = [...document.querySelectorAll('.groove-line')]; if (!divs.length) return;
    const unroll = p => {
      const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      return p.map((q, i) => [s[i] / s[s.length - 1], q[1]]);
    };
    const U = { raw: unroll(PATH.raw), groove: unroll(PATH.groove) };
    const ys = U.raw.concat(U.groove).map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    const at = (u, f) => { let i = 1; while (i < u.length - 1 && u[i][0] < f) i++; const [a, b] = [u[i - 1], u[i]]; return a[1] + (b[1] - a[1]) * (f - a[0]) / Math.max(1e-9, b[0] - a[0]); };
    const slice = (u, f, g) => [[f, at(u, f)], ...u.filter(p => p[0] > f && p[0] < g), [g, at(u, g)]];
    divs.forEach((d, n) => {
      const f = n / divs.length, g = (n + 1) / divs.length, svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 1000 100'); svg.setAttribute('preserveAspectRatio', 'none');
      const P = (u, o) => line(slice(u, f, g).map(p => [(p[0] - f) / (g - f) * 1000, 20 + (p[1] - lo) / (hi - lo) * 60 + o]));
      let h = '';
      for (let k = 1; k <= 3; k++) h += `<path d="${P(U.raw, -k * 6)}" stroke="${RED}" opacity="${.5 - k * .12}"/><path d="${P(U.groove, k * 6)}" stroke="${BLUE}" opacity="${.6 - k * .14}"/>`;
      svg.innerHTML = `<g fill="none">${h}<path class="m" d="${P(U.raw, 0)}" stroke="${RED}"/><path class="m b" d="${P(U.groove, 0)}" stroke="${BLUE}"/></g>`;
      d.appendChild(svg);
    });
    if (motion.matches || !('IntersectionObserver' in window)) return divs.forEach(d => d.classList.add('in'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    divs.forEach(d => io.observe(d));
  })();
})();
