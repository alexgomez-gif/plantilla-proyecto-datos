// Ilustraciones vectoriales (SVG) generadas a partir del modelo físico.
// Convención: θ se mide desde la vertical (arriba) y es positivo en sentido
// antihorario, visto desde el frente del ventilador (+z sale de la página).
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).

export const C = {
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

// Perfil de un aspa (apuntando hacia arriba, en unidades de R)
export function bladePath(R) {
  const p = (x, y) => `${f(x * R)},${f(y * R)}`;
  return (
    `M${p(-0.075, -0.17)} C${p(-0.3, -0.34)} ${p(-0.45, -0.78)} ${p(-0.2, -0.975)} ` +
    `C${p(-0.06, -1.05)} ${p(0.13, -1.01)} ${p(0.215, -0.92)} ` +
    `C${p(0.31, -0.7)} ${p(0.19, -0.36)} ${p(0.075, -0.17)} Z`
  );
}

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
      const sc = full[++i];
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

/**
 * Rotor de n aspas.
 * theta: ángulo del aspa marcada; blur: arco barrido durante la "exposición" (rad).
 */
export function rotor({ cx, cy, R, theta = 0, blur = 0, n = 3, tema = 'claro', marcada = true, ghosts = null, guard = true, hubLabel = '' }) {
  const g1 = nid('bl');
  const g2 = nid('hub');
  const g3 = nid('mk');
  const dark = tema === 'oscuro';
  const bladeA = dark ? 'rgba(176,214,255,0.50)' : '#e7eefb';
  const bladeB = dark ? 'rgba(90,150,240,0.22)' : '#a9c1e8';
  const stroke = dark ? 'rgba(190,225,255,0.85)' : '#4f6fa6';
  const defs =
    `<defs>` +
    `<linearGradient id="${g1}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${bladeB}"/><stop offset="1" stop-color="${bladeA}"/></linearGradient>` +
    `<linearGradient id="${g3}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${dark ? 'rgba(245,184,65,0.55)' : '#fbd57a'}"/><stop offset="1" stop-color="${dark ? 'rgba(255,214,120,0.95)' : '#f2a600'}"/></linearGradient>` +
    `<radialGradient id="${g2}" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="${dark ? '#dfe9ff' : '#ffffff'}"/><stop offset="0.55" stop-color="${dark ? '#7f9cd6' : '#c7d4ea'}"/><stop offset="1" stop-color="${dark ? '#2a3f78' : '#7b8fb5'}"/></radialGradient>` +
    `</defs>`;
  const path = bladePath(R);
  const nG = ghosts ?? Math.min(60, Math.max(0, Math.round(blur / 0.07)));
  let body = '';
  // Estela de movimiento: copias atrasadas con opacidad decreciente
  for (let i = nG; i >= 1; i--) {
    const th = theta - (blur * i) / nG;
    const op = 0.42 * Math.pow(1 - i / (nG + 1), 1.6) * Math.min(1, 9 / nG + 0.1);
    for (let k = 0; k < n; k++) {
      const a = th + (2 * Math.PI * k) / n;
      const fill = marcada && k === 0 ? `url(#${g3})` : `url(#${g1})`;
      body += `<path d="${path}" transform="translate(${f(cx)},${f(cy)}) rotate(${f(-deg(a))})" fill="${fill}" opacity="${f(op)}"/>`;
    }
  }
  // Aspas nítidas (posición actual)
  for (let k = n - 1; k >= 0; k--) {
    const a = theta + (2 * Math.PI * k) / n;
    const mk = marcada && k === 0;
    body += `<path d="${path}" transform="translate(${f(cx)},${f(cy)}) rotate(${f(-deg(a))})" fill="url(#${mk ? g3 : g1})" stroke="${mk ? (dark ? '#ffd27a' : '#b97800') : stroke}" stroke-width="${dark ? 1.4 : 1.2}" stroke-linejoin="round"/>`;
  }
  const hub =
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.17)}" fill="url(#${g2})" stroke="${dark ? 'rgba(200,225,255,0.9)' : '#5b6f99'}" stroke-width="1.2"/>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.075)}" fill="none" stroke="${dark ? 'rgba(255,255,255,0.7)' : '#5b6f99'}" stroke-width="1"/>` +
    (hubLabel ? `<text x="${f(cx)}" y="${f(cy + 4)}" text-anchor="middle" font-family="Inter" font-size="${f(R * 0.09)}" font-weight="700" fill="${dark ? '#fff' : C.ink}">${hubLabel}</text>` : '');
  const guardSvg = guard ? rejilla(cx, cy, R * 1.07, dark ? { color: '#8fb4ff', op: 0.32 } : {}) : '';
  return defs + body + hub + guardSvg;
}

