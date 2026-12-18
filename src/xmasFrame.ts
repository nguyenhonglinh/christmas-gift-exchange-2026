const OUTLINE = '#4a2a30';

const SWAGS = 7;
const SAG = 30;
const WIRE_Y = 4;
const BULB_U = [0.12, 0.31, 0.5, 0.69, 0.88];
const BULB_COLORS = ['red', 'gold', 'green', 'pink', 'gold', 'red', 'white'];

function renderLights(): string {
  const w = 1000 / SWAGS;
  let d = `M0 ${WIRE_Y}`;
  for (let i = 0; i < SWAGS; i++) {
    d += ` Q${(i + 0.5) * w} ${WIRE_Y + 2 * SAG} ${(i + 1) * w} ${WIRE_Y}`;
  }

  const bulbs: string[] = [];
  let n = 0;
  for (let s = 0; s < SWAGS; s++) {
    for (const u of BULB_U) {
      const x = ((s + u) / SWAGS) * 100;
      const y = WIRE_Y + 4 * SAG * u * (1 - u);

      const rot = (Math.atan((4 * SAG * (1 - 2 * u)) / 205) * 180) / Math.PI;
      const color = BULB_COLORS[n % BULB_COLORS.length];
      const delay = ((n * 0.37) % 2.4).toFixed(2);
      const dur = (1.6 + ((n * 0.53) % 1.2)).toFixed(2);
      bulbs.push(
        `<span class="xf-bulb xf-bulb--${color}" style="left:${x.toFixed(2)}%;top:${y.toFixed(1)}px;--r:${rot.toFixed(1)}deg;--d:${delay}s;--t:${dur}s"></span>`,
      );
      n++;
    }
  }

  return `
    <div class="xf-lights">
      <svg class="xf-lights__wire" viewBox="0 0 1000 70" preserveAspectRatio="none">
        <path d="${d}" fill="none" stroke="#3b4a3f" stroke-width="2" vector-effect="non-scaling-stroke" />
      </svg>
      ${bulbs.join('')}
    </div>
  `;
}

