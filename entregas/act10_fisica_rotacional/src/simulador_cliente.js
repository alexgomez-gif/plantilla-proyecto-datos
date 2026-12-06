/* Simulador interactivo del arranque del ventilador (lado del navegador).
   Mismo modelo que src/simulador_ventilador.py: I·dω/dt = τm − kω²,
   cuya solución exacta es ω = ωf·tanh(t/τ), θ = ωf·τ·ln cosh(t/τ).
   Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic). */
(function () {
  'use strict';
  const S = window.SIM;
  const P = S.P;
  const TMAX = 6;
  const C = {
    theta: '#6a4ce2',
    omega: '#257de0',
    alpha: '#f47230',
    v: '#00b894',
    at: '#f2a600',
    ac: '#ec4647',
    ink: '#14213d',
    ink2: '#4a556c',
    ink3: '#7a8499',
    line: '#e1e6ef',
    gold: '#f5b841',
  };

  // ----------------------------------------------------------- física
  const fis = {
    omega: (t) => P.wf * Math.tanh(t / P.tau),
    theta: (t) => P.wf * P.tau * Math.log(Math.cosh(t / P.tau)),
    alpha: (t) => (P.wf / P.tau) / Math.cosh(t / P.tau) ** 2,
  };
  const mod = {
    omega: (t) => P.alfa1 * t,
    theta: (t) => 0.5 * P.alfa1 * t * t,
    alpha: () => P.alfa1,
  };

  // Formato numérico en español: coma decimal; separador de miles solo desde 10 000
  function es(x, d) {
    const s = Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d);
    let [ent, dec] = s.split('.');
    if (Math.abs(x) >= 10000) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    ent = ent.replace('-', '\u2212');
    return dec ? ent + ',' + dec : ent;
  }

  // ----------------------------------------------------------- estado
  const st = {
    t: 0,
    playing: false,
    speed: 0.25,
    compare: false,
    vectors: true,
    blur: true,
    view: 'omega',
    hover: null,
  };

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const sctx = stage.getContext('2d');
  const plot = $('plot');
  const pctx = plot.getContext('2d');
  const blade = new Path2D(S.blade);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fit(cv, ctx) {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height };
  }

  // ----------------------------------------------------------- escenario
  function bladeFill(ctx, marked, alpha) {
    const g = ctx.createLinearGradient(0, -0.17, 0, -1.02);
    if (marked) {
      g.addColorStop(0, `rgba(245,184,65,${0.55 * alpha})`);
      g.addColorStop(1, `rgba(255,214,120,${0.95 * alpha})`);
    } else {
      g.addColorStop(0, `rgba(90,150,240,${0.25 * alpha})`);
      g.addColorStop(1, `rgba(176,214,255,${0.55 * alpha})`);
    }
    return g;
  }

  function guard(ctx, cx, cy, R) {
    ctx.save();
    ctx.strokeStyle = 'rgba(143,180,255,0.32)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.lineWidth = 0.7;
    for (const k of [0.82, 0.62, 0.42]) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * k, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (2 * Math.PI * i) / 48;
      ctx.moveTo(cx - R * 0.25 * Math.sin(a), cy - R * 0.25 * Math.cos(a));
      ctx.lineTo(cx - R * Math.sin(a), cy - R * Math.cos(a));
    }
    ctx.stroke();
    ctx.restore();
  }

  function arrow(ctx, x1, y1, x2, y2, color, w) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    const a = Math.atan2(y2 - y1, x2 - x1);
    const head = Math.min(12, L * 0.45);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - head * 0.7 * Math.cos(a), y2 - head * 0.7 * Math.sin(a));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a) + head * 0.45 * Math.sin(a), y2 - head * Math.sin(a) - head * 0.45 * Math.cos(a));
    ctx.lineTo(x2 - head * Math.cos(a) - head * 0.45 * Math.sin(a), y2 - head * Math.sin(a) + head * 0.45 * Math.cos(a));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function label(ctx, txt, sub, x, y, color) {
    ctx.save();
    ctx.font = 'italic 600 17px Georgia, "Times New Roman", serif';
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(10,21,48,0.92)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width;
    ctx.strokeText(txt, x - (sub ? 4 : 0), y);
    ctx.fillText(txt, x - (sub ? 4 : 0), y);
    if (sub) {
      ctx.font = 'italic 600 11.5px Georgia, serif';
      ctx.strokeText(sub, x + w / 2 - 1, y + 5);
      ctx.fillText(sub, x + w / 2 - 1, y + 5);
    }
    ctx.restore();
  }

  function drawRotor(ctx, cx, cy, R, th, om, title, sub, accent) {
    // Desenfoque de movimiento: arco barrido durante una "exposición" de 1/40 s de pantalla
    const smear = st.blur ? Math.min(2.3, (om * st.speed) / 40) : 0;
    const nG = smear > 0.02 ? Math.min(42, Math.ceil(smear / 0.05)) : 0;
    ctx.save();
    // halo
    const halo = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.25);
    halo.addColorStop(0, 'rgba(59,130,246,0.30)');
    halo.addColorStop(1, 'rgba(59,130,246,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.25, 0, 2 * Math.PI);
    ctx.fill();
    for (let i = nG; i >= 1; i--) {
      const a0 = th - (smear * i) / nG;
      const op = 0.42 * Math.pow(1 - i / (nG + 1), 1.6) * Math.min(1, 9 / nG + 0.1);
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-(a0 + (2 * Math.PI * k) / 3));
        ctx.scale(R, R);
        ctx.fillStyle = bladeFill(ctx, k === 0, op);
        ctx.fill(blade);
        ctx.restore();
      }
    }
    for (let k = 2; k >= 0; k--) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-(th + (2 * Math.PI * k) / 3));
      ctx.scale(R, R);
      ctx.fillStyle = bladeFill(ctx, k === 0, 1);
      ctx.fill(blade);
      ctx.lineWidth = 1.4 / R;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = k === 0 ? '#ffd27a' : 'rgba(190,225,255,0.85)';
      ctx.stroke(blade);
      ctx.restore();
    }
    // buje
    const hub = ctx.createRadialGradient(cx - R * 0.05, cy - R * 0.06, 1, cx, cy, R * 0.17);
    hub.addColorStop(0, '#dfe9ff');
    hub.addColorStop(0.55, '#7f9cd6');
    hub.addColorStop(1, '#2a3f78');
    ctx.fillStyle = hub;
    ctx.strokeStyle = 'rgba(200,225,255,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.17, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    guard(ctx, cx, cy, R * 1.07);
    // vectores en la punta del aspa marcada (longitud relativa al máximo de cada magnitud)
    if (st.vectors) {
      const px = cx - R * 0.99 * Math.sin(th);
      const py = cy - R * 0.99 * Math.cos(th);
      const tx = -Math.cos(th);
      const ty = Math.sin(th);
      const nx = Math.sin(th);
      const ny = Math.cos(th);
      const ref = accent.ref;
      const Lv = R * 0.62 * Math.min(1.6, accent.v / ref.v);
      const Lat = R * 0.42 * Math.min(1.6, accent.at / ref.at);
      const Lac = R * 0.55 * Math.min(1.6, accent.ac / ref.ac);
      // a_t se dibuja paralela a v, desplazada hacia fuera para que ambas se vean
      const ox = px - nx * 8;
      const oy = py - ny * 8;
      arrow(ctx, px, py, px + nx * Lac, py + ny * Lac, C.ac, 3);
      arrow(ctx, px, py, px + tx * Lv, py + ty * Lv, C.v, 3);
      arrow(ctx, ox, oy, ox + tx * Lat, oy + ty * Lat, C.at, 2.6);
      if (Lv > 14) label(ctx, 'v', '', px + tx * (Lv + 12) + nx * 8, py + ty * (Lv + 12) + ny * 8, '#7cf0cf');
      if (Lac > 14) label(ctx, 'a', 'c', px + nx * Lac * 0.55 - tx * 15, py + ny * Lac * 0.55 - ty * 15, '#ff9a9a');
      if (Lat > 14) label(ctx, 'a', 't', ox + tx * (Lat + 4) - nx * 14, oy + ty * (Lat + 4) - ny * 14, '#ffd27a');
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, 2 * Math.PI);
      ctx.fill();
    }
    // título bajo el rotor
    if (title) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px Inter, system-ui, sans-serif';
      // títulos arriba, lejos de las flechas
      const ty = Math.max(54, Math.min(72, cy - R * 1.07 - 27));
      ctx.fillText(title, cx, ty);
      ctx.fillStyle = '#9fb3d9';
      ctx.font = '500 12px Inter, system-ui, sans-serif';
      ctx.fillText(sub, cx, ty + 16);
      ctx.restore();
    }
    ctx.restore();
  }

  const REF = { v: P.r * P.wf, at: P.r * P.alfa1, ac: P.wf * P.wf * P.r };

  function drawStage() {
    const { w, h } = fit(stage, sctx);
    sctx.clearRect(0, 0, w, h);
    // estrellas fijas
    sctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [x, y, r] of S.stars) {
      sctx.beginPath();
      sctx.arc(x * w, y * h, r, 0, 2 * Math.PI);
      sctx.fill();
    }
    const t = st.t;
    if (st.compare) {
      const narrow = w < 600;
      const R = Math.min(w * 0.195, h * (narrow ? 0.27 : 0.3));
      const cy = h * 0.5 + (narrow ? 14 : 18);
      const om1 = fis.omega(t);
      const om2 = mod.omega(t);
      drawRotor(sctx, w * 0.26, cy, R, fis.theta(t), om1, 'Simulador (dato)', `ω = ${es(om1, 1)} rad/s`, {
        ref: REF,
        v: P.r * om1,
        at: P.r * fis.alpha(t),
        ac: om1 * om1 * P.r,
      });
      drawRotor(sctx, w * 0.74, cy, R, mod.theta(t), om2, 'Modelo α constante', `ω = ${es(om2, 1)} rad/s`, {
        ref: REF,
        v: P.r * om2,
        at: P.r * P.alfa1,
        ac: om2 * om2 * P.r,
      });
      // diferencia angular acumulada
      const dth = mod.theta(t) - fis.theta(t);
      sctx.save();
      sctx.textAlign = 'center';
      sctx.font = `600 ${narrow ? 11 : 12.5}px Inter, system-ui, sans-serif`;
      sctx.fillStyle = '#ffd27a';
      sctx.fillText(`Δθ (modelo − dato) = ${es(dth, 1)} rad  ·  ${es(dth / (2 * Math.PI), 1)} vueltas de adelanto`, w / 2, h - (narrow ? 9 : 16));
      sctx.restore();
    } else {
      const R = Math.min(w * 0.3, h * 0.37);
      const om = fis.omega(t);
      drawRotor(sctx, w * 0.5, h * 0.48, R, fis.theta(t), om, '', '', {
        ref: REF,
        v: P.r * om,
        at: P.r * fis.alpha(t),
        ac: om * om * P.r,
      });
    }
  }

  // ----------------------------------------------------------- gráfica
  const VIEWS = {
    omega: { y: [0, 140], step: 20, lab: 'ω (rad/s)', f: fis.omega, m: mod.omega, col: C.omega, unit: 'rad/s', d: 1, pts: S.reg.map((r) => [r.t, r.omega]) },
    theta: { y: [0, 600], step: 100, lab: 'θ (rad)', f: fis.theta, m: mod.theta, col: C.theta, unit: 'rad', d: 1, pts: S.reg.map((r) => [r.t, r.theta]) },
    alpha: { y: [0, 70], step: 10, lab: 'α (rad/s²)', f: fis.alpha, m: mod.alpha, col: C.alpha, unit: 'rad/s²', d: 1, pts: [] },
  };

  let geo = null;

  function drawPlot() {
    const { w, h } = fit(plot, pctx);
    const V = VIEWS[st.view];
    const m = { l: 52, r: 16, t: 14, b: 38 };
    const X = (t) => m.l + (t / TMAX) * (w - m.l - m.r);
    const Y = (v) => h - m.b - ((v - V.y[0]) / (V.y[1] - V.y[0])) * (h - m.t - m.b);
    geo = { X, Y, m, w, h, V };
    const ctx = pctx;
    ctx.clearRect(0, 0, w, h);
    ctx.font = '11px Inter, system-ui, sans-serif';
    // zona de validez del modelo
    ctx.fillStyle = 'rgba(15,138,75,0.07)';
    ctx.fillRect(X(0), m.t, X(P.tlim) - X(0), h - m.t - m.b);
    // rejilla y ejes
    ctx.strokeStyle = '#eef1f6';
    ctx.lineWidth = 1;
    ctx.fillStyle = C.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = V.y[0]; v <= V.y[1] + 1e-9; v += V.step) {
      ctx.beginPath();
      ctx.moveTo(X(0), Y(v));
      ctx.lineTo(X(TMAX), Y(v));
      ctx.stroke();
      ctx.fillText(es(v, 0), m.l - 8, Y(v));
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let t = 0; t <= TMAX; t += 1) {
      ctx.beginPath();
      ctx.moveTo(X(t), m.t);
      ctx.lineTo(X(t), h - m.b);
      ctx.stroke();
      ctx.fillText(es(t, 0), X(t), h - m.b + 6);
    }
    ctx.strokeStyle = '#b8c2d6';
    ctx.beginPath();
    ctx.moveTo(X(0), h - m.b + 0.5);
    ctx.lineTo(X(TMAX), h - m.b + 0.5);
    ctx.stroke();
    ctx.fillStyle = C.ink2;
    ctx.font = '600 11.5px Inter, system-ui, sans-serif';
    ctx.fillText('t (s)', X(TMAX / 2), h - m.b + 22);
    ctx.save();
    ctx.translate(13, (m.t + h - m.b) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(V.lab, 0, -6);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(m.l, m.t - 2, w - m.l - m.r, h - m.t - m.b + 2);
    ctx.clip();
    // banda ±5 % (solo en ω–t, como la Figura 4 del informe)
    if (st.view === 'omega') {
      ctx.fillStyle = 'rgba(244,114,48,0.13)';
      ctx.beginPath();
      const tt = [];
      for (let t = 0; t <= 2.4; t += 0.02) tt.push(t);
      tt.forEach((t, i) => (i ? ctx.lineTo(X(t), Y(mod.omega(t) / (1 - P.umbral))) : ctx.moveTo(X(t), Y(mod.omega(t) / (1 - P.umbral)))));
      tt.slice().reverse().forEach((t) => ctx.lineTo(X(t), Y(mod.omega(t) / (1 + P.umbral))));
      ctx.closePath();
      ctx.fill();
      // régimen
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = C.ink3;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(P.wreg));
      ctx.lineTo(X(TMAX), Y(P.wreg));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.ink2;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.font = '11px Inter, system-ui, sans-serif';
      ctx.fillText(`régimen ≈ ${es(P.wreg, 1)} rad/s`, X(TMAX) - 4, Y(P.wreg) - 4);
    }
    // α media por intervalo (escalones) en la vista α–t
    if (st.view === 'alpha') {
      S.alfaInt.forEach((a, i) => {
        const t0 = i * 0.5;
        const on = t0 + 0.5 <= st.t + 1e-9;
        ctx.fillStyle = on ? 'rgba(244,114,48,0.28)' : 'rgba(244,114,48,0.09)';
        ctx.fillRect(X(t0) + 1, Y(a), X(t0 + 0.5) - X(t0) - 2, Y(0) - Y(a));
      });
    }
    // modelo de α constante
    ctx.strokeStyle = C.alpha;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    for (let t = 0; t <= TMAX; t += 0.02) (t ? ctx.lineTo : ctx.moveTo).call(ctx, X(t), Y(V.m(t)));
    ctx.stroke();
    ctx.setLineDash([]);
    // curva del simulador: tenue completa + trazo fuerte hasta t
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = V.col + '40';
    ctx.beginPath();
    for (let t = 0; t <= TMAX + 1e-9; t += 0.02) (t ? ctx.lineTo : ctx.moveTo).call(ctx, X(t), Y(V.f(t)));
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = V.col;
    ctx.beginPath();
    for (let t = 0; t <= st.t; t += 0.01) (t ? ctx.lineTo : ctx.moveTo).call(ctx, X(t), Y(V.f(t)));
    ctx.lineTo(X(st.t), Y(V.f(st.t)));
    ctx.stroke();
    // puntos del registro
    for (const [t, v] of V.pts) {
      const on = t <= st.t + 1e-9;
      ctx.beginPath();
      ctx.arc(X(t), Y(v), 4.8, 0, 2 * Math.PI);
      ctx.fillStyle = on ? V.col : '#fff';
      ctx.fill();
      ctx.lineWidth = on ? 2 : 1.6;
      ctx.strokeStyle = on ? '#fff' : V.col + '99';
      ctx.stroke();
      if (on) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = V.col;
        ctx.beginPath();
        ctx.arc(X(t), Y(v), 6, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.restore();
    // límite de validez
    ctx.strokeStyle = C.ink;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X(P.tlim), m.t);
    ctx.lineTo(X(P.tlim), h - m.b);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillText(`t_lím ≈ ${es(P.tlim, 2)} s`, X(P.tlim) + 5, m.t + 2);
    // cursor de tiempo
    const yv = V.f(st.t);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(X(st.t), m.t);
    ctx.lineTo(X(st.t), h - m.b);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(X(st.t), Y(yv), 6.5, 0, 2 * Math.PI);
    ctx.fillStyle = V.col;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    // retícula de hover
    if (st.hover != null) {
      ctx.strokeStyle = 'rgba(20,33,61,0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(X(st.hover), m.t);
      ctx.lineTo(X(st.hover), h - m.b);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(X(st.hover), Y(V.f(st.hover)), 4.5, 0, 2 * Math.PI);
      ctx.fillStyle = V.col;
      ctx.fill();
    }
  }

  // ----------------------------------------------------------- lecturas
  const out = {};
  ['t', 'N', 'th', 'om', 'rpm', 'al', 'v', 'kmh', 'at', 'ac', 'g', 's', 'hud-t', 'hud-w', 'hud-n'].forEach((k) => (out[k] = $('o-' + k)));
  const verdict = $('verdict');

  function readouts() {
    const t = st.t;
    const th = fis.theta(t);
    const om = fis.omega(t);
    const al = fis.alpha(t);
    out.t.textContent = es(t, 2);
    out.N.textContent = es(th / (2 * Math.PI), 2);
    out.th.textContent = es(th, 1);
    out.om.textContent = es(om, 1);
    out.rpm.textContent = es((om * 30) / Math.PI, 0);
    out.al.textContent = es(al, 1);
    out.v.textContent = es(P.r * om, 1);
    out.kmh.textContent = es(P.r * om * 3.6, 0);
    out.at.textContent = es(P.r * al, 2);
    out.ac.textContent = es(om * om * P.r, 0);
    out.g.textContent = es((om * om * P.r) / 9.81, 0);
    out.s.textContent = es(P.r * th, 1);
    out['hud-t'].textContent = es(t, 2);
    out['hud-w'].textContent = es((om * 30) / Math.PI, 0);
    out['hud-n'].textContent = es(th / (2 * Math.PI), 1);
    // veredicto del modelo de α constante
    let cls;
    let html;
    if (t < 0.05) {
      cls = 'ok';
      html = 'En reposo: el modelo y el dato coinciden (ω = 0).';
    } else {
      const d = (mod.omega(t) - om) / om;
      const pct = es(100 * d, 1);
      if (d <= P.umbral) {
        cls = 'ok';
        html = `Desvío del modelo de α constante: <b>${pct} %</b> → dentro del criterio de 5 %; el MRUV angular describe bien el arranque.`;
      } else if (d <= 2 * P.umbral) {
        cls = 'warn';
        html = `Desvío: <b>${pct} %</b> → supera el 5 %; el par resistente ya reduce α de forma apreciable.`;
      } else {
        cls = 'bad';
        html = `Desvío: <b>${pct} %</b> → el modelo de α constante ya no es válido (predice ω = ${es(mod.omega(t), 0)} rad/s).`;
      }
    }
    verdict.className = 'verdict ' + cls;
    verdict.innerHTML = '<span class="dot"></span><span>' + html + '</span>';
    $('scrub').value = t;
    $('scrub').setAttribute('aria-valuetext', `t = ${es(t, 2)} s; ω = ${es(om, 1)} rad/s`);
  }

  function render() {
    drawStage();
    drawPlot();
    readouts();
  }

  // ----------------------------------------------------------- animación
  let last = null;
  function loop(ts) {
    if (!st.playing) {
      last = null;
      return;
    }
    if (last != null) {
      st.t = Math.min(TMAX, st.t + ((ts - last) / 1000) * st.speed);
      if (st.t >= TMAX) setPlaying(false);
    }
    last = ts;
    render();
    if (st.playing) requestAnimationFrame(loop);
  }

  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>';

  function setPlaying(p) {
    if (p && st.t >= TMAX - 1e-6) st.t = 0;
    st.playing = p;
    $('play').innerHTML = (p ? ICON_PAUSE : ICON_PLAY) + `<span>${p ? 'Pausa' : 'Reproducir'}</span>`;
    $('play').setAttribute('aria-pressed', String(p));
    $('playbig').hidden = p || st.t > 0;
    if (p) requestAnimationFrame(loop);
    render();
  }

  function seek(t) {
    st.t = Math.max(0, Math.min(TMAX, t));
    $('playbig').hidden = st.playing || st.t > 0;
    render();
  }

  // ----------------------------------------------------------- controles
  $('play').addEventListener('click', () => setPlaying(!st.playing));
  $('playbig').addEventListener('click', () => setPlaying(true));
  $('reset').addEventListener('click', () => {
    setPlaying(false);
    seek(0);
    $('playbig').hidden = false;
  });
  $('scrub').addEventListener('input', (e) => seek(parseFloat(e.target.value)));

  function segmented(id, key, parse) {
    const el = $(id);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      st[key] = parse(b.dataset.v);
      if (key === 'view') legendFor();
      render();
    });
  }
  segmented('speed', 'speed', parseFloat);
  segmented('view', 'view', String);

  [
    ['t-compare', 'compare'],
    ['t-vectors', 'vectors'],
    ['t-blur', 'blur'],
  ].forEach(([id, key]) =>
    $(id).addEventListener('change', (e) => {
      st[key] = e.target.checked;
      if (key === 'compare') $('legend-cmp').hidden = !st.compare;
      render();
    })
  );

  document.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', () => {
      setPlaying(false);
      seek(parseFloat(b.dataset.goto));
      if (b.dataset.view) $('view').querySelector(`[data-v="${b.dataset.view}"]`).click();
      if (b.dataset.compare) {
        const c = $('t-compare');
        if (!c.checked) c.click();
      }
      $('stagecard').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    })
  );

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input[type="range"]')) return;
    if (e.code === 'Space' && !e.target.closest('button')) {
      e.preventDefault();
      setPlaying(!st.playing);
    } else if (e.key === 'ArrowRight') {
      seek(st.t + (e.shiftKey ? 0.5 : 0.05));
    } else if (e.key === 'ArrowLeft') {
      seek(st.t - (e.shiftKey ? 0.5 : 0.05));
    } else if (e.key === 'Home') {
      seek(0);
    }
  });

  // hover y clic sobre la gráfica
  const tip = $('tip');
  plot.addEventListener('mousemove', (e) => {
    if (!geo) return;
    const r = plot.getBoundingClientRect();
    const x = e.clientX - r.left;
    const t = ((x - geo.m.l) / (geo.w - geo.m.l - geo.m.r)) * TMAX;
    if (t < 0 || t > TMAX) {
      st.hover = null;
      tip.hidden = true;
      drawPlot();
      return;
    }
    st.hover = t;
    const V = geo.V;
    const reg = V.pts.find(([tp]) => Math.abs(tp - t) < 0.06);
    const f = V.f(t);
    const mo = V.m(t);
    const nom = { omega: 'ω', theta: 'θ', alpha: 'α' }[st.view];
    let html = `<b>t = ${es(reg ? reg[0] : t, 2)} s</b><br>`;
    if (reg) html += `<i style="background:${V.col}"></i>registro: ${nom} = ${es(reg[1], V.d)} ${V.unit}<br>`;
    html += `<i style="background:${V.col}55"></i>simulador: ${nom} = ${es(f, V.d)} ${V.unit}<br>`;
    html += `<i style="background:${C.alpha}"></i>modelo α cte.: ${nom} = ${es(mo, V.d)} ${V.unit}`;
    if (st.view === 'alpha') {
      const i = Math.min(11, Math.floor(t / 0.5));
      html += `<br><i style="background:${C.alpha}55"></i>ᾱ intervalo ${es(i * 0.5, 1)}–${es(i * 0.5 + 0.5, 1)} s: ${es(S.alfaInt[i], 1)} rad/s²`;
    }
    tip.innerHTML = html;
    tip.hidden = false;
    const tw = tip.offsetWidth;
    const left = x + 14 + tw > r.width ? x - tw - 14 : x + 14;
    tip.style.left = left + 10 + 'px';
    tip.style.top = Math.max(4, geo.Y(f) - 30) + 'px';
    drawPlot();
  });
  plot.addEventListener('mouseleave', () => {
    st.hover = null;
    tip.hidden = true;
    drawPlot();
  });
  plot.addEventListener('click', () => {
    if (st.hover != null) {
      setPlaying(false);
      seek(st.hover);
    }
  });

  function legendFor() {
    const V = VIEWS[st.view];
    const nom = { omega: 'ω', theta: 'θ', alpha: 'α' }[st.view];
    const items = [];
    if (st.view !== 'alpha') items.push(`<span><span class="sw dot" style="color:${V.col};background:${V.col}"></span>Registro (cada 0,5 s)</span>`);
    items.push(`<span><span class="sw" style="color:${V.col}"></span>Simulador, ${nom}(t)</span>`);
    items.push(`<span><span class="sw dash" style="color:${C.alpha}"></span>Modelo α constante</span>`);
    if (st.view === 'omega') items.push(`<span><span class="sw band" style="background:rgba(244,114,48,0.18)"></span>Banda ±5 %</span>`);
    if (st.view === 'alpha') items.push(`<span><span class="sw band" style="background:rgba(244,114,48,0.28)"></span>ᾱ por intervalo (registro)</span>`);
    items.push(`<span><span class="sw band" style="background:rgba(15,138,75,0.14)"></span>Zona de validez (≤ 5 %)</span>`);
    $('plotlegend').innerHTML = items.join('');
  }

  // ----------------------------------------------------------- inicio
  legendFor();
  if ('ResizeObserver' in window) new ResizeObserver(() => render()).observe(document.body);
  window.addEventListener('resize', render);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  render();
  // API mínima para pruebas automáticas
  window.simulador = { seek, setPlaying, estado: st };
})();
