// Ilustraciones propias (SVG) del proyecto integrador: malacate eléctrico de obra.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).

export const C = {
  tau: '#f47230',
  P: '#00a06b',
  E: '#7b5cd6',
  actual: '#d1495b',
  mejora: '#1d7fb8',
  motor: '#f2a600',
  theta: '#6a4ce2',
  omega: '#257de0',
  alpha: '#f47230',
  v: '#00b894',
  at: '#f2a600',
  ac: '#ec4647',
  s: '#008a17',
  ink: '#14213d',
  ink2: '#5b6478',
  line: '#d8deea',
  navy: '#0a1530',
  gold: '#f5b841',
};

const f = (n) => (Math.round(n * 100) / 100).toString();
const deg = (r) => (r * 180) / Math.PI;
let uid = 0;
const nid = (p) => `${p}${++uid}`;

// Punto sobre la circunferencia de radio R para un ángulo θ (antihorario desde arriba)
export const polar = (cx, cy, R, th) => [cx - R * Math.sin(th), cy - R * Math.cos(th)];

export function arrow(x1, y1, x2, y2, { color = C.ink, w = 2.4, head = 10, dash = '', op = 1 } = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - head * Math.cos(a);
  const by = y2 - head * Math.sin(a);
  const hw = head * 0.48;
  const p1 = [bx + hw * Math.sin(a), by - hw * Math.cos(a)];
  const p2 = [bx - hw * Math.sin(a), by + hw * Math.cos(a)];
  return (
    `<g opacity="${op}"><line x1="${f(x1)}" y1="${f(y1)}" x2="${f(bx)}" y2="${f(by)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` +
    `<path d="M${f(x2)},${f(y2)} L${f(p1[0])},${f(p1[1])} L${f(p2[0])},${f(p2[1])} Z" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/></g>`
  );
}

// Arco antihorario (en el sentido físico) de θ1 a θ2, con punta opcional
export function arcArrow(cx, cy, R, th1, th2, { color = C.omega, w = 2.4, head = 11, arrowHead = true, dash = '' } = {}) {
  const n = 40;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const th = th1 + ((th2 - th1) * i) / n;
    const [x, y] = polar(cx, cy, R, th);
    d += `${i ? 'L' : 'M'}${f(x)},${f(y)} `;
  }
  let out = `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  if (arrowHead) {
    const [x2, y2] = polar(cx, cy, R, th2);
    const s = Math.sign(th2 - th1) || 1;
    const tx = -Math.cos(th2) * s;
    const ty = Math.sin(th2) * s;
    out += arrow(x2 - tx * 2, y2 - ty * 2, x2 + tx * head * 0.9, y2 + ty * head * 0.9, { color, w: 0.01, head });
  }
  return out;
}

// Etiqueta matemática dentro de un SVG (fuentes de KaTeX para que coincida con las
// ecuaciones). Acepta expresiones simples: letras en cursiva, "_x" para subíndice.
export function mlabel(x, y, expr, { sub = '', color = C.ink, size = 18, anchor = 'middle', weight = 400, halo = '' } = {}) {
  const haloAttr = halo ? `paint-order="stroke" stroke="${halo}" stroke-width="4" stroke-linejoin="round"` : '';
  const full = sub ? `${expr}_${sub}` : expr;
  let out = '';
  let lowered = false;
  for (let i = 0; i < full.length; i++) {
    const ch = full[i];
    if (ch === '_' && i + 1 < full.length) {
      let sc = full[++i];
      if (sc === '{') {
        const fin = full.indexOf('}', i);
        sc = full.slice(i + 1, fin);
        i = fin;
      }
      out += `<tspan font-family="KaTeX_Main, serif" font-style="normal" font-size="${f(size * 0.7)}" dy="${f(size * 0.24)}">${sc}</tspan>`;
      lowered = true;
      continue;
    }
    const dy = lowered ? ` dy="${f(-size * 0.24)}"` : '';
    lowered = false;
    if (/[A-Za-z\u0370-\u03FF]/.test(ch)) {
      out += `<tspan font-family="KaTeX_Math, 'Source Serif 4', serif" font-style="italic"${dy}>${ch}</tspan>`;
    } else {
      const c2 = ch === ' ' ? '\u2009' : ch;
      out += `<tspan font-family="KaTeX_Main, 'Source Serif 4', serif" font-style="normal"${dy}>${c2}</tspan>`;
    }
  }
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${color}" ${haloAttr}>${out}</text>`;
}