// --------------------------------------------------------------------------- //
// Portada: rotor luminoso con vectores
// --------------------------------------------------------------------------- //
export function heroSVG() {
  const W = 620;
  const H = 620;
  const cx = 310;
  const cy = 310;
  const R = 215;
  const th = 0.62;
  const [px, py] = polar(cx, cy, R * 0.99, th);
  const t = [-Math.cos(th), Math.sin(th)];
  const n = [Math.sin(th), Math.cos(th)];
  const glow = nid('glow');
  const ring = nid('ring');
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="hero-svg">`;
  s += `<defs><radialGradient id="${glow}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#3b82f6" stop-opacity="0.55"/><stop offset="0.55" stop-color="#1d4ed8" stop-opacity="0.18"/><stop offset="1" stop-color="#0a1530" stop-opacity="0"/></radialGradient>`;
  s += `<linearGradient id="${ring}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.gold}" stop-opacity="0.9"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0.05"/></linearGradient></defs>`;
  s += `<circle cx="${cx}" cy="${cy}" r="300" fill="url(#${glow})"/>`;
  // órbitas decorativas
  s += `<ellipse cx="${cx}" cy="${cy}" rx="292" ry="292" fill="none" stroke="url(#${ring})" stroke-width="1.2"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="268" ry="268" fill="none" stroke="rgba(143,180,255,0.25)" stroke-width="0.8" stroke-dasharray="2 6"/>`;
  s += rotor({ cx, cy, R, theta: th, blur: 1.7, tema: 'oscuro', ghosts: 26 });
  // referencia y θ
  s += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R - 40}" stroke="rgba(255,255,255,0.55)" stroke-width="1.3" stroke-dasharray="5 5"/>`;
  s += arcArrow(cx, cy, 92, 0.02, th - 0.03, { color: '#b9a8ff', w: 2.6, head: 11 });
  s += mlabel(...polar(cx, cy, 116, th / 2), 'θ', { color: '#e2d9ff', size: 26, halo: '#2a2160' });
  // radio r
  s += `<line x1="${cx}" y1="${cy}" x2="${f(px)}" y2="${f(py)}" stroke="rgba(255,255,255,0.8)" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  s += mlabel(...polar(cx, cy, R * 0.62, th + 0.17), 'r', { color: '#fff', size: 24, halo: '#7a5410' });
  // ω alrededor del eje
  s += arcArrow(cx, cy, R + 52, 2.35, 3.55, { color: '#6fb0ff', w: 3.2, head: 15 });
  s += mlabel(...polar(cx, cy, R + 82, 2.95), 'ω', { color: '#9cc9ff', size: 30 });
  // vectores en la punta
  s += arrow(px, py, px + t[0] * 150, py + t[1] * 150, { color: '#2ee6b6', w: 3.4, head: 15 });
  s += mlabel(px + t[0] * 150 - 6, py + t[1] * 150 + 30, 'v', { color: '#2ee6b6', size: 28 });
  s += arrow(px + n[0] * 16, py + n[1] * 16, px + n[0] * 16 + t[0] * 62, py + n[1] * 16 + t[1] * 62, { color: '#ffc542', w: 3, head: 12 });
  s += mlabel(px + n[0] * 16 + t[0] * 62 + 20, py + n[1] * 16 + t[1] * 62 + 24, 'a', { sub: 't', color: '#ffd36b', size: 24, halo: '#0a1530' });
  s += arrow(px, py, px + n[0] * 120, py + n[1] * 120, { color: '#ff6b6c', w: 3.2, head: 14 });
  s += mlabel(px + n[0] * 120 + 26, py + n[1] * 120 - 2, 'a', { sub: 'c', color: '#ff9b9c', size: 24, halo: '#0a1530' });
  s += `<circle cx="${f(px)}" cy="${f(py)}" r="7" fill="#ffd27a" stroke="#fff" stroke-width="2"/>`;
  // eje z (sale de la página)
  s += `<circle cx="${cx}" cy="${cy}" r="11" fill="#0a1530" stroke="#fff" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="#fff"/>`;
  s += `<text x="${cx + 18}" y="${cy + 30}" font-family="Inter" font-size="15" font-weight="700" fill="#fff">z</text>`;
  return s + '</svg>';
}

// --------------------------------------------------------------------------- //
// Figura: esquema del sistema (vista frontal + vista lateral)
// --------------------------------------------------------------------------- //
export function sistemaSVG() {
  const W = 720;
  const H = 360;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  // ---- Vista frontal
  const cx = 180;
  const cy = 162;
  const R = 112;
  s += rotor({ cx, cy, R, theta: 0.0, blur: 0, guard: true });
  s += `<line x1="${cx}" y1="${cy - 20}" x2="${cx}" y2="${cy - R - 30}" stroke="${C.ink2}" stroke-width="1.2" stroke-dasharray="4 4"/>`;
  s += `<text x="${cx - 8}" y="${cy - R - 22}" text-anchor="end" font-family="Inter" font-size="10.5" fill="${C.ink2}">referencia (θ = 0)</text>`;
  const yD = cy + R + 30;
  s += `<line x1="${cx - R * 1.07}" y1="${yD}" x2="${cx + R * 1.07}" y2="${yD}" stroke="${C.ink}" stroke-width="1"/>`;
  for (const xx of [cx - R * 1.07, cx + R * 1.07]) s += `<line x1="${f(xx)}" y1="${yD - 6}" x2="${f(xx)}" y2="${yD + 6}" stroke="${C.ink}"/>`;
  s += `<text x="${cx}" y="${yD + 17}" text-anchor="middle" font-family="Inter" font-size="11.5" font-weight="600" fill="${C.ink}">D = 40,0 cm</text>`;
  s += `<line x1="${cx}" y1="${cy}" x2="${cx + R * 0.97}" y2="${cy}" stroke="${C.ink}" stroke-width="1.7"/>`;
  s += `<circle cx="${cx + R * 0.97}" cy="${cy}" r="3" fill="${C.ink}"/>`;
  s += mlabel(cx + R * 0.58, cy - 9, 'r', { size: 19, halo: '#fff' });
  s += `<text x="${cx + R * 0.58}" y="${cy + 19}" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="700" fill="${C.ink}" paint-order="stroke" stroke="#fff" stroke-width="4">0,200 m</text>`;
  s += `<circle cx="${cx}" cy="${cy - R * 0.99}" r="5" fill="${C.at}" stroke="#fff" stroke-width="1.5"/>`;
  s += `<text x="${cx + 10}" y="${cy - R - 6}" font-family="Inter" font-size="10.5" font-weight="700" fill="#9a6400">punta del aspa marcada</text>`;
  s += arcArrow(cx, cy, R + 16, 0.55, 1.4, { color: C.omega, w: 2.6, head: 11 });
  s += mlabel(...polar(cx, cy, R + 34, 0.98), 'ω', { color: C.omega, size: 20 });
  s += `<circle cx="${cx}" cy="${cy}" r="8" fill="#fff" stroke="${C.ink}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="2.6" fill="${C.ink}"/>`;
  s += `<text x="${cx + 13}" y="${cy + 22}" font-family="Inter" font-size="11" font-weight="700" fill="${C.ink}">z</text>`;
  s += `<text x="${cx}" y="${H - 6}" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="700" fill="${C.ink2}" letter-spacing="1.6">VISTA FRONTAL · +z SALE DE LA PÁGINA</text>`;

  // ---- Vista lateral
  const ox = 455;
  const ay = 128; // altura del eje
  s += `<g stroke="${C.ink}" stroke-width="1.3" stroke-linejoin="round">`;
  s += `<ellipse cx="${ox}" cy="322" rx="64" ry="11" fill="#e9eef8"/>`;
  s += `<rect x="${ox - 5}" y="${ay + 20}" width="10" height="${322 - ay - 22}" fill="#dfe6f3"/>`;
  s += `<rect x="${ox - 46}" y="${ay - 22}" width="74" height="44" rx="18" fill="#e3e9f6"/>`;
  s += `<path d="M${ox + 34},${ay - 112} Q${ox + 60},${ay} ${ox + 34},${ay + 112} Q${ox + 80},${ay} ${ox + 34},${ay - 112} Z" fill="#f4f7fc"/>`;
  s += `</g>`;
  s += `<path d="M${ox + 46},${ay - 46} q11,46 0,92" fill="none" stroke="#7d93bf" stroke-width="7" stroke-linecap="round"/>`;
  s += `<line x1="${ox - 78}" y1="${ay}" x2="${ox + 40}" y2="${ay}" stroke="${C.ink2}" stroke-width="1.1" stroke-dasharray="5 4"/>`;
  s += arrow(ox + 58, ay, ox + 230, ay, { color: C.ink, w: 2.2, head: 12 });
  s += `<text x="${ox + 236}" y="${ay + 5}" font-family="Inter" font-size="14" font-weight="700" fill="${C.ink}">+z</text>`;
  s += `<text x="${ox + 112}" y="${ay + 22}" text-anchor="middle" font-family="Inter" font-size="10" fill="${C.ink2}">eje del motor (fijo)</text>`;
  const ex = ox + 182;
  s += `<path d="M${ex - 2},${ay - 26} A9,26 0 1,0 ${ex + 8},${ay - 22}" fill="none" stroke="${C.omega}" stroke-width="2.4"/>`;
  s += arrow(ex - 6, ay - 26, ex + 9, ay - 21.5, { color: C.omega, w: 0.1, head: 10 });
  s += mlabel(ex + 22, ay - 30, 'ω', { color: C.omega, size: 19 });
  s += `<text x="${ox + 150}" y="${ay + 66}" text-anchor="middle" font-family="Inter" font-size="10" fill="${C.ink2}">Regla de la mano derecha:</text>`;
  s += `<text x="${ox + 150}" y="${ay + 80}" text-anchor="middle" font-family="Inter" font-size="10" fill="${C.ink2}">el giro observado da ω en +z,</text>`;
  s += `<text x="${ox + 150}" y="${ay + 94}" text-anchor="middle" font-family="Inter" font-size="10" fill="${C.ink2}">así θ, ω y α son positivos.</text>`;
  s += `<text x="${ox + 40}" y="${H - 6}" text-anchor="middle" font-family="Inter" font-size="10.5" font-weight="700" fill="${C.ink2}" letter-spacing="1.6">VISTA LATERAL</text>`;
  return s + '</svg>';
}