function needles(x0: number, y0: number, x1: number, y1: number, len: number, step: number): string {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const total = Math.hypot(dx, dy);
  const ux = dx / total;
  const uy = dy / total;
  const ang = (52 * Math.PI) / 180;
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  let p = '';
  for (let s = step; s <= total; s += step) {
    const t = s / total;
    const x = x0 + ux * s;
    const y = y0 + uy * s;
    const l = len * (1 - 0.5 * t);

    const ax = (ux * cos - uy * sin) * l;
    const ay = (uy * cos + ux * sin) * l;
    const bx = (ux * cos + uy * sin) * l;
    const by = (uy * cos - ux * sin) * l;
    p += `M${x.toFixed(1)} ${y.toFixed(1)}l${ax.toFixed(1)} ${ay.toFixed(1)}`;
    p += `M${x.toFixed(1)} ${y.toFixed(1)}l${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  return p;
}

type Twig = [number, number, number, number, number];

function ornament(
  id: string,
  x: number,
  top: number,
  drop: number,
  r: number,
  kind: 'red' | 'gold' | 'pearl',
  delay: string,
): string {
  const cy = top + drop + r;
  const stripe =
    kind === 'pearl'
      ? `<path d="M${x - r * 0.96} ${cy - r * 0.18} Q${x} ${cy + r * 0.22} ${x + r * 0.96} ${cy - r * 0.18}" stroke="#e0283c" stroke-width="${(r * 0.28).toFixed(1)}" fill="none" />`
      : '';
  return `
    <g class="xf-orn" style="--d:${delay}">
      <line x1="${x}" y1="${top}" x2="${x}" y2="${top + drop}" stroke="${OUTLINE}" stroke-width="1.4" />
      <rect x="${x - r * 0.32}" y="${top + drop - 3}" width="${r * 0.64}" height="${r * 0.42}" rx="1.5" fill="#f0b429" stroke="${OUTLINE}" stroke-width="1.6" />
      <circle cx="${x}" cy="${cy}" r="${r}" fill="url(#${id}-${kind})" stroke="${OUTLINE}" stroke-width="2.2" />
      ${stripe}
      <ellipse cx="${x - r * 0.36}" cy="${cy - r * 0.38}" rx="${r * 0.22}" ry="${r * 0.32}" fill="#fff" opacity="0.7" transform="rotate(35 ${x - r * 0.36} ${cy - r * 0.38})" />
    </g>
  `;
}

function renderPineCorner(id: string, side: 'left' | 'right'): string {
  const twigs: Twig[] = [

    [-12, 14, 272, 34, 19],
    [-12, 26, 190, 122, 18],
    [6, -10, 58, 218, 18],
    [-12, 40, 122, 170, 15],
    [96, 22, 156, 74, 13],
    [160, 28, 222, 64, 12],
    [210, 31, 262, 66, 10],
    [70, 52, 108, 126, 12],
    [130, 82, 176, 150, 10],
    [24, 70, 16, 156, 12],
    [38, 120, 70, 190, 10],
  ];
  const stems = twigs
    .map(([a, b, c, d]) => `M${a} ${b}L${c} ${d}`)
    .join('');
  const dark = twigs.map(([a, b, c, d, l]) => needles(a, b, c, d, l, 3.2)).join('');
  const light = twigs.map(([a, b, c, d, l]) => needles(a, b, c, d, l * 0.62, 5.2)).join('');

  return `
    <svg class="xf-pine xf-pine--${side}" viewBox="0 0 300 330" aria-hidden="true">
      <defs>
        <radialGradient id="${id}-red" cx="35%" cy="30%" r="75%">
          <stop offset="0" stop-color="#ff7d8a" /><stop offset="0.55" stop-color="#e0283c" /><stop offset="1" stop-color="#a8122a" />
        </radialGradient>
        <radialGradient id="${id}-gold" cx="35%" cy="30%" r="75%">
          <stop offset="0" stop-color="#ffe7a1" /><stop offset="0.55" stop-color="#f0b429" /><stop offset="1" stop-color="#c47f0e" />
        </radialGradient>
        <radialGradient id="${id}-pearl" cx="35%" cy="30%" r="75%">
          <stop offset="0" stop-color="#ffffff" /><stop offset="0.6" stop-color="#fdeef0" /><stop offset="1" stop-color="#f1c9cf" />
        </radialGradient>
      </defs>
      ${ornament(id, 222, 34, 46, 17, 'red', '0s')}
      ${ornament(id, 140, 84, 40, 14, 'gold', '-1.2s')}
      ${ornament(id, 60, 150, 26, 12, 'pearl', '-2.1s')}
      ${ornament(id, 262, 36, 92, 11, 'gold', '-0.6s')}
      ${ornament(id, 176, 114, 150, 13, 'red', '-3s')}
      <path d="${stems}" stroke="#5b3a2a" stroke-width="3.2" stroke-linecap="round" fill="none" />
      <path d="${dark}" stroke="#1f6b45" stroke-width="2.6" stroke-linecap="round" fill="none" />
      <path d="${light}" stroke="#3f9b67" stroke-width="2" stroke-linecap="round" fill="none" />
      <g stroke="${OUTLINE}" stroke-width="1.6">
        <circle cx="36" cy="40" r="6.5" fill="#e0283c" />
        <circle cx="48" cy="34" r="6" fill="#e0283c" />
        <circle cx="44" cy="47" r="5.5" fill="#c41d33" />
      </g>
      <circle cx="34" cy="38" r="1.8" fill="#fff" opacity="0.8" />
      <circle cx="46" cy="32" r="1.6" fill="#fff" opacity="0.8" />
    </svg>
  `;
}

function bow(cx: number, cy: number, color: string, scale = 1): string {
  const s = scale;
  return `
    <g stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round" fill="${color}">
      <path d="M${cx} ${cy} C${cx - 22 * s} ${cy - 20 * s} ${cx - 30 * s} ${cy - 2 * s} ${cx} ${cy}Z" />
      <path d="M${cx} ${cy} C${cx + 22 * s} ${cy - 20 * s} ${cx + 30 * s} ${cy - 2 * s} ${cx} ${cy}Z" />
      <path d="M${cx - 2 * s} ${cy + 1} l-${9 * s} ${13 * s} l${6 * s} -${1 * s}Z" />
      <path d="M${cx + 2 * s} ${cy + 1} l${9 * s} ${13 * s} l-${6 * s} -${1 * s}Z" />
      <circle cx="${cx}" cy="${cy}" r="${4.2 * s}" />
    </g>
  `;
}

function box(
  x: number,
  y: number,
  w: number,
  h: number,
  lidH: number,
  fill: string,
  shade: string,
  ribbon: string,
  bowColor: string,
): string {
  const rw = Math.max(9, w * 0.15);
  const cx = x + w / 2;
  return `
    <g stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round">
      <rect x="${x}" y="${y + lidH - 2}" width="${w}" height="${h - lidH + 2}" rx="3" fill="${fill}" />
      <rect x="${x + w - w * 0.2}" y="${y + lidH}" width="${w * 0.2 - 1.2}" height="${h - lidH - 1.2}" fill="${shade}" stroke="none" />
      <rect x="${cx - rw / 2}" y="${y + lidH - 2}" width="${rw}" height="${h - lidH + 2}" fill="${ribbon}" />
      <rect x="${x - 5}" y="${y}" width="${w + 10}" height="${lidH}" rx="3" fill="${fill}" />
      <rect x="${cx - rw / 2}" y="${y}" width="${rw}" height="${lidH}" fill="${ribbon}" />
    </g>
    ${bowColor ? bow(cx, y - 1, bowColor, Math.min(1, w / 100)) : ''}
  `;
}

function renderGifts(side: 'left' | 'right'): string {
  return `
    <svg class="xf-gifts xf-gifts--${side}" viewBox="0 0 250 180" aria-hidden="true">
      <ellipse cx="124" cy="171" rx="116" ry="8" fill="rgba(160, 36, 48, 0.12)" />
      ${box(20, 78, 112, 92, 22, '#e0283c', '#c41d33', '#ffffff', '')}
      ${box(138, 104, 90, 66, 18, '#fffdfb', '#f3dfe2', '#e0283c', '#e0283c')}
      ${box(50, 40, 54, 38, 13, '#2f8f5b', '#257a4c', '#f0b429', '#f0b429')}
      <g fill="#f0b429">
        <path d="M222 70l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z" />
        <path d="M14 46l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8z" />
      </g>
    </svg>
  `;
}

export function renderXmasFrame(): string {
  return `
    <div class="xmas-frame" aria-hidden="true">
      ${renderLights()}
      ${renderPineCorner('xfl', 'left')}
      ${renderPineCorner('xfr', 'right')}
      ${renderGifts('left')}
      ${renderGifts('right')}
    </div>
  `;
}