export function rejilla(cx, cy, R, { color = '#9aa8c4', op = 0.5, spokes = 48, rim = 2.2 } = {}) {
  let g = `<g opacity="${op}" fill="none" stroke="${color}">`;
  g += `<circle cx="${cx}" cy="${cy}" r="${f(R)}" stroke-width="${rim}"/>`;
  for (const k of [0.82, 0.62, 0.42]) g += `<circle cx="${cx}" cy="${cy}" r="${f(R * k)}" stroke-width="0.7"/>`;
  for (let i = 0; i < spokes; i++) {
    const th = (2 * Math.PI * i) / spokes;
    const [x1, y1] = polar(cx, cy, R * 0.25, th);
    const [x2, y2] = polar(cx, cy, R, th);
    g += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width="0.55"/>`;
  }
  return g + '</g>';
}


export const icon = {
  rotor: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C11 6 12.5 3 15 3c1.6 0 2 2.2 0 4.1L13.4 8.6M14 13.2c3.6 1.4 5.4 4.2 4 6.3-.9 1.4-3 .6-3.6-2.1l-.4-2.2M10 13c-2.7 2.6-6 2.9-7.1.7-.8-1.4.9-2.9 3.5-2l2.1.7"/></svg>`,
  pregunta: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 3.8"/><circle cx="12" cy="17.2" r=".6" fill="${c}"/></svg>`,
  datos: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M3.5 14h17M9.5 4v16M15 4v16"/></svg>`,
  supuestos: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>`,
  ecuaciones: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 5H8l5 7-5 7h9"/></svg>`,
  grafica: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16"/><path d="M7 16c3-1 4-8 7-9.5 2-.9 3.5-.6 5-.5"/><circle cx="10" cy="12" r=".8" fill="${c}"/><circle cx="14" cy="7.5" r=".8" fill="${c}"/></svg>`,
  criterio: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z"/></svg>`,
  check: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>`,
  play: (c = 'currentColor') => `<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="${c}"/></svg>`,
  flecha: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  reloj: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  ia: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>`,
  archivo: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>`,
  libro: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>`,
};

// --------------------------------------------------------------------------- //
// Geometría compartida: tangente exterior entre dos circunferencias
// --------------------------------------------------------------------------- //
function tangenteExterior([x1, y1, r1], [x2, y2, r2], lado = 1) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const k = (r1 - r2) / d;
  const s = Math.sqrt(1 - k * k);
  // perpendicular elegida por "lado" (+1: arriba-izquierda en pantalla)
  const px = lado * uy;
  const py = -lado * ux;
  const nx = k * ux + s * px;
  const ny = k * uy + s * py;
  return { p1: [x1 + r1 * nx, y1 + r1 * ny], p2: [x2 + r2 * nx, y2 + r2 * ny], n: [nx, ny] };
}

const txt = (x, y, s, { size = 11, color = C.ink, anchor = 'start', weight = 600, halo = '#fff', italic = false } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-family="Inter, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${italic ? ' font-style="italic"' : ''}${halo ? ` paint-order="stroke" stroke="${halo}" stroke-width="3.5" stroke-linejoin="round"` : ''}>${s}</text>`;

function ondas(x, y, n = 3, color = '#e07a5f') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const xx = x + i * 9;
    s += `<path d="M${xx},${y} q4,-6 0,-12 q-4,-6 0,-12 q4,-6 0,-12" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  return s + arrow(x + 9, y - 30, x + 9, y - 44, { color, w: 1.6, head: 7 });
}

function torre(x, yTop, yBase, w = 30) {
  let s = `<g stroke="#8a95ab" stroke-width="1.6" fill="none">`;
  s += `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yBase}"/><line x1="${x + w}" y1="${yTop}" x2="${x + w}" y2="${yBase}"/>`;
  const paso = 30;
  for (let y = yTop; y < yBase; y += paso) {
    s += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke-width="1"/>`;
    s += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${Math.min(y + paso, yBase)}" stroke-width="0.9"/>`;
  }
  return s + '</g>';
}