// --------------------------------------------------------------------------- //
// Figura: variables angulares y lineales en la punta del aspa
// --------------------------------------------------------------------------- //
export function vectoresSVG() {
  const W = 360;
  const H = 330;
  const cx = 168;
  const cy = 182;
  const R = 112;
  const th = 0.95;
  const [px, py] = polar(cx, cy, R, th);
  const t = [-Math.cos(th), Math.sin(th)];
  const n = [Math.sin(th), Math.cos(th)];
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f6f8fc" stroke="${C.line}" stroke-width="1.4"/>`;
  s += `<g opacity="0.35">${rotor({ cx, cy, R: R * 0.98, theta: th, guard: false })}</g>`;
  s += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R - 22}" stroke="${C.ink2}" stroke-dasharray="4 4" stroke-width="1.2"/>`;
  // arco s
  s += arcArrow(cx, cy, R, 0, th, { color: C.s, w: 4.2, arrowHead: false });
  s += mlabel(...polar(cx, cy, R + 22, th * 0.38), 's = rθ', { color: C.s, size: 17, halo: '#fff' });
  // θ
  s += arcArrow(cx, cy, 40, 0.03, th - 0.05, { color: C.theta, w: 2.2, head: 9 });
  s += mlabel(...polar(cx, cy, 56, th * 0.5), 'θ', { color: C.theta, size: 18 });
  // r
  s += `<line x1="${cx}" y1="${cy}" x2="${f(px)}" y2="${f(py)}" stroke="${C.ink}" stroke-width="1.6"/>`;
  s += mlabel(...polar(cx, cy, R * 0.6, th + 0.2), 'r', { size: 18, halo: '#fff' });
  // vectores
  s += arrow(px, py, px + t[0] * 96, py + t[1] * 96, { color: C.v, w: 3, head: 12 });
  s += mlabel(px + t[0] * 96 + 22, py + t[1] * 96 + 26, 'v = rω', { color: '#00876b', size: 17, halo: '#fff' });
  s += arrow(px + n[0] * 14, py + n[1] * 14, px + n[0] * 14 + t[0] * 46, py + n[1] * 14 + t[1] * 46, { color: C.at, w: 3, head: 10 });
  s += mlabel(px + n[0] * 14 + t[0] * 46 + 10, py + n[1] * 14 + t[1] * 46 + 22, 'a', { sub: 't', color: '#a86f00', size: 17 });
  s += arrow(px, py, px + n[0] * 74, py + n[1] * 74, { color: C.ac, w: 3, head: 11 });
  s += mlabel(px + n[0] * 74 + 20, py + n[1] * 74 + 4, 'a', { sub: 'c', color: '#c42c2d', size: 17 });
  s += `<circle cx="${f(px)}" cy="${f(py)}" r="5.5" fill="${C.at}" stroke="#fff" stroke-width="1.6"/>`;
  s += mlabel(px + 4, py + 26, 'P', { size: 15, halo: '#fff' });
  // ω
  s += arcArrow(cx, cy, R + 34, 2.6, 3.5, { color: C.omega, w: 2.6, head: 11 });
  s += mlabel(...polar(cx, cy, R + 54, 3.05), 'ω, α', { color: C.omega, size: 17, halo: '#fff' });
  s += `<circle cx="${cx}" cy="${cy}" r="7" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="2.3" fill="${C.ink}"/>`;
  return s + '</svg>';
}

