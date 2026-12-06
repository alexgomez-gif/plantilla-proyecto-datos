/* Simulador interactivo del malacate de obra (lado del navegador).
   Mismo modelo que src/modelo_malacate.py:
     τm = Jm·αm + [It·αt + m(g + a)·r/ηc] / (i·ηr),   Pe = τm·ωm/ηm
   con perfil de velocidad trapezoidal (rampa, crucero y frenado) y Δt = 5 ms.
   Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic). */
(function () {
  'use strict';
  const S = window.SIM;
  const P = S.P;
  const DT = 0.005;
  const ZOOM = 3;
  const REDS = ['actual', 'mejora', 'ideal'];
  const NOMBRE = { actual: 'Sin fin', mejora: 'Helicoidal', ideal: 'Ideal' };
  const C = {
    actual: '#d1495b',
    mejora: '#1d7fb8',
    ideal: '#7a8499',
    tau: '#f47230',
    P: '#00a06b',
    E: '#7b5cd6',
    motor: '#f2a600',
    v: '#00b894',
    ink: '#14213d',
    ink2: '#4a556c',
    ink3: '#7a8499',
    gold: '#f5b841',
    ok: '#0f8a4b',
    bad: '#c0392b',
  };

  // Formato numérico en español: coma decimal; separador de miles solo desde 10 000
  function es(x, d) {
    const s = Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d);
    let [ent, dec] = s.split('.');
    if (Math.abs(x) >= 10000) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    ent = ent.replace('-', '−');
    return dec ? ent + ',' + dec : ent;
  }
  const signo = (x, d) => (x > 0.5 * 10 ** -d ? '+' : '') + es(x, d);

  // ----------------------------------------------------------- estado
  const st = {
    t: 0,
    playing: false,
    speed: 2,
    red: 'actual',
    m: P.m,
    tr: P.tr,
    vectors: true,
    compare: true,
    zoom: false,
    view: 'tau',
    hover: null,
  };
  let ttot = P.h / P.v + st.tr;
  let SER = {};

  // ----------------------------------------------------------- física
  function cfg(red) {
    const etar = P.etar[red];
    const ideal = etar >= 1;
    return { etar, etam: ideal ? 1 : P.etam, etac: ideal ? 1 : P.etac };
  }

  // Perfil trapezoidal: velocidad, aceleración y altura de la carga en el instante t
  function perfil(t) {
    const a = P.v / st.tr;
    if (t <= 0) return { v: 0, a, y: 0, fase: 0 };
    if (t < st.tr) return { v: a * t, a, y: 0.5 * a * t * t, fase: 1 };
    if (t < ttot - st.tr) return { v: P.v, a: 0, y: 0.5 * P.v * st.tr + P.v * (t - st.tr), fase: 2 };
    if (t < ttot) {
      const s = ttot - t;
      return { v: a * s, a: -a, y: P.h - 0.5 * a * s * s, fase: 3 };
    }
    return { v: 0, a: 0, y: P.h, fase: 4 };
  }

  // Torques y potencias en un instante (convención: +y sube la carga)
  function potencias(v, a, red) {
    const c = cfg(red);
    const wt = v / P.r;
    const at = a / P.r;
    const wm = P.i * wt;
    const am = P.i * at;
    const T = st.m * (P.g + a);
    const taut = P.it * at + (T * P.r) / c.etac;
    const taum = P.jm * am + taut / (P.i * c.etar);
    const pm = taum * wm;
    const pe = pm > 0 ? pm / c.etam : pm * c.etam;
    const pin = pm - P.jm * am * wm;
    const pout = taut * wt;
    const pu = T * v;
    return { wt, wm, T, taut, taum, pm, pe, pu, motor: pe - pm, reductor: pin - pout, tambor: pout - P.it * at * wt - pu };
  }

  // Series con Δt = 5 ms para cada reductor (mismo esquema que el modelo en Python)
  function calcular() {
    ttot = P.h / P.v + st.tr;
    const n = Math.round(ttot / DT);
    SER = {};
    for (const red of REDS) {
      const tau = new Float64Array(n + 1);
      const pe = new Float64Array(n + 1);
      const pu = new Float64Array(n + 1);
      const E = new Float64Array(n + 1);
      const tot = { pe: 0, motor: 0, reductor: 0, tambor: 0, pu: 0 };
      let prev = null;
      for (let k = 0; k <= n; k++) {
        const t = k * DT;
        const pr = perfil(t);
        const q = t < ttot ? potencias(pr.v, pr.a, red) : potencias(0, 0, red);
        tau[k] = t < ttot ? q.taum : 0;
        pe[k] = q.pe;
        pu[k] = q.pu;
        if (prev) {
          for (const key in tot) tot[key] += 0.5 * (prev[key] + q[key]) * DT;
          E[k] = E[k - 1] + 0.5 * (prev.pe + q.pe) * DT;
        }
        prev = q;
      }
      const c = cfg(red);
      const reg = potencias(P.v, 0, red);
      const arr = potencias(P.v, P.v / st.tr, red);
      SER[red] = {
        n,
        tau,
        pe,
        pu,
        E,
        tot,
        reg,
        arr,
        mmax: (P.taunom * P.i * c.etar * c.etac) / (P.g * P.r),
        etaReg: reg.pu / reg.pe,
      };
    }
  }

  function enSerie(arr, t) {
    const x = Math.max(0, Math.min(arr.length - 1, t / DT));
    const k = Math.floor(x);
    const f = x - k;
    return k + 1 < arr.length ? arr[k] * (1 - f) + arr[k + 1] * f : arr[k];
  }

  // Estado instantáneo del reductor elegido
  function instante(t) {
    const pr = perfil(t);
    const parado = t >= ttot - 1e-9;
    const q = parado ? null : potencias(pr.v, pr.a, st.red);
    return { pr, parado, q };
  }

  // ----------------------------------------------------------- utilidades de dibujo
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const sctx = stage.getContext('2d');
  const plot = $('plot');
  const pctx = plot.getContext('2d');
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

  // Ángulo medido desde arriba y creciente en sentido antihorario (como en las figuras del informe)
  const polar = (cx, cy, R, th) => [cx - R * Math.sin(th), cy - R * Math.cos(th)];

  function arrow(ctx, x1, y1, x2, y2, color, w) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 3) return;
    const a = Math.atan2(y2 - y1, x2 - x1);
    const head = Math.min(11, L * 0.45);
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

  function arcArrow(ctx, cx, cy, R, th1, th2, color, w) {
    const sg = Math.sign(th2 - th1);
    if (!sg || Math.abs(th2 - th1) * R < 8) return;
    const head = Math.min(11, Math.abs(th2 - th1) * R * 0.5);
    const thEnd = th2 - (sg * head * 0.75) / R;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const [x, y] = polar(cx, cy, R, th1 + ((thEnd - th1) * i) / 40);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    const [x2, y2] = polar(cx, cy, R, th2);
    const tx = -Math.cos(th2) * sg;
    const ty = Math.sin(th2) * sg;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * tx + head * 0.45 * ty, y2 - head * ty - head * 0.45 * tx);
    ctx.lineTo(x2 - head * tx - head * 0.45 * ty, y2 - head * ty + head * 0.45 * tx);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function label(ctx, txt, sub, x, y, color, size) {
    const fs = size || 16;
    ctx.save();
    ctx.font = `italic 600 ${fs}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(10,21,48,0.92)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width;
    const dx = sub ? -fs * 0.22 : 0;
    ctx.strokeText(txt, x + dx, y);
    ctx.fillText(txt, x + dx, y);
    if (sub) {
      ctx.font = `italic 600 ${fs * 0.68}px Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.strokeText(sub, x + dx + w / 2, y + fs * 0.3);
      ctx.fillText(sub, x + dx + w / 2, y + fs * 0.3);
    }
    ctx.restore();
  }

  function texto(ctx, txt, x, y, opt) {
    ctx.save();
    ctx.font = opt.font || '600 11px Inter, system-ui, sans-serif';
    ctx.fillStyle = opt.color || '#9fb3d9';
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.base || 'alphabetic';
    if (opt.halo) {
      ctx.strokeStyle = 'rgba(10,21,48,0.9)';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeText(txt, x, y);
    }
    ctx.fillText(txt, x, y);
    ctx.restore();
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ----------------------------------------------------------- escenario
  function rotorMotor(ctx, cx, cy, R, th, wm) {
    // Ventilador del motor visto de frente; desenfoque de movimiento según ω_m
    const smear = Math.min(2.4, (wm * Math.max(st.speed, 0.25)) / 45);
    const nG = smear > 0.03 ? Math.min(36, Math.ceil(smear / 0.06)) : 0;
    const aspa = (a, op) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-a);
      ctx.fillStyle = `rgba(176,214,255,${op})`;
      ctx.beginPath();
      ctx.moveTo(-R * 0.1, -R * 0.2);
      ctx.quadraticCurveTo(-R * 0.36, -R * 0.62, -R * 0.12, -R * 0.9);
      ctx.lineTo(R * 0.14, -R * 0.88);
      ctx.quadraticCurveTo(R * 0.08, -R * 0.5, R * 0.1, -R * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    ctx.save();
    ctx.fillStyle = 'rgba(30,55,105,0.9)';
    ctx.strokeStyle = 'rgba(143,180,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    for (let i = nG; i >= 1; i--) {
      const op = 0.32 * Math.pow(1 - i / (nG + 1), 1.4) * Math.min(1, 8 / nG + 0.1);
      for (let k = 0; k < 6; k++) aspa(th - (smear * i) / nG + (k * Math.PI) / 3, op);
    }
    for (let k = 0; k < 6; k++) aspa(th + (k * Math.PI) / 3, nG ? 0.55 : 0.85);
    // aspa marcada para seguir el giro
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-th);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.22);
    ctx.lineTo(0, -R * 0.88);
    ctx.stroke();
    ctx.restore();
    const hub = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, R * 0.24);
    hub.addColorStop(0, '#dfe9ff');
    hub.addColorStop(1, '#2a3f78');
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.22, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }

  function drawStage() {
    const { w, h } = fit(stage, sctx);
    const ctx = sctx;
    ctx.clearRect(0, 0, w, h);
    const s = Math.max(0.6, Math.min(w / 640, h / 430));
    const narrow = w < 520;
    const { pr, parado, q } = instante(st.t);

    // cielo
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (const [x, y, r] of S.stars) {
      ctx.beginPath();
      ctx.arc(x * w, y * h, r, 0, 2 * Math.PI);
      ctx.fill();
    }

    // geometría
    const gy = h - 34 * s;
    const topY = narrow ? 84 : Math.max(56, 60 * s);
    const mastX = w * 0.6;
    const Rs = 14 * s;
    const sx = mastX + 48 * s;
    const sy = topY + 4 * s;
    const bx = sx + Rs;
    const bW = 58 * s;
    const bH = 34 * s;
    const bail = 22 * s;
    const ytop = sy + Rs + bail + bH + 10 * s;
    const Y = (y) => gy - ((gy - ytop) * y) / P.h;
    const bL = bx + bW / 2 + 14 * s;

    // edificio en obra
    ctx.fillStyle = 'rgba(30,55,105,0.42)';
    ctx.fillRect(bL, Y(P.h) - 4 * s, w - bL, gy - Y(P.h) + 4 * s);
    ctx.strokeStyle = 'rgba(143,180,255,0.20)';
    ctx.lineWidth = 1;
    for (let x = bL + 26 * s; x < w; x += 58 * s) {
      ctx.beginPath();
      ctx.moveTo(x, Y(P.h));
      ctx.lineTo(x, gy);
      ctx.stroke();
    }
    for (let k = 1; k <= 4; k++) {
      const yy = (P.h * k) / 4;
      ctx.fillStyle = k === 4 ? 'rgba(245,184,65,0.85)' : 'rgba(143,180,255,0.55)';
      ctx.fillRect(bL - 4 * s, Y(yy) - 1, w - bL + 4 * s, 5 * s);
      texto(ctx, `${es(yy, 0)} m`, w - 10 * s, Y(yy) - 6 * s, { align: 'right', color: k === 4 ? '#ffd27a' : '#9fb3d9', font: `600 ${11 * Math.max(s, 0.85)}px Inter, system-ui, sans-serif` });
    }
    texto(ctx, narrow ? 'destino' : 'destino · 4 pisos', bL + 8 * s, Y(P.h) - 7 * s, { align: 'left', color: '#ffd27a', font: `700 ${11 * Math.max(s, 0.85)}px Inter, system-ui, sans-serif` });
    // marcador de altura en la fachada
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(bL - 5 * s, Y(pr.y));
    ctx.lineTo(bL - 13 * s, Y(pr.y) - 5 * s);
    ctx.lineTo(bL - 13 * s, Y(pr.y) + 5 * s);
    ctx.closePath();
    ctx.fill();

    // suelo
    const gg = ctx.createLinearGradient(0, gy, 0, h);
    gg.addColorStop(0, '#13244d');
    gg.addColorStop(1, '#0a1530');
    ctx.fillStyle = gg;
    ctx.fillRect(0, gy, w, h - gy);
    ctx.strokeStyle = 'rgba(160,190,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
    texto(ctx, '0 m', w - 10 * s, gy - 6 * s, { align: 'right', font: `600 ${11 * Math.max(s, 0.85)}px Inter, system-ui, sans-serif` });

    // torre de celosía con brazo y polea
    ctx.strokeStyle = 'rgba(143,180,255,0.6)';
    ctx.lineWidth = 1.6;
    const m1 = mastX - 9 * s;
    const m2 = mastX + 9 * s;
    ctx.beginPath();
    ctx.moveTo(m1, gy);
    ctx.lineTo(m1, topY);
    ctx.moveTo(m2, gy);
    ctx.lineTo(m2, topY);
    ctx.stroke();
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    let lado = 0;
    for (let y = gy; y > topY + 4; y -= 18 * s) {
      ctx.moveTo(lado ? m2 : m1, y);
      ctx.lineTo(lado ? m1 : m2, Math.max(topY, y - 18 * s));
      lado = 1 - lado;
    }
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(143,180,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(m1, topY);
    ctx.lineTo(sx + 4 * s, topY);
    ctx.moveTo(mastX, topY - 16 * s);
    ctx.lineTo(sx, topY);
    ctx.moveTo(mastX, topY - 16 * s);
    ctx.lineTo(mastX, topY);
    ctx.stroke();

    // malacate: patín, motor, reductor y tambor
    const Rd = 31 * s;
    const dx = Math.max(w * 0.27, Rd * 4.6 + 12);
    const baseY = gy - 10 * s;
    const dy = baseY - Rd * 1.45;
    ctx.fillStyle = '#2a3f78';
    rrect(ctx, dx - Rd * 4.6, baseY, Rd * 6.2, 10 * s, 3);
    ctx.fill();
    // motor
    const mx1 = dx - Rd * 4.4;
    const mx2 = dx - Rd * 2.45;
    const mh = Rd * 1.25;
    const mg = ctx.createLinearGradient(0, baseY - mh, 0, baseY);
    mg.addColorStop(0, '#4f6fae');
    mg.addColorStop(1, '#253a6c');
    ctx.fillStyle = mg;
    rrect(ctx, mx1, baseY - mh, mx2 - mx1, mh, 6 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = mx1 + 7 * s; x < mx2 - 4 * s; x += 6 * s) {
      ctx.moveTo(x, baseY - mh + 5 * s);
      ctx.lineTo(x, baseY - 5 * s);
    }
    ctx.stroke();
    ctx.fillStyle = '#3b5596';
    ctx.fillRect(mx1 + (mx2 - mx1) * 0.35, baseY - mh - 7 * s, (mx2 - mx1) * 0.3, 7 * s);
    // reductor (color según el tipo elegido)
    const rx1 = dx - Rd * 2.25;
    const rx2 = dx - Rd * 1.05;
    const rh = Rd * 1.5;
    ctx.fillStyle = '#22386a';
    rrect(ctx, rx1, baseY - rh, rx2 - rx1, rh, 5 * s);
    ctx.fill();
    ctx.strokeStyle = C[st.red];
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // acople motor–reductor
    ctx.fillStyle = '#8fb4ff';
    ctx.fillRect(mx2, baseY - mh * 0.55, rx1 - mx2, 4 * s);
    texto(ctx, 'motor', (mx1 + mx2) / 2, baseY - mh * 0.45, { font: `700 ${11 * Math.max(s, 0.85)}px Inter, system-ui, sans-serif`, color: '#ffffff', base: 'middle', halo: true });
    // soporte del tambor
    ctx.strokeStyle = '#8fb4ff';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(dx - Rd * 1.05, baseY);
    ctx.lineTo(dx, dy);
    ctx.lineTo(dx + Rd * 1.05, baseY);
    ctx.stroke();

    // cable: tangente exterior tambor → polea, arco sobre la polea y tramo vertical hasta el balde
    const thT = pr.y / P.r;
    const bottom = Y(pr.y);
    const rim = bottom - bH;
    const hookY = rim - bail;
    const D = Math.hypot(sx - dx, sy - dy);
    const ux = (sx - dx) / D;
    const uy = (sy - dy) / D;
    const nx = uy;
    const ny = -ux;
    const b = (Rs - Rd) / D;
    const a = Math.sqrt(1 - b * b);
    const Nx = a * nx + b * ux;
    const Ny = a * ny + b * uy;
    const p1 = [dx + Rd * Nx, dy + Rd * Ny];
    const p2 = [sx + Rs * Nx, sy + Rs * Ny];
    const a2 = Math.atan2(p2[1] - sy, p2[0] - sx);
    ctx.strokeStyle = '#c9d6ee';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.arc(sx, sy, Rs, a2, 0, false);
    ctx.lineTo(bx, hookY);
    ctx.stroke();

    // polea de reenvío
    ctx.fillStyle = '#2a3f78';
    ctx.strokeStyle = '#8fb4ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sx, sy, Rs, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,225,255,0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const [x1, y1] = polar(sx, sy, Rs * 0.85, thT + (k * 2 * Math.PI) / 3);
      const [x2, y2] = polar(sx, sy, Rs * 0.85, thT + (k * 2 * Math.PI) / 3 + Math.PI);
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    if (!narrow) texto(ctx, 'polea', sx + Rs + 8 * s, sy - Rs - 2 * s, { align: 'left', font: `600 ${11 * s}px Inter, system-ui, sans-serif` });

    // tambor (gira en sentido antihorario al enrollar)
    ctx.fillStyle = '#1d3266';
    ctx.strokeStyle = '#8fb4ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(dx, dy, Rd * 1.2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    const bg = ctx.createRadialGradient(dx - Rd * 0.3, dy - Rd * 0.3, 2, dx, dy, Rd);
    bg.addColorStop(0, '#6f8fd0');
    bg.addColorStop(1, '#2f4886');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(dx, dy, Rd, 0, 2 * Math.PI);
    ctx.fill();
    // capas de cable enrollado
    ctx.strokeStyle = 'rgba(201,214,238,0.55)';
    ctx.lineWidth = 1;
    for (const k of [0.92, 0.84]) {
      ctx.beginPath();
      ctx.arc(dx, dy, Rd * k, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9d6ee';
    for (let k = 0; k < 6; k++) {
      const [x, y] = polar(dx, dy, Rd * 0.56, thT + (k * Math.PI) / 3);
      ctx.beginPath();
      ctx.arc(x, y, 2.6 * s, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.6 * s;
    ctx.lineCap = 'round';
    const [gx1, gy1] = polar(dx, dy, Rd * 0.2, thT);
    const [gx2, gy2] = polar(dx, dy, Rd * 0.98, thT);
    ctx.beginPath();
    ctx.moveTo(gx1, gy1);
    ctx.lineTo(gx2, gy2);
    ctx.stroke();
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.arc(dx, dy, Rd * 0.16, 0, 2 * Math.PI);
    ctx.fill();
    texto(ctx, narrow ? 'reductor' : `reductor ${NOMBRE[st.red].toLowerCase()}`, mx1, baseY - rh - 10 * s, {
      align: 'left',
      halo: true,
      font: `700 ${10.5 * Math.max(s, 0.85)}px Inter, system-ui, sans-serif`,
      color: st.red === 'ideal' ? '#c9d6ee' : st.red === 'actual' ? '#ff9aa6' : '#8cc8ee',
    });
    texto(ctx, 'tambor', dx + Rd * 1.25, gy + 15 * s, { align: 'left', font: `600 ${11 * Math.max(s, 0.85)}px Inter, system-ui, sans-serif` });

    // balde
    ctx.strokeStyle = '#c9d6ee';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - bW * 0.45, rim);
    ctx.lineTo(bx, hookY + 4 * s);
    ctx.lineTo(bx + bW * 0.45, rim);
    ctx.stroke();
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath();
    ctx.arc(bx, hookY + 3 * s, 3.2 * s, 0, 2 * Math.PI);
    ctx.fill();
    const bk = ctx.createLinearGradient(bx - bW / 2, 0, bx + bW / 2, 0);
    bk.addColorStop(0, '#c98a12');
    bk.addColorStop(0.45, '#f5b841');
    bk.addColorStop(1, '#b77a0c');
    ctx.fillStyle = bk;
    ctx.beginPath();
    ctx.moveTo(bx - bW / 2, rim);
    ctx.lineTo(bx + bW / 2, rim);
    ctx.lineTo(bx + bW * 0.4, bottom);
    ctx.lineTo(bx - bW * 0.4, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8f99ad';
    ctx.beginPath();
    ctx.ellipse(bx, rim + 1, bW / 2 - 1, 4 * s, 0, 0, 2 * Math.PI);
    ctx.fill();
    texto(ctx, `${es(st.m, 0)} kg`, bx, rim + bH * 0.62, { font: `800 ${10.5 * Math.max(s, 0.8)}px Inter, system-ui, sans-serif`, color: '#0a1530', base: 'middle' });

    // fuerzas sobre la carga y torques
    if (st.vectors) {
      const L0 = 30 * s;
      const T = parado ? st.m * P.g : q.T;
      const LT = (L0 * T) / (st.m * P.g);
      arrow(ctx, bx - 7 * s, hookY + 2 * s, bx - 7 * s, hookY + 2 * s - LT, '#ff8a8a', 3);
      label(ctx, 'T', '', bx - 20 * s, hookY - LT * 0.55, '#ff9a9a', 16 * Math.max(s, 0.8));
      arrow(ctx, bx, bottom, bx, bottom + L0, '#e7efff', 3);
      label(ctx, 'mg', '', bx - 20 * s, bottom + L0 * 0.6, '#e7efff', 15 * Math.max(s, 0.8));
      if (pr.v > 0.005) {
        const Lv = (38 * s * pr.v) / P.v;
        const vx = bx - bW / 2 - 10 * s;
        arrow(ctx, vx, rim + bH * 0.85, vx, rim + bH * 0.85 - Lv, '#2ee6b6', 3);
        label(ctx, 'v', '', vx - 11 * s, rim + bH * 0.85 - Lv * 0.6, '#7cf0cf', 16 * Math.max(s, 0.8));
      }
      if (!parado) {
        // torque que el reductor entrega al tambor (antihorario: enrolla el cable)
        const refTam = P.taunom * P.i * P.etar.actual;
        const span = Math.min(2.9, (2.4 * q.taut) / refTam);
        arcArrow(ctx, dx, dy, Rd * 1.42, 3.35, 3.35 + span, '#ffb36b', 3 * s);
        const [lx, ly] = polar(dx, dy, Rd * 1.42 + 17 * s, 3.35 + span * 0.45);
        label(ctx, 'τ', 'red', lx, ly, '#ffc58f', 16 * Math.max(s, 0.8));
      }
    }

    // recuadro del eje del motor (gira i = 36 veces más rápido que el tambor)
    const B = Math.max(84, 132 * s);
    const ix = 14;
    const iy = narrow ? 80 : 52;
    ctx.save();
    ctx.fillStyle = 'rgba(10,21,48,0.62)';
    ctx.strokeStyle = 'rgba(160,190,255,0.28)';
    ctx.lineWidth = 1;
    rrect(ctx, ix, iy, B, B + 18, 12);
    ctx.fill();
    ctx.stroke();
    texto(ctx, 'Eje del motor', ix + B / 2, iy + 16, { color: '#ffffff', font: '700 11.5px Inter, system-ui, sans-serif' });
    const wm = parado ? 0 : q.wm;
    const Rr = B * 0.29;
    const rcx = ix + B / 2;
    const rcy = iy + 28 + Rr + 6;
    rotorMotor(ctx, rcx, rcy, Rr, P.i * thT, wm);
    if (st.vectors && !parado) {
      const span = Math.min(5.2, (3.6 * q.taum) / (P.taunom * 1.25));
      arcArrow(ctx, rcx, rcy, Rr + 7, 0.55, 0.55 + span, '#ffb36b', 2.6);
    }
    texto(ctx, parado ? 'freno aplicado' : `${es((wm * 30) / Math.PI, 0)} rpm · ${es(q.taum, 1)} N·m`, rcx, iy + B + 10, {
      color: parado ? '#ffd27a' : '#c9d6ee',
      font: '600 11px Inter, system-ui, sans-serif',
    });
    ctx.restore();
    // guía del recuadro al motor
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(160,190,255,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ix + B / 2, iy + B + 18);
    ctx.lineTo((mx1 + mx2) / 2, baseY - mh - 26 * s);
    ctx.stroke();
    ctx.restore();

    // fase del movimiento
    const fases = [
      ['En reposo: el motor va a arrancar', '#c9d6ee'],
      [`Arranque · a = ${signo(pr.a, 2)} m/s²`, '#ffc58f'],
      [`Crucero · v = ${es(P.v, 2)} m/s`, '#7cf0cf'],
      [`Frenado · a = ${signo(pr.a, 2)} m/s²`, '#a9c8ff'],
      ['Arriba: el freno sostiene la carga', '#ffd27a'],
    ];
    const [ft, fc] = fases[pr.fase];
    texto(ctx, ft, 14, h - 12 * s, { align: 'left', color: fc, font: `700 ${12 * Math.max(s, 0.9)}px Inter, system-ui, sans-serif` });
  }

  // ----------------------------------------------------------- gráfica
  const VIEWS = {
    tau: { lab: 'torque del motor (N·m)', unit: 'N·m', d: 2, k: 1, key: 'tau', nom: 'τ<sub>m</sub>' },
    pe: { lab: 'potencia eléctrica (W)', unit: 'W', d: 0, k: 1, key: 'pe', nom: 'P<sub>e</sub>' },
    E: { lab: 'energía consumida (kJ)', unit: 'kJ', d: 1, k: 0.001, key: 'E', nom: 'E<sub>e</sub>' },
  };

  function paso(rango, n) {
    const raw = rango / n;
    const p = 10 ** Math.floor(Math.log10(raw));
    for (const f of [1, 2, 2.5, 5, 10]) if (f * p >= raw) return f * p;
    return 10 * p;
  }

  let geo = null;
  const visibles = () => (st.compare ? REDS.filter((r) => r !== st.red).concat(st.red) : [st.red]);

  function drawPlot() {
    const { w, h } = fit(plot, pctx);
    const V = VIEWS[st.view];
    const ctx = pctx;
    const xmax = st.zoom ? ZOOM : ttot;
    const reds = visibles();
    const k1 = Math.min(SER[st.red].n, Math.round(xmax / DT));
    let ymax = 0;
    for (const r of reds) {
      const arr = SER[r][V.key];
      for (let k = 0; k <= k1; k++) ymax = Math.max(ymax, arr[k] * V.k);
    }
    if (st.view === 'tau') ymax = Math.max(ymax, P.taunom * 1.12);
    const yst = paso(ymax * 1.08, 5);
    const ytop = Math.ceil((ymax * 1.06) / yst) * yst;
    const m = { l: 54, r: 14, t: 14, b: 38 };
    const X = (t) => m.l + (t / xmax) * (w - m.l - m.r);
    const Y = (v) => h - m.b - (v / ytop) * (h - m.t - m.b);
    geo = { X, Y, m, w, h, V, xmax };
    ctx.clearRect(0, 0, w, h);
    // fases de rampa
    ctx.fillStyle = 'rgba(244,114,48,0.08)';
    ctx.fillRect(X(0), m.t, X(Math.min(st.tr, xmax)) - X(0), h - m.t - m.b);
    if (!st.zoom) {
      ctx.fillStyle = 'rgba(37,125,224,0.08)';
      ctx.fillRect(X(ttot - st.tr), m.t, X(ttot) - X(ttot - st.tr), h - m.t - m.b);
    }
    // rejilla y ejes
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.strokeStyle = '#eef1f6';
    ctx.lineWidth = 1;
    ctx.fillStyle = C.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = 0; v <= ytop + 1e-9; v += yst) {
      ctx.beginPath();
      ctx.moveTo(X(0), Y(v));
      ctx.lineTo(X(xmax), Y(v));
      ctx.stroke();
      ctx.fillText(es(v, yst < 1 ? 1 : 0), m.l - 8, Y(v));
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xst = st.zoom ? 0.5 : 5;
    for (let t = 0; t <= xmax + 1e-9; t += xst) {
      ctx.beginPath();
      ctx.moveTo(X(t), m.t);
      ctx.lineTo(X(t), h - m.b);
      ctx.stroke();
      ctx.fillText(es(t, st.zoom ? 1 : 0), X(t), h - m.b + 6);
    }
    ctx.strokeStyle = '#b8c2d6';
    ctx.beginPath();
    ctx.moveTo(X(0), h - m.b + 0.5);
    ctx.lineTo(X(xmax), h - m.b + 0.5);
    ctx.stroke();
    ctx.fillStyle = C.ink2;
    ctx.font = '600 11.5px Inter, system-ui, sans-serif';
    ctx.fillText(st.zoom ? 't (s) · arranque ampliado' : 't (s)', X(xmax / 2), h - m.b + 22);
    ctx.save();
    ctx.translate(13, (m.t + h - m.b) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(V.lab, 0, -6);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(m.l, m.t - 2, w - m.l - m.r, h - m.t - m.b + 2);
    ctx.clip();
    const S0 = SER[st.red];
    const stride = Math.max(1, Math.floor(k1 / ((w - m.l - m.r) * 1.5)));
    const trazar = (arr, k, kEnd, f) => {
      ctx.beginPath();
      for (let j = 0; j <= kEnd; j += k) (j ? ctx.lineTo : ctx.moveTo).call(ctx, X(j * DT), Y(f(arr[j])));
      ctx.lineTo(X(kEnd * DT), Y(f(arr[kEnd])));
      ctx.stroke();
    };
    const kCur = Math.min(k1, Math.round(st.t / DT));
    // referencias de cada vista
    if (st.view === 'tau') {
      const refs = [
        [P.taunom, C.ink, [], `nominal ${es(P.taunom, 1)} N·m`],
        [P.criterio * P.taunom, C.ok, [6, 4], `80 % del nominal (criterio de régimen)`],
        [1.5 * P.taunom, C.bad, [6, 4], `150 % (límite de arranque)`],
      ];
      for (const [v, col, dash, txt] of refs) {
        if (v > ytop) continue;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(X(0), Y(v));
        ctx.lineTo(X(xmax), Y(v));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = col;
        ctx.font = '600 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(txt, X(xmax) - 6, Y(v) - 3);
      }
    }
    if (st.view === 'pe') {
      // energía consumida hasta el instante actual = área bajo P_e
      ctx.fillStyle = C[st.red] + '1f';
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      for (let j = 0; j <= kCur; j += stride) ctx.lineTo(X(j * DT), Y(S0.pe[j]));
      ctx.lineTo(X(kCur * DT), Y(S0.pe[kCur]));
      ctx.lineTo(X(kCur * DT), Y(0));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.P;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      trazar(S0.pu, stride, k1, (x) => x);
      ctx.setLineDash([]);
    }
    if (st.view === 'E') {
      ctx.strokeStyle = C.P;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let j = 0; j <= k1; j += stride) (j ? ctx.lineTo : ctx.moveTo).call(ctx, X(j * DT), Y((st.m * P.g * perfil(j * DT).y) / 1000));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // curvas de los otros reductores (tenues) y del elegido
    for (const r of reds) {
      const arr = SER[r][V.key];
      const f = (x) => x * V.k;
      if (r !== st.red) {
        ctx.strokeStyle = C[r] + 'a0';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        trazar(arr, stride, k1, f);
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = C[r] + '45';
        ctx.lineWidth = 1.6;
        trazar(arr, stride, k1, f);
        ctx.strokeStyle = C[r];
        ctx.lineWidth = 2.6;
        if (kCur > 0) trazar(arr, stride, kCur, f);
      }
    }
    ctx.restore();
    // cursor de tiempo
    if (st.t <= xmax + 1e-9) {
      const yv = enSerie(S0[V.key], st.t) * V.k;
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X(st.t), m.t);
      ctx.lineTo(X(st.t), h - m.b);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X(st.t), Y(yv), 6, 0, 2 * Math.PI);
      ctx.fillStyle = C[st.red];
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
    }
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
      for (const r of reds) {
        ctx.beginPath();
        ctx.arc(X(st.hover), Y(enSerie(SER[r][V.key], st.hover) * V.k), r === st.red ? 4.5 : 3.5, 0, 2 * Math.PI);
        ctx.fillStyle = C[r];
        ctx.fill();
      }
    }
  }

  function legendFor() {
    const items = visibles()
      .slice()
      .reverse()
      .map((r) => `<span><span class="sw${r === st.red ? '' : ' dash'}" style="color:${C[r]}"></span>${NOMBRE[r]}${r === st.red ? ' (elegido)' : ''}</span>`);
    if (st.view === 'pe') {
      items.push(`<span><span class="sw dash" style="color:${C.P}"></span>Potencia útil T·v</span>`);
      items.push(`<span><span class="sw band" style="background:${C[st.red]}33"></span>Energía consumida hasta t</span>`);
    }
    if (st.view === 'E') items.push(`<span><span class="sw dash" style="color:${C.P}"></span>Energía potencial mgy</span>`);
    items.push(`<span><span class="sw band" style="background:rgba(244,114,48,0.18)"></span>Rampas de arranque y frenado</span>`);
    $('plotlegend').innerHTML = items.join('');
  }

  // ----------------------------------------------------------- barras de energía
  function drawBars() {
    const max = Math.max(...REDS.map((r) => SER[r].tot.pe));
    const util = (st.m * P.g * P.h) / 1000;
    const partes = [
      ['pu', 'var(--P)', '', 'útil'],
      ['reductor', 'var(--actual)', '', 'reductor'],
      ['motor', 'var(--motor)', 'dk', 'motor'],
      ['tambor', 'var(--E)', '', 'tambor y polea'],
    ];
    $('ebars').innerHTML = REDS.map((r) => {
      const t = SER[r].tot;
      const spans = partes
        .filter(([k]) => t[k] > 1)
        .map(([k, col, cls, nom]) => {
          const pct = (100 * t[k]) / max;
          const txt = pct > 9 ? `${es(t[k] / 1000, 1)} kJ` : '';
          return `<span class="${cls}" style="width:${pct.toFixed(2)}%;background:${col}" title="${nom}: ${es(t[k] / 1000, 1)} kJ">${txt}</span>`;
        })
        .join('');
      return (
        `<div class="ebar${r === st.red ? ' on' : ''}" data-red="${r}" role="button" tabindex="0" aria-pressed="${r === st.red}" aria-label="Reductor ${NOMBRE[r]}: ${es(t.pe / 1000, 1)} kJ por izada">` +
        `<span class="nm">${NOMBRE[r]}</span><div class="track">${spans}</div>` +
        `<span class="tot"><b>${es(t.pe / 1000, 1)} kJ</b> · ${es((100 * util * 1000) / t.pe, 0)} %</span></div>`
      );
    }).join('');
    $('ebar-sub').textContent = `${es(st.m, 0)} kg · rampa ${es(st.tr, 1)} s · ΔU = mgh = ${es(util, 1)} kJ`;
    const kwh = (r) => (SER[r].tot.pe * P.ciclos * P.dias) / 3.6e6;
    const A = SER.actual.tot;
    let nota;
    if (st.red === 'actual') {
      nota = `Con el sin fin se pierden <b>${es(A.reductor / 1000, 1)} kJ</b> en el reductor en cada izada (${es((100 * A.reductor) / A.pe, 0)} % de lo que toma de la red). Con ${P.ciclos} izadas al día durante ${P.dias} días son <b>${es(kwh('actual'), 0)} kWh</b> al año (≈ ${es((kwh('actual') * P.tarifa) / 1000, 0)} mil COP).`;
    } else if (st.red === 'mejora') {
      const ah = A.pe - SER.mejora.tot.pe;
      const kw = kwh('actual') - kwh('mejora');
      nota = `El helicoidal ahorra <b>${es(ah / 1000, 1)} kJ</b> por izada (${es((100 * ah) / A.pe, 0)} %) frente al sin fin: <b>≈ ${es(kw, 0)} kWh</b> y ${es((kw * P.tarifa) / 1000, 0)} mil COP al año con ${P.ciclos} izadas diarias durante ${P.dias} días.`;
    } else {
      nota = `Sin pérdidas, la red solo entregaría la energía potencial ganada, <b>${es(util, 1)} kJ</b>: es el límite físico. El sin fin consume <b>${es(A.pe / (util * 1000), 2)} veces</b> esa energía.`;
    }
    $('enote').innerHTML = nota;
    $('ebars')
      .querySelectorAll('.ebar')
      .forEach((el) => {
        const elegir = () => $('red').querySelector(`[data-v="${el.dataset.red}"]`).click();
        el.addEventListener('click', elegir);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            elegir();
          }
        });
      });
  }

  // ----------------------------------------------------------- barra de tiempo
  function drawScrub() {
    const pa = (100 * st.tr) / ttot;
    $('zones').innerHTML =
      `<div style="width:${pa}%;background:#f7a76c"></div>` +
      `<div style="width:${100 - 2 * pa}%;background:#7fd3a6"></div>` +
      `<div style="width:${pa}%;background:#9cc3f2"></div>`;
    $('zlabels').innerHTML =
      `<span class="ini" style="left:0">↑ arranque</span>` +
      `<span style="left:50%">crucero a ${es(P.v, 2)} m/s</span>` +
      `<span class="fin" style="left:100%">frenado ↑</span>`;
    const tk = [];
    for (let t = 0; t < ttot - 2.5; t += 5) tk.push(`<span style="left:${((100 * t) / ttot).toFixed(2)}%">${t ? es(t, 0) : '0 s'}</span>`);
    tk.push(`<span style="left:100%;transform:translateX(-100%)">${es(ttot, 1)} s</span>`);
    $('ticks').innerHTML = tk.join('');
    const sc = $('scrub');
    sc.max = ttot.toFixed(3);
  }

  // ----------------------------------------------------------- lecturas
  const ids = ['tau', 'taupct', 'pe', 'pu', 'wm', 'rpm', 'T', 'a', 'K', 'kpct', 'E', 'Etot', 'U', 'y', 'eta', 'etaciclo', 'hud-t', 'hud-y', 'hud-n'];
  const out = {};
  ids.forEach((k) => (out[k] = $('o-' + k)));
  const verdict = $('verdict');

  function readouts() {
    const t = st.t;
    const { pr, parado, q } = instante(t);
    const c = SER[st.red];
    const tau = parado ? 0 : q.taum;
    const wm = parado ? 0 : q.wm;
    const wt = parado ? 0 : q.wt;
    const Km = 0.5 * P.jm * wm * wm;
    const K = Km + 0.5 * P.it * wt * wt + 0.5 * st.m * pr.v * pr.v;
    out.tau.textContent = es(tau, 2);
    out.taupct.textContent = es((100 * tau) / P.taunom, 0);
    out.pe.textContent = es(parado ? 0 : q.pe, 0);
    out.pu.textContent = es(parado ? 0 : q.pu, 0);
    out.wm.textContent = es(wm, 1);
    out.rpm.textContent = es((wm * 30) / Math.PI, 0);
    out.T.textContent = es(parado ? st.m * P.g : q.T, 0);
    out.a.textContent = signo(parado ? 0 : pr.a, 2);
    out.K.textContent = es(K, 1);
    out.kpct.textContent = K > 0.05 ? es((100 * Km) / K, 0) : '—';
    out.E.textContent = es(enSerie(c.E, t) / 1000, 1);
    out.Etot.textContent = es(c.tot.pe / 1000, 1);
    out.U.textContent = es((st.m * P.g * pr.y) / 1000, 1);
    out.y.textContent = es(pr.y, 2);
    out.eta.textContent = es(100 * c.etaReg, 1);
    out.etaciclo.textContent = es((100 * st.m * P.g * P.h) / c.tot.pe, 1);
    out['hud-t'].textContent = es(t, 1);
    out['hud-y'].textContent = es(pr.y, 2);
    out['hud-n'].textContent = es((wt * 30) / Math.PI, 1);
    // veredicto del reductor elegido frente a los criterios del informe
    const pr_ = c.reg.taum / P.taunom;
    const pa = c.arr.taum / P.taunom;
    const pre = st.red === 'ideal' ? 'Referencia ideal (sin pérdidas). ' : '';
    const cifras = `régimen <b>${es(c.reg.taum, 2)} N·m (${es(100 * pr_, 0)} %)</b> y arranque <b>${es(c.arr.taum, 2)} N·m (${es(100 * pa, 0)} %)</b> del nominal`;
    const cap = `Carga máxima en régimen ≈ <b>${es(c.mmax, 0)} kg</b>.`;
    let cls;
    let html;
    if (pr_ > 1) {
      cls = 'bad';
      html = `${pre}Sobrecarga: ${cifras}. El motor no puede sostener la izada. ${cap}`;
    } else if (pa > 1.5) {
      cls = 'bad';
      html = `${pre}Pico de arranque excesivo: ${cifras}. Alargue la rampa del variador. ${cap}`;
    } else if (pr_ > P.criterio) {
      cls = 'warn';
      html = `${pre}No cumple el criterio del 80 %: ${cifras}. ${cap}`;
    } else {
      cls = 'ok';
      html = `${pre}Cumple los dos criterios: ${cifras}. ${cap}`;
    }
    verdict.className = 'verdict ' + cls;
    verdict.innerHTML = '<span class="dot"></span><span>' + html + '</span>';
    const sc = $('scrub');
    sc.value = t;
    sc.setAttribute('aria-valuetext', `t = ${es(t, 1)} s; altura ${es(pr.y, 2)} m; torque ${es(tau, 2)} N·m`);
  }

  function render() {
    drawStage();
    drawPlot();
    readouts();
  }

  function recalcular() {
    calcular();
    st.t = Math.min(st.t, ttot);
    drawScrub();
    drawBars();
    legendFor();
    render();
  }

  // ----------------------------------------------------------- animación
  let last = null;
  function loop(ts) {
    if (!st.playing) {
      last = null;
      return;
    }
    if (last != null) {
      st.t = Math.min(ttot, st.t + ((ts - last) / 1000) * st.speed);
      if (st.t >= ttot) setPlaying(false);
    }
    last = ts;
    render();
    if (st.playing) requestAnimationFrame(loop);
  }

  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>';

  function setPlaying(p) {
    if (p && st.t >= ttot - 1e-6) st.t = 0;
    st.playing = p;
    $('play').innerHTML = (p ? ICON_PAUSE : ICON_PLAY) + `<span>${p ? 'Pausa' : 'Reproducir'}</span>`;
    $('play').setAttribute('aria-pressed', String(p));
    $('playbig').hidden = p || st.t > 0;
    if (p) requestAnimationFrame(loop);
    render();
  }

  function seek(t) {
    st.t = Math.max(0, Math.min(ttot, t));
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

  function segmented(id, key, parse, after) {
    const el = $(id);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      st[key] = parse(b.dataset.v);
      if (after) after();
      render();
    });
  }
  segmented('speed', 'speed', parseFloat);
  segmented('view', 'view', String, legendFor);
  segmented('red', 'red', String, () => {
    drawBars();
    legendFor();
  });

  $('masa').addEventListener('input', (e) => {
    st.m = parseFloat(e.target.value);
    $('o-masa').textContent = es(st.m, 0);
    recalcular();
  });
  $('rampa').addEventListener('input', (e) => {
    st.tr = parseFloat(e.target.value);
    $('o-rampa').textContent = es(st.tr, 1);
    recalcular();
  });

  [
    ['t-vectors', 'vectors'],
    ['t-compare', 'compare'],
    ['t-zoom', 'zoom'],
  ].forEach(([id, key]) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', (e) => {
      st[key] = e.target.checked;
      legendFor();
      render();
    });
  });

  function fijarMasa(mv) {
    const el = $('masa');
    if (parseFloat(el.value) === mv) return;
    el.value = mv;
    el.dispatchEvent(new Event('input'));
  }

  document.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', () => {
      setPlaying(false);
      fijarMasa(b.dataset.masa ? parseFloat(b.dataset.masa) : P.m);
      if (b.dataset.red) $('red').querySelector(`[data-v="${b.dataset.red}"]`).click();
      if (b.dataset.view) $('view').querySelector(`[data-v="${b.dataset.view}"]`).click();
      const z = $('t-zoom');
      if (z && z.checked !== (b.dataset.zoom === '1')) z.click();
      seek(parseFloat(b.dataset.goto));
      $('stagecard').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    })
  );

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input[type="range"]')) return;
    if (e.code === 'Space' && !e.target.closest('button, [role="button"]')) {
      e.preventDefault();
      setPlaying(!st.playing);
    } else if (e.key === 'ArrowRight') {
      seek(st.t + (e.shiftKey ? 1 : 0.1));
    } else if (e.key === 'ArrowLeft') {
      seek(st.t - (e.shiftKey ? 1 : 0.1));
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
    const t = ((x - geo.m.l) / (geo.w - geo.m.l - geo.m.r)) * geo.xmax;
    if (t < 0 || t > geo.xmax) {
      st.hover = null;
      tip.hidden = true;
      drawPlot();
      return;
    }
    st.hover = t;
    const V = geo.V;
    const pr = perfil(t);
    let html = `<b>t = ${es(t, 2)} s</b> · y = ${es(pr.y, 2)} m<br>`;
    for (const red of visibles().slice().reverse()) {
      const v = enSerie(SER[red][V.key], t) * V.k;
      html += `<i style="background:${C[red]}"></i>${NOMBRE[red]}: ${V.nom} = ${es(v, V.d)} ${V.unit}<br>`;
    }
    if (st.view === 'tau') html += `<span style="opacity:.75">${es((100 * enSerie(SER[st.red].tau, t)) / P.taunom, 0)} % del nominal (${NOMBRE[st.red].toLowerCase()})</span>`;
    if (st.view === 'pe') html += `<i style="background:${C.P}"></i>útil T·v = ${es(enSerie(SER[st.red].pu, t), 0)} W`;
    if (st.view === 'E') html += `<i style="background:${C.P}"></i>mgy = ${es((st.m * P.g * pr.y) / 1000, 1)} kJ`;
    tip.innerHTML = html;
    tip.hidden = false;
    const tw = tip.offsetWidth;
    const left = x + 14 + tw > r.width ? x - tw - 14 : x + 14;
    tip.style.left = left + 10 + 'px';
    tip.style.top = Math.max(4, Math.min(r.height - tip.offsetHeight - 4, geo.Y(enSerie(SER[st.red][V.key], t) * V.k) - 30)) + 'px';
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

  // ----------------------------------------------------------- inicio
  recalcular();
  if ('ResizeObserver' in window) new ResizeObserver(() => render()).observe(document.body);
  window.addEventListener('resize', render);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);

  // API mínima para pruebas automáticas
  function lecturas() {
    const o = {};
    for (const k of ids) o[k] = out[k].textContent;
    o.veredicto = verdict.textContent;
    o.Etot_J = SER[st.red].tot.pe;
    return o;
  }
  window.simulador = { seek, setPlaying, estado: st, lecturas, series: () => SER };
})();