// --------------------------------------------------------------------------- //
// Figura 1: diagrama físico del malacate (frontera, eje, radios, fuerzas, torques)
// --------------------------------------------------------------------------- //
export function diagramaSVG(T) {
  const W = 760;
  const H = 440;
  const suelo = 412;
  const D = [238, 312, 46]; // tambor
  const S = [588, 96, 22]; // polea de reenvío
  const xc = S[0] + S[2]; // línea vertical del cable hacia la carga
  const carga = { x: xc - 36, y: 238, w: 72, h: 62 };
  const tg = tangenteExterior(D, S, 1);
  const [p1x, p1y] = tg.p1;
  const [p2x, p2y] = tg.p2;
  const L = Math.hypot(p2x - p1x, p2y - p1y);
  const ux = (p2x - p1x) / L;
  const uy = (p2y - p1y) / L;
  const cable = `M${f(p1x)},${f(p1y)} L${f(p2x)},${f(p2y)} A${S[2]},${S[2]} 0 0 1 ${f(xc)},${S[1]} L${f(xc)},${carga.y}`;
  const gid = nid('dg');
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">`;
  s += `<defs><linearGradient id="${gid}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fb"/><stop offset="1" stop-color="#dfe5f1"/></linearGradient>`;
  s += `<radialGradient id="${gid}b" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#d7e0f0"/><stop offset="1" stop-color="#9fb0cf"/></radialGradient>`;
  s += `<pattern id="${gid}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#a9b3c6" stroke-width="1.4"/></pattern></defs>`;

  // Frontera del sistema: malacate + cable + polea + carga
  s += `<g opacity="0.13" fill="${C.omega}" stroke="${C.omega}" stroke-linejoin="round" stroke-linecap="round">`;
  s += `<rect x="40" y="196" width="282" height="206" rx="26" stroke="none"/>`;
  s += `<path d="${cable}" fill="none" stroke-width="38"/>`;
  s += `<circle cx="${S[0]}" cy="${S[1]}" r="${S[2] + 19}" stroke="none"/>`;
  s += `<rect x="${carga.x - 46}" y="${carga.y - 22}" width="${carga.w + 70}" height="${carga.h + 34}" rx="20" stroke="none"/></g>`;
  s += `<g fill="none" stroke="${C.omega}" stroke-width="1.3" stroke-dasharray="6 4" opacity="0.55"><rect x="40" y="196" width="282" height="206" rx="26"/>`;
  s += `<rect x="${carga.x - 46}" y="${carga.y - 22}" width="${carga.w + 70}" height="${carga.h + 34}" rx="20"/></g>`;

  // Suelo, torre (externa) y pisos de la obra
  s += `<rect x="0" y="${suelo}" width="${W}" height="14" fill="url(#${gid}h)"/><line x1="0" y1="${suelo}" x2="${W}" y2="${suelo}" stroke="#7d889e" stroke-width="1.6"/>`;
  s += torre(662, 60, suelo);
  s += `<path d="M692,60 L560,60 L560,68 L692,68" fill="#b8c2d6" stroke="#8a95ab" stroke-width="1.2"/>`;
  s += `<rect x="${S[0] - 4}" y="64" width="8" height="${S[1] - 64}" fill="#b8c2d6" stroke="#8a95ab"/>`;
  s += txt(677, 34, 'torre: externa', { size: 9.5, color: C.ink2, anchor: 'middle', weight: 600 });
  s += txt(677, 46, '(reacción sin trabajo)', { size: 8.5, color: C.ink2, anchor: 'middle', weight: 500 });
  for (let k = 1; k <= 4; k++) {
    const y = suelo - k * 86;
    s += `<line x1="700" y1="${y}" x2="734" y2="${y}" stroke="#c3cad8" stroke-width="3"/>`;
  }
  s += arrow(748, suelo - 3, 748, 72, { color: C.ink2, w: 1.2, head: 8 }) + arrow(748, 72, 748, suelo - 3, { color: C.ink2, w: 0.01, head: 8 });
  s += `<text transform="translate(742 ${(suelo + 72) / 2}) rotate(-90)" text-anchor="middle" font-size="11" font-weight="700" fill="${C.ink}">h = 12,0 m (4 pisos)</text>`;

  // Conjunto motor + freno + reductor: va detrás del tambor, sobre el eje z
  s += `<rect x="54" y="214" width="124" height="66" rx="9" fill="url(#${gid}a)" stroke="#7d889e" stroke-width="1.3"/>`;
  for (let k = 0; k < 5; k++) s += `<line x1="${64 + k * 7}" y1="224" x2="${64 + k * 7}" y2="244" stroke="#9aa6bd" stroke-width="2"/>`;
  s += txt(104, 231, 'motor 2,2 kW', { size: 9.5, weight: 800, halo: '' });
  s += txt(104, 243, '1720 rpm', { size: 8.5, weight: 500, color: C.ink2, halo: '' });
  s += txt(64, 259, '+ freno + reductor i = 36', { size: 8.5, weight: 600, halo: '' });
  s += txt(64, 271, 'detrás del tambor (eje z)', { size: 8.5, weight: 500, color: C.ink2, halo: '', italic: true });
  s += `<path d="M178,262 L${D[0] - 9},${D[1] - 5}" fill="none" stroke="${C.ink2}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  // Bancada bajo el tambor
  s += `<rect x="${D[0] - 70}" y="384" width="140" height="12" rx="3" fill="#aeb8cc" stroke="#7d889e"/>`;
  s += `<path d="M${D[0] - 30},384 L${D[0]},${D[1]} L${D[0] + 30},384" fill="none" stroke="#8a95ab" stroke-width="5" stroke-linejoin="round"/>`;
  // Entrada de energía eléctrica y salida de calor (cruzan la frontera)
  s += arrow(4, 246, 52, 246, { color: C.P, w: 3, head: 10 });
  s += mlabel(8, 236, 'P_{e}', { color: C.P, size: 15, anchor: 'start', weight: 700 });
  s += txt(4, 264, 'red', { size: 8.5, color: C.ink2, weight: 500 });
  s += ondas(126, 208, 3);
  s += txt(158, 176, 'pérdidas (calor)', { size: 8.5, color: '#c0573f', weight: 700 });

  // Tambor (vista frontal: +z sale de la hoja)
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="${D[2] + 18}" fill="#eef2f8" stroke="#9aa6bd" stroke-width="1.2"/>`;
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="${D[2]}" fill="url(#${gid}b)" stroke="#5b6f99" stroke-width="1.6"/>`;
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="${D[2] - 5}" fill="none" stroke="#b6c3dc" stroke-width="0.8"/>`;
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="7" fill="#fff" stroke="${C.ink}" stroke-width="1.6"/><circle cx="${D[0]}" cy="${D[1]}" r="2.2" fill="${C.ink}"/>`;
  s += txt(D[0] + 10, D[1] + 4, 'z', { size: 10, weight: 700, italic: true });
  // Brazo de palanca r: del eje al punto de tangencia, perpendicular al cable
  s += `<line x1="${D[0]}" y1="${D[1]}" x2="${f(p1x)}" y2="${f(p1y)}" stroke="${C.theta}" stroke-width="2"/>`;
  s += mlabel((D[0] + p1x) / 2 - 10, (D[1] + p1y) / 2 + 4, 'r', { color: C.theta, size: 17, halo: '#fff', weight: 700 });
  const q = 7;
  const rxu = (p1x - D[0]) / D[2];
  const ryu = (p1y - D[1]) / D[2];
  s += `<path d="M${f(p1x - rxu * q)},${f(p1y - ryu * q)} l${f(ux * q)},${f(uy * q)} l${f(rxu * q)},${f(ryu * q)}" fill="none" stroke="${C.theta}" stroke-width="1.1"/>`;
  s += txt(D[0], D[1] + 28, `tambor r = 0,100 m`, { size: 8.5, anchor: 'middle', weight: 700 });
  s += `<text x="${D[0]}" y="${D[1] + 39}" text-anchor="middle" font-size="8.5" fill="${C.ink2}" paint-order="stroke" stroke="#fff" stroke-width="3">I<tspan font-size="6.5" dy="2">t</tspan><tspan dy="-2"> = ${T.i_t} kg·m²</tspan></text>`;

  // Cable: tambor → polea → carga
  s += `<path d="${cable}" fill="none" stroke="#2f3b55" stroke-width="2.4"/>`;
  s += `<circle cx="${S[0]}" cy="${S[1]}" r="${S[2]}" fill="url(#${gid}b)" stroke="#5b6f99" stroke-width="1.5"/><circle cx="${S[0]}" cy="${S[1]}" r="4" fill="${C.ink}"/>`;
  s += txt(S[0] - 32, 66, 'polea de reenvío', { size: 10, anchor: 'end', weight: 700 });
  s += `<text x="${S[0] - 32}" y="79" text-anchor="end" font-size="9" fill="${C.ink2}">η<tspan font-size="7" dy="2">p</tspan><tspan dy="-2"> = 0,96 (rodamientos)</tspan></text>`;
  s += txt((p1x + p2x) / 2 + 6, (p1y + p2y) / 2 + 22, 'cable de acero', { size: 9, color: C.ink2, weight: 600 });

  // Fuerza T sobre el tambor, aplicada en el punto de tangencia
  s += arrow(p1x, p1y, p1x + ux * 72, p1y + uy * 72, { color: C.ac, w: 3, head: 11 });
  s += mlabel(p1x + ux * 72 + 2, p1y + uy * 72 - 12, 'T', { color: C.ac, size: 18, halo: '#fff', weight: 700 });
  // Torques sobre el tambor: τ_red (+, antihorario) y T·r (−, horario)
  s += arcArrow(D[0], D[1], D[2] + 30, 1.8, 3.7, { color: C.tau, w: 3, head: 12 });
  s += mlabel(D[0] - 112, D[1] + 34, 'τ_{red}', { color: C.tau, size: 17, halo: '#fff', weight: 700 });
  s += txt(D[0] - 112, D[1] + 48, '(+, antihorario)', { size: 8.5, color: C.ink2, anchor: 'middle', weight: 600 });
  s += arcArrow(D[0], D[1], D[2] + 30, 5.55, 4.3, { color: C.ac, w: 2.2, head: 10, dash: '5 3' });
  s += mlabel(D[0] + 100, D[1] + 44, '−Tr', { color: C.ac, size: 16, halo: '#fff', weight: 700 });
  s += txt(D[0] + 100, D[1] + 58, '(horario)', { size: 8.5, color: C.ink2, anchor: 'middle', weight: 600 });

  // Carga (balde) y sus fuerzas
  const cx = xc;
  s += `<path d="M${carga.x},${carga.y + 8} L${carga.x + carga.w},${carga.y + 8} L${carga.x + carga.w - 8},${carga.y + carga.h} L${carga.x + 8},${carga.y + carga.h} Z" fill="#dfe6f3" stroke="#5b6f99" stroke-width="1.6"/>`;
  s += `<path d="M${carga.x + 6},${carga.y + 8} Q${cx},${carga.y - 14} ${carga.x + carga.w - 6},${carga.y + 8}" fill="none" stroke="#5b6f99" stroke-width="1.6"/>`;
  s += txt(cx, carga.y + 31, 'carga', { size: 10, anchor: 'middle', weight: 700, halo: '' });
  s += txt(cx, carga.y + 44, 'm = 250 kg', { size: 9.5, anchor: 'middle', weight: 600, color: C.ink2, halo: '' });
  s += arrow(cx, carga.y - 4, cx, carga.y - 66, { color: C.ac, w: 3, head: 11 });
  s += mlabel(cx + 12, carga.y - 44, 'T', { color: C.ac, size: 18, halo: '#fff', weight: 700, anchor: 'start' });
  s += arrow(cx, carga.y + carga.h, cx, carga.y + carga.h + 72, { color: C.ink, w: 3, head: 11 });
  s += mlabel(cx + 12, carga.y + carga.h + 56, 'mg', { size: 17, halo: '#fff', weight: 700, anchor: 'start' });
  s += txt(cx - 12, carga.y + carga.h + 66, 'gravedad: externa', { size: 8.5, color: C.ink2, anchor: 'end', weight: 600 });
  s += arrow(cx - 54, carga.y + carga.h - 4, cx - 54, carga.y + 8, { color: C.v, w: 2.6, head: 10 });
  s += mlabel(cx - 62, carga.y + 34, 'v, a', { color: C.v, size: 15, halo: '#fff', weight: 700, anchor: 'end' });

  // Convenciones y leyenda de la frontera
  s += `<g transform="translate(16 12)"><rect width="250" height="110" rx="10" fill="#fff" stroke="#d5dceb"/>`;
  s += txt(12, 19, 'CONVENCIONES', { size: 8.5, color: C.ink2, weight: 800, halo: '' });
  s += arcArrow(26, 44, 10, 0.5, 5.5, { color: C.omega, w: 2, head: 7 });
  s += `<text x="44" y="48" font-size="10" fill="${C.ink}">+θ, +ω, +τ: antihorario (vista frontal)</text>`;
  s += `<circle cx="26" cy="70" r="6" fill="#fff" stroke="${C.ink}" stroke-width="1.4"/><circle cx="26" cy="70" r="1.8" fill="${C.ink}"/>`;
  s += `<text x="44" y="74" font-size="10" fill="${C.ink}">eje z del tambor: sale de la hoja</text>`;
  s += arrow(26, 102, 26, 84, { color: C.v, w: 2, head: 7 });
  s += `<text x="44" y="97" font-size="10" fill="${C.ink}">+y: la carga sube · esquema sin escala</text></g>`;
  s += `<g transform="translate(278 12)"><rect width="168" height="44" rx="10" fill="#fff" stroke="#d5dceb"/>`;
  s += `<rect x="10" y="14" width="20" height="16" rx="5" fill="${C.omega}" fill-opacity="0.16" stroke="${C.omega}" stroke-opacity="0.55" stroke-dasharray="4 3"/>`;
  s += `<text x="38" y="21" font-size="9.5" font-weight="700" fill="${C.ink}">frontera del sistema</text><text x="38" y="34" font-size="8.5" fill="${C.ink2}">malacate + cable + polea + carga</text></g>`;
  return s + '</svg>';
}

// --------------------------------------------------------------------------- //
// Figura 2: flujo de potencia en régimen (diagrama de Sankey simplificado)
// --------------------------------------------------------------------------- //
export function flujoSVG(N) {
  const W = 760;
  const filas = [
    ['actual', 'Actual · reductor de tornillo sin fin', C.actual],
    ['mejora', 'Mejora · reductor helicoidal', C.mejora],
  ];
  const k = 66 / 2600; // px por watt (misma escala en ambas filas)
  const xs = { ini: 20, motor: 170, red: 345, tamb: 520, fin: 664 };
  const H = 270;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">`;
  filas.forEach(([clave, titulo, color], idx) => {
    const e = N.esc[clave];
    const pu = N.p_util;
    const pe = e.p_e_reg;
    const pm = e.p_m_reg;
    const pr = pm - e.perd_reg.reductor;
    const y0 = 46 + idx * 122;
    const h = { e: pe * k, m: pm * k, r: pr * k, u: pu * k };
    s += txt(20, y0 - 30, titulo, { size: 11, weight: 800, color, halo: '' });
    // banda principal (borde superior recto)
    const pts = [
      [xs.ini, y0], [xs.fin, y0], [xs.fin, y0 + h.u], [xs.tamb, y0 + h.u], [xs.tamb, y0 + h.r],
      [xs.red, y0 + h.r], [xs.red, y0 + h.m], [xs.motor, y0 + h.m], [xs.motor, y0 + h.e], [xs.ini, y0 + h.e],
    ];
    s += `<path d="M${pts.map((p) => p.map(f).join(',')).join(' L')} Z" fill="${color}" opacity="0.22"/>`;
    s += `<path d="M${xs.fin},${y0 - 8} L${xs.fin + 18},${y0 + h.u / 2} L${xs.fin},${y0 + h.u + 8} Z" fill="${color}" opacity="0.5"/>`;
    // ramas de pérdida (salen por debajo de cada etapa)
    const rama = (x, yTop, alto, etiqueta, valor, col) => {
      const x2 = x + 46;
      const yb = y0 + 82;
      let r = `<path d="M${x},${f(yTop)} C${x},${f(yTop + 30)} ${x2 - alto},${yb - 30} ${x2 - alto},${yb} L${x2},${yb} C${x2},${yb - 30} ${f(x + alto)},${f(yTop + 30)} ${f(x + alto)},${f(yTop)} Z" fill="${col}" opacity="0.55"/>`;
      r += txt(x2 + 6, yb - 2, `${etiqueta}: ${valor} W`, { size: 9.5, color: C.ink, weight: 700, halo: '' });
      return r;
    };
    s += rama(xs.motor + 8, y0 + h.m, h.e - h.m, 'motor', Math.round(e.perd_reg.motor), C.motor);
    s += rama(xs.red + 8, y0 + h.r, h.m - h.r, 'reductor', Math.round(e.perd_reg.reductor), C.actual === color ? '#d1495b' : '#d1495b');
    s += rama(xs.tamb + 8, y0 + h.u, h.r - h.u, 'tambor y polea', Math.round(e.perd_reg.tambor), C.E);
    // bloques de componentes
    for (const [x, nom] of [[xs.motor, 'motor'], [xs.red, 'reductor'], [xs.tamb, 'tambor + polea']]) {
      s += `<rect x="${x - 3}" y="${y0 - 6}" width="11" height="${f(h.e + 12 - (x > xs.motor ? h.e - h.m : 0) - (x > xs.red ? h.m - h.r : 0))}" rx="3" fill="${C.ink}"/>`;
      s += txt(x + 2, y0 - 12, nom, { size: 9, color: C.ink2, anchor: 'middle', weight: 600, halo: '' });
    }
    // etiquetas de potencia sobre la banda
    const pw = (x, val, sub) => txt(x, y0 + 15, `${sub} ${(val / 1000).toFixed(2).replace('.', ',')} kW`, { size: 10, weight: 800, color: C.ink, halo: '' });
    s += pw(xs.ini + 6, pe, 'P eléctrica');
    s += pw(xs.motor + 16, pm, 'eje motor');
    s += pw(xs.red + 16, pr, 'tambor');
    s += pw(xs.tamb + 16, pu, 'útil');
    s += txt(xs.fin + 24, y0 + h.u / 2 + 4, `η = ${(100 * e.eta_global).toFixed(0)} %`, { size: 11, weight: 800, color, halo: '' });
  });
  return s + '</svg>';
}

