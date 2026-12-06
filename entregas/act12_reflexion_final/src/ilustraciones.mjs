// Ilustraciones propias (SVG) de la reflexión final: mapa de integración de
// modelos, trayectoria del curso e íconos. Son esquemas conceptuales: no
// representan datos medidos.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).

export const C = {
  tau: '#f47230',
  P: '#00a06b',
  E: '#7b5cd6',
  mejora: '#1d7fb8',
  theta: '#6a4ce2',
  omega: '#257de0',
  v: '#00b894',
  ac: '#ec4647',
  gold: '#f5b841',
  ink: '#14213d',
  ink2: '#5b6478',
  ink3: '#7a8499',
  line: '#d8deea',
  navy: '#0a1530',
  warn: '#b26a00',
  ok: '#0f8a4b',
};

const f = (n) => (Math.round(n * 100) / 100).toString();

export const icon = {
  rotor: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C11 6 12.5 3 15 3c1.6 0 2 2.2 0 4.1L13.4 8.6M14 13.2c3.6 1.4 5.4 4.2 4 6.3-.9 1.4-3 .6-3.6-2.1l-.4-2.2M10 13c-2.7 2.6-6 2.9-7.1.7-.8-1.4.9-2.9 3.5-2l2.1.7"/></svg>`,
  bombilla: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>`,
  evidencia: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M8 10.5l2 2 3.5-4"/></svg>`,
  montana: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 20L9 8l4 7 2.5-4 6 9z"/><path d="M9 8V3.5l3 1.2-3 1.3"/></svg>`,
  engranaje: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>`,
  cohete: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4c3-1.5 6-1 6-1s.5 3-1 6l-6 6-5-5z"/><path d="M8 10l-4 1 3-4h4M14 16l-1 4 4-3v-4M6 18c-1 0-2 1-2 2 1 0 2-1 2-2z"/><circle cx="15.5" cy="8.5" r="1.3"/></svg>`,
  objetivo: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="${c}"/></svg>`,
  datos: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M3.5 14h17M9.5 4v16M15 4v16"/></svg>`,
  grafica: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16"/><path d="M7 16c3-1 4-8 7-9.5 2-.9 3.5-.6 5-.5"/><circle cx="10" cy="12" r=".8" fill="${c}"/><circle cx="14" cy="7.5" r=".8" fill="${c}"/></svg>`,
  criterio: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z"/></svg>`,
  texto: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>`,
  check: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>`,
  reloj: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  ia: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>`,
  enviar: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>`,
  lectura: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
  contar: (c = 'currentColor') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/></svg>`,
};

const txt = (x, y, s, { size = 11, color = C.ink, anchor = 'middle', weight = 600, family = 'Inter, sans-serif', halo = '' } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${halo ? ` paint-order="stroke" stroke="${halo}" stroke-width="3.5" stroke-linejoin="round"` : ''}>${s}</text>`;

// --------------------------------------------------------------------------- //
// Figura 1 de la reflexión: integración de los modelos del curso
// --------------------------------------------------------------------------- //
const NODOS = [
  { t: 'Medición', s: 'SI · conversiones · cifras', col: C.theta, tags: ['A10', 'A11'] },
  { t: 'Cinemática', s: 'x, v, a  ↔  θ, ω, α', col: C.omega, tags: ['A10'] },
  { t: 'Dinámica', s: 'ΣF = ma  ↔  Στ = Iα', col: C.tau, tags: ['A11'] },
  { t: 'Energía y potencia', s: 'W = τΔθ · P = τω · η', col: C.P, tags: ['A11'] },
  { t: 'Cantidad de movimiento', s: 'p = mv · impulso · choques', col: C.E, tags: ['TG-08'] },
  { t: 'Rotación', s: 'torque · inercia · ω(t)', col: C.mejora, tags: ['A10', 'A11'] },
];

export function mapaSVG() {
  const W = 680;
  const H = 336;
  const cx = W / 2;
  const cy = 168;
  const nw = 186;
  const nh = 56;
  const pos = [-150, -90, -30, 30, 90, 150].map((a) => {
    const r = (a * Math.PI) / 180;
    return [cx + 250 * Math.cos(r), cy + 124 * Math.sin(r)];
  });
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mapa conceptual: seis bloques del curso conectados con la idea de modelo físico">`;
  s += `<defs><radialGradient id="mg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#22407f"/><stop offset="1" stop-color="#0a1530"/></radialGradient></defs>`;
  // anillo de fondo
  s += `<ellipse cx="${cx}" cy="${cy}" rx="250" ry="124" fill="none" stroke="#dfe6f3" stroke-width="1.4" stroke-dasharray="3 5"/>`;
  // conexiones al centro
  NODOS.forEach((n, i) => {
    const [x, y] = pos[i];
    s += `<line x1="${f(x)}" y1="${f(y)}" x2="${cx}" y2="${cy}" stroke="${n.col}" stroke-width="2" stroke-opacity=".55" stroke-dasharray="5 4"/>`;
  });
  // nodo central
  s += `<rect x="${cx - 104}" y="${cy - 42}" width="208" height="84" rx="16" fill="url(#mg)"/>`;
  s += `<rect x="${cx - 104}" y="${cy - 42}" width="208" height="84" rx="16" fill="none" stroke="${C.gold}" stroke-width="1.5" stroke-opacity=".7"/>`;
  s += txt(cx, cy - 15, 'Modelo físico', { size: 16, color: '#fff', family: 'Fraunces, Georgia, serif', weight: 600 });
  s += txt(cx, cy + 5, 'supuestos · unidades', { size: 9.6, color: '#cfe0ff', weight: 500 });
  s += txt(cx, cy + 19, 'rango de validez · verificación', { size: 9.6, color: '#cfe0ff', weight: 500 });
  s += txt(cx, cy + 33, 'idea central del curso', { size: 8, color: C.gold, weight: 700 });
  // nodos
  NODOS.forEach((n, i) => {
    const [x, y] = pos[i];
    const x0 = x - nw / 2;
    const y0 = y - nh / 2;
    s += `<rect x="${f(x0)}" y="${f(y0)}" width="${nw}" height="${nh}" rx="12" fill="#fff" stroke="#dbe2ef"/>`;
    s += `<rect x="${f(x0)}" y="${f(y0)}" width="5" height="${nh}" rx="2.5" fill="${n.col}"/>`;
    s += txt(x0 + 15, y0 + 21, n.t, { size: 11.5, anchor: 'start', weight: 800, color: C.navy });
    s += txt(x0 + 15, y0 + 40, n.s, { size: 9.6, anchor: 'start', weight: 500, color: C.ink2 });
    // etiquetas de evidencia
    let tx = x0 + nw - 8;
    [...n.tags].reverse().forEach((t) => {
      const w = t.length * 5.6 + 10;
      tx -= w;
      s += `<rect x="${f(tx)}" y="${f(y0 - 8)}" width="${f(w)}" height="15" rx="7.5" fill="${t.startsWith('TG') ? '#f1ecff' : '#fff6e0'}" stroke="${t.startsWith('TG') ? '#d8ccfa' : '#f3d58d'}"/>`;
      s += txt(tx + w / 2, y0 + 3, t, { size: 8, weight: 800, color: t.startsWith('TG') ? C.E : C.warn });
      tx -= 4;
    });
  });
  s += '</svg>';
  return s;
}

// --------------------------------------------------------------------------- //
// Trayectoria del curso (Fase 1): qué traía, dónde estuvo el reto y la evidencia
// --------------------------------------------------------------------------- //
export function trayectoriaSVG() {
  const W = 680;
  const H = 176;
  const est = [
    { t: 'Medición', s: 'SI y conversiones', tipo: 'base', col: C.theta },
    { t: 'Cinemática', s: 'rectilíneo y parabólico', tipo: 'base', col: C.omega },
    { t: 'Dinámica', s: 'fuerzas y movimiento', tipo: 'base', col: C.tau },
    { t: 'Energía', s: 'trabajo, potencia, η', tipo: 'nuevo', col: C.P },
    { t: 'Cantidad de mov.', s: 'colisiones · TG-08', tipo: 'reto', col: C.E },
    { t: 'Rotación', s: 'torque, ω, α · TG-06/07', tipo: 'reto', col: C.mejora },
  ];
  const x0 = 62;
  const x1 = W - 62;
  const yl = 104;
  const dx = (x1 - x0) / (est.length - 1);
  const badge = {
    base: ['Base previa', '#e3f6ec', C.ok],
    nuevo: ['Nuevo', '#eaf2fe', C.omega],
    reto: ['Mayor reto', '#fff1e0', '#c4541a'],
  };
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trayectoria del curso desde la medición hasta la rotación, con la base previa, los retos y las evidencias">`;
  s += `<defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="${C.theta}"/><stop offset=".45" stop-color="${C.P}"/><stop offset=".75" stop-color="${C.E}"/><stop offset="1" stop-color="${C.mejora}"/></linearGradient></defs>`;
  s += `<line x1="${x0 - 30}" y1="${yl}" x2="${x1 + 30}" y2="${yl}" stroke="url(#tg)" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${x1 + 30},${yl - 7} l12,7 -12,7z" fill="${C.mejora}"/>`;
  est.forEach((e, i) => {
    const x = x0 + i * dx;
    const [lab, bg, fg] = badge[e.tipo];
    s += `<circle cx="${f(x)}" cy="${yl}" r="13" fill="#fff" stroke="${e.col}" stroke-width="3"/>`;
    s += `<circle cx="${f(x)}" cy="${yl}" r="5" fill="${e.col}"/>`;
    s += txt(x, yl + 32, e.t, { size: 11, weight: 800, color: C.navy });
    s += txt(x, yl + 47, e.s, { size: 9, weight: 500, color: C.ink2 });
    const bw = lab.length * 5.7 + 16;
    s += `<rect x="${f(x - bw / 2)}" y="${yl - 44}" width="${f(bw)}" height="18" rx="9" fill="${bg}"/>`;
    s += txt(x, yl - 31.5, lab, { size: 8.6, weight: 800, color: fg });
  });
  // evidencias principales
  // corchete con la etiqueta encima, alineada a su borde izquierdo
  const ev = (xa, xb, y, t, col) =>
    `<path d="M${f(xa)},${y + 9} v-7 h${f(xb - xa)} v7" fill="none" stroke="${col}" stroke-width="1.6"/>` +
    txt(xa + 2, y - 5, t, { size: 9, weight: 700, color: col, anchor: 'start' });
  s += ev(x0 + 2 * dx - 16, x0 + 5 * dx + 16, 42, 'A11 · malacate: dinámica + energía + rotación', C.warn);
  s += ev(x0 + 5 * dx - 30, x0 + 5 * dx + 30, 16, 'A10 · ventilador', C.theta);
  // punto de partida y cierre
  s += txt(x0 - 30, yl + 68, '◀ punto de partida: colegio', { size: 9, anchor: 'start', weight: 600, color: C.ink3 });
  s += txt(x1 + 42, yl + 68, 'cierre: Momento 8 ▶', { size: 9, anchor: 'end', weight: 600, color: C.ink3 });
  s += '</svg>';
  return s;
}

// --------------------------------------------------------------------------- //
// Ilustración de portada: seis órbitas alrededor del modelo (decorativa)
// --------------------------------------------------------------------------- //
export function heroSVG() {
  const R = 74;
  const cx = 100;
  const cy = 100;
  const cols = [C.theta, C.omega, C.tau, C.P, C.E, C.mejora];
  const ic = ['datos', 'grafica', 'criterio', 'bombilla', 'engranaje', 'rotor'];
  let s = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1.4" stroke-dasharray="3 5"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R - 26}" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="1"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="27" fill="rgba(245,184,65,.16)" stroke="${C.gold}" stroke-width="1.6"/>`;
  s += `<g transform="translate(${cx - 13},${cy - 13}) scale(1.08)">${icon.objetivo(C.gold).replace('<svg ', '<svg width="24" height="24" ')}</g>`;
  cols.forEach((col, i) => {
    const a = (-90 + i * 60) * (Math.PI / 180);
    const x = cx + R * Math.cos(a);
    const y = cy + R * Math.sin(a);
    s += `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" stroke="${col}" stroke-opacity=".45" stroke-width="1.3"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="16" fill="#0f1f45" stroke="${col}" stroke-width="2"/>`;
    s += `<g transform="translate(${f(x - 9)},${f(y - 9)})">${icon[ic[i]]('#fff').replace('<svg ', '<svg width="18" height="18" ')}</g>`;
  });
  s += '</svg>';
  return s;
}