// --------------------------------------------------------------------------- //
// Figura: estroboscopía de la punta durante los primeros 0,45 s
// --------------------------------------------------------------------------- //
export function estroboSVG(thetaDe) {
  const W = 330;
  const H = 330;
  const cx = 165;
  const cy = 172;
  const R = 118;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.line}" stroke-width="10"/>`;
  s += `<line x1="${cx}" y1="${cy - R + 18}" x2="${cx}" y2="${cy - R - 14}" stroke="${C.ink2}" stroke-dasharray="3 3" stroke-width="1.1"/>`;
  const ts = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
  const th = ts.map(thetaDe);
  const d1 = th[1] - th[0];
  for (let i = 1; i < ts.length; i++) {
    const col = i % 2 ? C.theta : '#a493f0';
    s += arcArrow(cx, cy, R, th[i - 1] + 0.02, th[i] - 0.02, { color: col, w: 10, arrowHead: false });
    if (i >= 2) {
      const mid = (th[i - 1] + th[i]) / 2;
      const [lx, ly] = polar(cx, cy, R - 28, mid);
      s += `<text x="${f(lx)}" y="${f(ly + 4)}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="${C.theta}">${((th[i] - th[i - 1]) / d1).toFixed(1).replace('.', ',')}</text>`;
    }
  }
  th.forEach((a, i) => {
    const [x, y] = polar(cx, cy, R, a);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${i === 0 ? 6.5 : 5.5}" fill="${i === 0 ? '#fff' : C.at}" stroke="${C.ink}" stroke-width="1.4"/>`;
    if (i >= 3 || i === 0) {
      const [lx, ly] = polar(cx, cy, R + 22, a);
      s += `<text x="${f(lx)}" y="${f(ly + 4)}" text-anchor="middle" font-family="Inter" font-size="10" font-weight="600" fill="${C.ink2}">${ts[i].toFixed(2).replace('.', ',')} s</text>`;
    }
  });
  s += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-family="Inter" font-size="11" fill="${C.ink2}">Δt = 0,05 s</text>`;
  s += `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="${C.theta}">Δθ ∝ 1 : 3 : 5 : 7 …</text>`;
  return s + '</svg>';
}

// --------------------------------------------------------------------------- //
// Fotograma (para la tira de "animación" impresa)
// --------------------------------------------------------------------------- //
export function fotogramaSVG({ theta, omega, exposicion = 1 / 30 }) {
  const W = 200;
  const H = 200;
  const cx = 100;
  const cy = 100;
  const R = 80;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  const bg = nid('fbg');
  s += `<defs><radialGradient id="${bg}" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#1f3b7a"/><stop offset="1" stop-color="#0a1530"/></radialGradient></defs>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${bg})"/>`;
  s += rotor({ cx, cy, R, theta, blur: omega * exposicion, tema: 'oscuro' });
  s += `<line x1="${cx}" y1="${cy - 14}" x2="${cx}" y2="${cy - R - 12}" stroke="rgba(255,255,255,0.45)" stroke-width="1" stroke-dasharray="3 3"/>`;
  const [px, py] = polar(cx, cy, R * 0.97, theta);
  const t = [-Math.cos(theta), Math.sin(theta)];
  const L = 6 + 0.42 * omega;
  if (omega > 0) s += arrow(px, py, px + t[0] * L, py + t[1] * L, { color: '#2ee6b6', w: 2.6, head: 9 });
  s += `<circle cx="${f(px)}" cy="${f(py)}" r="4" fill="#ffd27a" stroke="#fff" stroke-width="1.2"/>`;
  return s + '</svg>';
}

// Pequeños íconos de línea (estilo uniforme)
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