// --------------------------------------------------------------------------- //
// Portada: malacate, torre y carga (tema oscuro)
// --------------------------------------------------------------------------- //
export function heroSVG() {
  const W = 640;
  const H = 520;
  const D = [190, 400, 70];
  const S = [478, 92, 30];
  const xc = S[0] + S[2];
  const tg = tangenteExterior(D, S, 1);
  const g = nid('hero');
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="hero-svg">`;
  s += `<defs><radialGradient id="${g}a" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#3b82f6" stop-opacity="0.5"/><stop offset="1" stop-color="#0a1530" stop-opacity="0"/></radialGradient>`;
  s += `<radialGradient id="${g}b" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="#e8f0ff"/><stop offset="0.55" stop-color="#7f9cd6"/><stop offset="1" stop-color="#26396e"/></radialGradient>`;
  s += `<linearGradient id="${g}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.gold}"/><stop offset="1" stop-color="#d98b00"/></linearGradient></defs>`;
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="190" fill="url(#${g}a)"/>`;
  // edificio en obra (siluetas de pisos)
  for (let k = 0; k < 4; k++) {
    const y = 470 - k * 98;
    s += `<rect x="540" y="${y - 6}" width="100" height="6" fill="#2b3f72"/>`;
    s += `<line x1="552" y1="${y}" x2="552" y2="${y + 92}" stroke="#22345f" stroke-width="5"/><line x1="628" y1="${y}" x2="628" y2="${y + 92}" stroke="#22345f" stroke-width="5"/>`;
  }
  // torre
  s += `<g stroke="#5f74a8" stroke-width="2" fill="none" opacity="0.9"><line x1="520" y1="70" x2="520" y2="500"/><line x1="548" y1="70" x2="548" y2="500"/>`;
  for (let y = 70; y < 500; y += 34) s += `<line x1="520" y1="${y}" x2="548" y2="${y + 34}" stroke-width="1.2"/><line x1="520" y1="${y}" x2="548" y2="${y}" stroke-width="1.2"/>`;
  s += `</g><path d="M560,62 L440,62" stroke="#7f93c7" stroke-width="8" stroke-linecap="round"/>`;
  s += `<line x1="0" y1="500" x2="${W}" y2="500" stroke="#3a4e85" stroke-width="2"/>`;
  // cable
  s += `<path d="M${f(tg.p1[0])},${f(tg.p1[1])} L${f(tg.p2[0])},${f(tg.p2[1])} A${S[2]},${S[2]} 0 0 1 ${xc},${S[1]} L${xc},255" fill="none" stroke="#dbe6ff" stroke-width="3"/>`;
  // polea
  s += `<line x1="${S[0]}" y1="62" x2="${S[0]}" y2="${S[1]}" stroke="#7f93c7" stroke-width="6"/>`;
  s += `<circle cx="${S[0]}" cy="${S[1]}" r="${S[2]}" fill="url(#${g}b)" stroke="#cfe0ff" stroke-width="1.6"/><circle cx="${S[0]}" cy="${S[1]}" r="6" fill="#0a1530"/>`;
  // tambor con estela de giro
  for (let i = 1; i <= 6; i++) s += arcArrow(D[0], D[1], D[2] + 10 + i * 9, 1.2 + i * 0.12, 3.2 + i * 0.12, { color: i % 2 ? C.gold : '#8fb4ff', w: 1.6, arrowHead: i === 6, head: 10, dash: i % 2 ? '' : '2 5' });
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="${D[2] + 16}" fill="#1a2f66" stroke="#5f74a8" stroke-width="2"/>`;
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="${D[2]}" fill="url(#${g}b)" stroke="#e8f0ff" stroke-width="2"/>`;
  for (let k = 1; k <= 4; k++) s += `<circle cx="${D[0]}" cy="${D[1]}" r="${D[2] - 5 * k}" fill="none" stroke="#5f74a8" stroke-width="1"/>`;
  s += `<circle cx="${D[0]}" cy="${D[1]}" r="10" fill="#0a1530" stroke="#e8f0ff" stroke-width="2"/>`;
  // balde
  s += `<path d="M${xc - 42},262 L${xc + 42},262 L${xc + 32},330 L${xc - 32},330 Z" fill="url(#${g}c)" stroke="#ffe2a3" stroke-width="2"/>`;
  s += `<path d="M${xc - 36},262 Q${xc},232 ${xc + 36},262" fill="none" stroke="#ffe2a3" stroke-width="2"/>`;
  s += arrow(xc - 64, 320, xc - 64, 262, { color: '#7cf0cf', w: 3, head: 11 });
  s += arrow(xc + 66, 290, xc + 66, 360, { color: '#ff8a8a', w: 3, head: 11 });
  s += mlabel(xc - 76, 296, 'v', { color: '#7cf0cf', size: 20, anchor: 'end', halo: '#0a1530' });
  s += mlabel(xc + 78, 342, 'mg', { color: '#ff9a9a', size: 18, anchor: 'start', halo: '#0a1530' });
  s += mlabel(D[0] - 96, D[1] - 96, 'ω', { color: '#ffd27a', size: 24, halo: '#0a1530' });
  return s + '</svg>';
}
