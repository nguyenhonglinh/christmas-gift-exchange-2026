const BULB_COLORS = ['#ffd66b', '#fff5cc', '#ff8c8c'];
const BUNTING_COLORS = ['#d43030', '#fffdf9', '#f4c94a', '#3e7a52'];

function renderStringLights(
  from: [number, number],
  to: [number, number],
  sag: number,
  count: number,
): string {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag;
  const bulbs = Array.from({ length: count }, (_, idx) => {
    const t = (idx + 0.5) / count;
    const bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const by = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
    return `<circle cx="${bx.toFixed(1)}" cy="${(by + 2.4).toFixed(1)}" r="2.7" fill="${BULB_COLORS[idx % 3]}" style="animation-delay:${((idx % 5) * 0.42).toFixed(2)}s"/>`;
  }).join('');

  return `
    <g class="lights">
      <path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#5a3d37" stroke-width="1.1"/>
      ${bulbs}
    </g>
  `;
}

function renderWroughtRailing(x0: number, x1: number, top: number, bottom: number): string {
  const bars: string[] = [];
  const midY = (top + bottom) / 2;
  for (let x = x0 + 6; x < x1 - 4; x += 12) {
    bars.push(
      `<path d="M${x} ${bottom} C${x - 4} ${midY + 3} ${x + 4} ${midY - 3} ${x} ${top}"/>`,
      `<circle cx="${x + 6}" cy="${midY}" r="2.6"/>`,
    );
  }
  return `
    <g fill="none" stroke="#432824" stroke-width="1.4" stroke-linecap="round">
      <path d="M${x0} ${top} H${x1}" stroke-width="2.4"/>
      ${bars.join('')}
    </g>
  `;
}

function renderCandyParasolTable(x: number, y: number, hasGift = false): string {
  const ribs = Array.from({ length: 8 }, (_, idx) => {
    const angle = (idx / 8) * Math.PI * 2 + Math.PI / 8;
    return [Math.cos(angle) * 35, -66 + Math.sin(angle) * 11] as const;
  });

  const segments = ribs
    .map((p, idx) => ({ i: idx, p, q: ribs[(idx + 1) % 8] }))
    .sort((a, b) => a.p[1] + a.q[1] - (b.p[1] + b.q[1]));

  const stripeFill = (idx: number) => (idx % 2 ? '#d43030' : '#fffdf9');

  const canopy = segments
    .map(
      ({ i, p, q }) =>
        `<path d="M0 -82 L${p[0].toFixed(1)} ${p[1].toFixed(1)} L${q[0].toFixed(1)} ${q[1].toFixed(1)} Z" fill="${stripeFill(i)}" stroke="#432824" stroke-width="1.2" stroke-linejoin="round"/>`,
    )
    .join('');

  const valance = segments
    .filter(({ p, q }) => (p[1] + q[1]) / 2 > -66)
    .map(({ i, p, q }) => {
      const mx = ((p[0] + q[0]) / 2).toFixed(1);
      const my = ((p[1] + q[1]) / 2 + 9).toFixed(1);
      return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} L${q[0].toFixed(1)} ${q[1].toFixed(1)} L${q[0].toFixed(1)} ${(q[1] + 5).toFixed(1)} Q${mx} ${my} ${p[0].toFixed(1)} ${(p[1] + 5).toFixed(1)} Z" fill="${stripeFill(i + 1)}" stroke="#432824" stroke-width="1.1" stroke-linejoin="round"/>`;
    })
    .join('');

  return `
    <g transform="translate(${x} ${y})">
      <ellipse cx="2" cy="2" rx="31" ry="9" fill="rgba(67,40,36,0.1)"/>
      <path d="M0 -1 V-22" stroke="#432824" stroke-width="2.1"/>
      <ellipse cx="0" cy="-23" rx="12" ry="4.4" fill="#fffdf9" stroke="#432824" stroke-width="1.4"/>
      ${
        hasGift
          ? `<rect x="-8" y="-31" width="9" height="8" rx="1.2" fill="#d43030" stroke="#432824" stroke-width="1"/><path d="M-3.5 -31v8M-8 -27h9" stroke="#fffdf9" stroke-width="1.3"/>`
          : `<path d="M-7 -29 h5 l-.7 5 h-3.6 z" fill="#d43030" stroke="#432824" stroke-width=".9"/>`
      }
      <path d="M4 -29 h5 l-.7 5 h-3.6 z" fill="#fffdf9" stroke="#432824" stroke-width=".9"/>
      <path d="M0 -23 V-82" stroke="#6b4a3c" stroke-width="2"/>
      ${canopy}
      ${valance}
      <circle cx="0" cy="-84" r="2.4" fill="#f5cf74" stroke="#432824" stroke-width="1"/>
    </g>
  `;
}

function renderCelebrationOverlay(): string {
  const ropes: [number, number, number, number, number, number][] = [
    [138, 338, 224, 368, 310, 338],
    [156, 178, 228, 206, 300, 178],
  ];

  const buntingHTML = ropes
    .map(([x0, y0, cx, cy, x1, y1], rIdx) => {
      const flags = [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.92]
        .map((t, fIdx) => {
          const px = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
          const py = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
          const fill = BUNTING_COLORS[(fIdx + rIdx) % BUNTING_COLORS.length];
          return `<path d="M${(px - 6).toFixed(1)} ${py.toFixed(1)} L${(px + 6).toFixed(1)} ${py.toFixed(1)} L${px.toFixed(1)} ${(py + 13).toFixed(1)} Z" fill="${fill}" stroke="#432824" stroke-width="1" stroke-linejoin="round"/>`;
        })
        .join('');
      return `
        <g class="bunting" style="animation-delay:${rIdx * 180}ms">
          <path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#432824" stroke-width="1.4"/>
          ${flags}
        </g>
      `;
    })
    .join('');

  return `
    <g class="celebration">
      ${buntingHTML}
      <g class="yay" transform="translate(264 422)">
        <path d="M-28 -14 H28 A8 8 0 0 1 36 -6 V8 A8 8 0 0 1 28 16 H-6 L-16 26 L-14 16 H-28 A8 8 0 0 1 -36 8 V-6 A8 8 0 0 1 -28 -14 Z" fill="#fffdf9" stroke="#432824" stroke-width="1.6"/>
        <text x="0" y="7" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-style="italic" font-weight="600" font-size="20" fill="#d43030">yay ♥</text>
      </g>
    </g>
  `;
}

export function renderChristmasCabinSvg(celebrate: boolean, playIntro: boolean): string {
  return `
    <svg class="${playIntro ? 'shop shop--intro' : 'shop'}" viewBox="-38 48 548 502" role="img" aria-label="Minh họa ngôi nhà Giáng sinh màu nước có cây thông, đèn dây lấp lánh và hộp quà đôi trên mái">
      <defs>
        <radialGradient id="blushWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f7caca" stop-opacity="0.72"/>
          <stop offset="65%" stop-color="#f7caca" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#f7caca" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="mintWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#cde0c0" stop-opacity="0.7"/>
          <stop offset="65%" stop-color="#cde0c0" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="#cde0c0" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="creamWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fae0d6" stop-opacity="0.72"/>
          <stop offset="70%" stop-color="#fae0d6" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#fae0d6" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffe599" stop-opacity="0.68"/>
          <stop offset="60%" stop-color="#ffe599" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#ffe599" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="warmGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe7a3"/>
          <stop offset="1" stop-color="#f0a246"/>
        </linearGradient>
        <linearGradient id="eveGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5d4d57"/>
          <stop offset="0.6" stop-color="#a27c6a"/>
          <stop offset="1" stop-color="#f2b766"/>
        </linearGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>

      <g>
        <ellipse cx="142" cy="315" rx="142" ry="118" fill="url(#blushWash)"/>
        <ellipse cx="418" cy="175" rx="142" ry="126" fill="url(#mintWash)"/>
        <ellipse cx="260" cy="145" rx="154" ry="104" fill="url(#creamWash)"/>
      </g>

      <path d="M418 308 V200" fill="none" stroke="#6b4a3c" stroke-width="6" stroke-linecap="round"/>
      <g class="sway sway--late">
        <path d="M418 72 Q394 114 364 154 Q392 159 418 154 Q444 159 472 154 Q442 114 418 72 Z" fill="#4f8256"/>
        <path d="M418 116 Q388 162 354 204 Q388 210 418 204 Q448 210 482 204 Q448 162 418 116 Z" fill="#3f7349"/>
        <path d="M418 164 Q382 214 344 258 Q382 266 418 258 Q454 266 492 258 Q454 214 418 164 Z" fill="#34643f"/>

        <path d="M414 82 Q396 118 374 148 M414 128 Q392 166 366 198 M414 178 Q388 218 358 250" fill="none" stroke="#6fa374" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
        <circle cx="404" cy="146" r="5" fill="#d43030"/>
        <circle cx="436" cy="186" r="5.5" fill="#f5cf74"/>
        <circle cx="388" cy="222" r="5.5" fill="#d43030"/>
        <circle cx="448" cy="236" r="5" fill="#fffdf9"/>
      </g>

      <path d="M418 58 L421 67 L430 67 L423 73 L426 82 L418 76 L410 82 L413 73 L406 67 L415 67 Z" fill="#f5cf74" stroke="#432824" stroke-width="1.3" stroke-linejoin="round"/>
      ${renderStringLights([356, 152], [478, 174], 20, 8)}
      ${renderStringLights([348, 206], [486, 228], 18, 8)}

      <polygon points="32,464 300,396 504,454 236,530" fill="#fff9f5" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="32,464 236,530 236,544 32,478" fill="#e6cfcf" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="236,530 504,454 504,468 236,544" fill="#d2b4b5" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M84 452 L286 504 M134 440 L336 492 M184 428 L386 480 M122 490 L348 414 M192 508 L418 432" stroke="#ecd9d9" stroke-width="1.5"/>

      <path d="M96 468 V396" fill="none" stroke="#6b4a3c" stroke-width="5" stroke-linecap="round"/>
      <g class="sway">
        <path d="M96 310 Q80 340 62 368 Q80 372 96 368 Q112 372 130 368 Q112 340 96 310 Z" fill="#5b8e5e"/>
        <path d="M96 346 Q76 380 54 412 Q76 418 96 412 Q116 418 138 412 Q116 380 96 346 Z" fill="#467a4e"/>
        <circle cx="88" cy="364" r="4" fill="#d43030"/>
        <circle cx="108" cy="392" r="4.5" fill="#f5cf74"/>
      </g>

      <g transform="translate(0 70)">
        <polygon points="158,110 298,110 372,73 232,73" fill="#fff6f4" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="186,70 266,70 300,53 220,53" fill="#fffdf9" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="266,70 300,53 300,85 266,102" fill="#edd8d8" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="186" y="70" width="80" height="32" fill="#fffaf8" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="200" y="78" width="22" height="18" fill="url(#warmGlass)" stroke="#432824" stroke-width="1.8"/>
        <rect x="230" y="78" width="22" height="18" fill="url(#warmGlass)" stroke="#432824" stroke-width="1.8"/>

        <g transform="translate(236 66)">
          <g class="bob">
            <rect x="-26" y="-44" width="52" height="44" rx="5" fill="#d43030" stroke="#432824" stroke-width="2.2"/>
            <rect x="-30" y="-54" width="60" height="13" rx="4" fill="#fffdf9" stroke="#432824" stroke-width="2.2"/>
            <rect x="-5.5" y="-54" width="11" height="54" fill="#fffdf9" stroke="#432824" stroke-width="1.8"/>
            <path d="M0 -54 C-12 -74 -28 -64 -16 -54 Z" fill="#d43030" stroke="#432824" stroke-width="2" stroke-linejoin="round"/>
            <path d="M0 -54 C12 -74 28 -64 16 -54 Z" fill="#d43030" stroke="#432824" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="0" cy="-54" r="4.8" fill="#f5cf74" stroke="#432824" stroke-width="1.8"/>
            <text x="0" y="-16" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="700" font-size="13" fill="#fffdf9" letter-spacing="1">23.12</text>
          </g>
        </g>
      </g>

      <polygon points="298,180 372,143 372,285 298,322" fill="#f0dede" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="314,186 356,165 356,218 314,239" fill="url(#eveGlass)" stroke="#432824" stroke-width="2"/>
      <polygon points="314,254 356,233 356,290 314,311" fill="url(#warmGlass)" stroke="#432824" stroke-width="2"/>

      <rect x="158" y="180" width="140" height="142" fill="#fffdf9" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M158 250 H298" stroke="#e9d2d2" stroke-width="2"/>
      <g transform="translate(0 70)">
        ${renderWroughtRailing(156, 300, 96, 110)}
        <rect x="168" y="120" width="42" height="54" fill="url(#eveGlass)" stroke="#432824" stroke-width="2"/>
        <path d="M189 120 V174" stroke="#432824" stroke-width="1.5"/>
        <rect x="240" y="118" width="46" height="56" fill="url(#warmGlass)" stroke="#432824" stroke-width="2"/>
        <path d="M263 118 V174 M240 142 H286" stroke="#432824" stroke-width="1.5"/>
      </g>

      <circle cx="228" cy="218" r="10" fill="none" stroke="#3e7a52" stroke-width="4.5"/>
      <circle cx="228" cy="227" r="2.6" fill="#d43030"/>

      <rect x="170" y="258" width="44" height="56" fill="url(#warmGlass)" stroke="#432824" stroke-width="2"/>
      <path d="M192 258 V314" stroke="#432824" stroke-width="1.5"/>
      <rect x="238" y="254" width="50" height="60" fill="url(#warmGlass)" stroke="#432824" stroke-width="2"/>
      <path d="M263 254 V314 M238 274 H288" stroke="#432824" stroke-width="1.5"/>
      ${renderWroughtRailing(140, 236, 290, 314)}

      <polygon points="306,322 390,280 390,300 306,342" fill="#a82020" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="140" y="322" width="166" height="22" fill="#d43030" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="184" y="325" width="78" height="16" rx="3" fill="#fffdf9" stroke="#432824" stroke-width="1.3"/>
      <text x="223" y="337" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="700" font-size="11" letter-spacing="1.4" fill="#b71f24">NOEL 2026</text>

      <polygon points="300,342 380,302 380,418 300,458" fill="#ebd6d6" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="310,348 370,318 370,412 310,442" fill="url(#warmGlass)" stroke="#432824" stroke-width="2"/>
      <rect x="150" y="344" width="150" height="114" fill="#fffaf8" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      ${[
        [156, 352, 40],
        [204, 352, 40],
        [252, 352, 42],
      ]
        .map(
          ([wx, wy, ww]) => `
        <g>
          <rect x="${wx}" y="${wy}" width="${ww}" height="94" fill="url(#warmGlass)" stroke="#432824" stroke-width="2"/>
          <path d="M${wx + ww / 2} ${wy} V${wy + 94} M${wx} ${wy + 26} H${wx + ww}" stroke="#432824" stroke-width="1.5"/>
          <rect x="${wx + 6}" y="${wy + 74}" width="12" height="12" rx="2" fill="#d43030" stroke="#432824" stroke-width="1.1"/>
          <path d="M${wx + 12} ${wy + 74} v12" stroke="#fffdf9" stroke-width="1.6"/>
        </g>`,
        )
        .join('')}

      ${[200, 248]
        .map(
          (lx) => `
        <g>
          <circle cx="${lx}" cy="364" r="10" fill="#ffd27a" opacity="0.65" filter="url(#glow)"/>
          <rect x="${lx - 2.5}" y="359" width="5" height="9" rx="2" fill="#ffe7a8" stroke="#432824" stroke-width="1.2"/>
        </g>`,
        )
        .join('')}

      <g transform="translate(232 474)">
        <ellipse cx="0" cy="0" rx="13" ry="11" fill="#e59a50" stroke="#432824" stroke-width="1.6"/>
        <circle cx="0" cy="-14" r="9" fill="#e59a50" stroke="#432824" stroke-width="1.6"/>
        <path d="M-8 -19 L-6 -27 L-1 -22 M8 -19 L6 -27 L1 -22" fill="#e59a50" stroke="#432824" stroke-width="1.5"/>

        <path d="M-7 -21 Q0 -34 10 -25 L7 -20 Z" fill="#d43030" stroke="#432824" stroke-width="1.3" stroke-linejoin="round"/>
        <rect x="-8" y="-22" width="16" height="3.6" rx="1.8" fill="#fffdf9" stroke="#432824" stroke-width="1"/>
        <circle cx="10.5" cy="-25" r="2.4" fill="#fffdf9" stroke="#432824" stroke-width="1"/>
        <circle cx="-3" cy="-15" r="1.3" fill="#432824"/>
        <circle cx="3" cy="-15" r="1.3" fill="#432824"/>
        <path d="M12 4 C22 0 22 -10 16 -12" fill="none" stroke="#e59a50" stroke-width="4" stroke-linecap="round"/>
      </g>

      ${renderCandyParasolTable(418, 464, true)}
      ${renderCandyParasolTable(182, 496, false)}

      <g transform="translate(0 -28)">
        <path d="M62 496 V372" stroke="#432824" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="62" cy="364" r="24" fill="url(#starGlow)"/>
        <path d="M52 372 h20 l-4 -20 h-12 z" fill="#ffeca8" stroke="#432824" stroke-width="2" stroke-linejoin="round"/>
        <path d="M55 352 l7 -8 l7 8" fill="#d43030" stroke="#432824" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="54" y="492" width="16" height="8" fill="#432824"/>
      </g>

      ${celebrate ? renderCelebrationOverlay() : ''}

      <g class="hover-fly" transform="translate(98 148)">
        <circle cx="0" cy="0" r="22" fill="url(#starGlow)"/>
        <path d="M0 -13 L3.2 -3.6 L13 0 L3.2 3.6 L0 13 L-3.2 3.6 L-13 0 L-3.2 -3.6 Z" fill="#f7cf68" stroke="#432824" stroke-width="1.5" stroke-linejoin="round"/>
      </g>
    </svg>
  `;
}

export function renderFallingSnowPetals(burst: boolean): string {
  const baseCount = 14;
  const total = burst ? baseCount + 22 : baseCount;
  const items = Array.from({ length: total }, (_, idx) => {
    const isBurst = idx >= baseCount;
    const left = isBurst ? (idx * 23 + 7) % 100 : (idx * 37 + 5) % 100;
    const delay = isBurst ? ((idx * 0.35) % 3).toFixed(2) : ((idx * 1.25) % 9).toFixed(2);
    const duration = isBurst ? 4 + ((idx * 5) % 4) : 9 + ((idx * 7) % 6);
    const size = isBurst ? 6 + (idx % 4) * 2 : 5 + (idx % 3) * 2;
    const kindClass = isBurst
      ? idx % 2 === 0
        ? 'petal--red'
        : 'petal--gold'
      : idx % 4 === 0
        ? 'petal--red'
        : 'petal--snow';
    return `<span class="petal ${kindClass}" style="left:${left}%;width:${size}px;height:${kindClass === 'petal--snow' ? size : Math.round(size * 0.72)}px;animation-delay:-${delay}s;animation-duration:${duration}s"></span>`;
  }).join('');

  return `<div class="petals" aria-hidden="true">${items}</div>`;
}

export function renderDoubleGiftsSvg(size = 260): string {
  return `
    <svg width="${size}" height="${Math.round(size * 0.85)}" viewBox="0 0 320 272" role="img" aria-label="Hai hộp quà Giáng sinh bí mật màu đỏ và trắng thắt nơ lụa">

      <ellipse cx="104" cy="232" rx="68" ry="12" fill="rgba(122,36,36,0.12)"/>
      <ellipse cx="222" cy="232" rx="66" ry="11" fill="rgba(122,36,36,0.1)"/>

      <g stroke="#432824" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M44 218 C22 204 16 184 30 166 C48 182 54 198 44 218 Z" fill="#467a50"/>
        <path d="M276 218 C298 204 304 184 290 166 C272 182 266 198 276 218 Z" fill="#467a50"/>
        <circle cx="38" cy="212" r="5" fill="#d43030"/>
        <circle cx="48" cy="218" r="4.5" fill="#d43030"/>
        <circle cx="282" cy="212" r="5" fill="#d43030"/>
        <circle cx="272" cy="218" r="4.5" fill="#d43030"/>
      </g>

      <g transform="translate(26 42) rotate(-4 75 110)">
        <rect x="16" y="76" width="118" height="106" rx="10" fill="#d43030" stroke="#432824" stroke-width="2.6" stroke-linejoin="round"/>
        <rect x="8" y="54" width="134" height="28" rx="7" fill="#e03b3b" stroke="#432824" stroke-width="2.6" stroke-linejoin="round"/>

        <rect x="64" y="54" width="22" height="128" fill="#fffdf9" stroke="#432824" stroke-width="2.2"/>
        <rect x="16" y="118" width="118" height="18" fill="#fffdf9" stroke="#432824" stroke-width="2"/>

        <path d="M75 54 C52 16 18 32 44 54 Z" fill="#fffdf9" stroke="#432824" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M75 54 C98 16 132 32 106 54 Z" fill="#fffdf9" stroke="#432824" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="75" cy="54" r="9" fill="#f7cf68" stroke="#432824" stroke-width="2.2"/>

        <g transform="translate(100 94) rotate(10)">
          <rect x="0" y="0" width="26" height="32" rx="4" fill="#fff8eb" stroke="#432824" stroke-width="1.6"/>
          <circle cx="13" cy="6" r="2" fill="#432824"/>
          <text x="13" y="24" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="700" font-size="12" fill="#d43030">01</text>
        </g>
      </g>

      <g transform="translate(150 56) rotate(4 72 100)">
        <rect x="14" y="66" width="116" height="104" rx="10" fill="#fffdf9" stroke="#432824" stroke-width="2.6" stroke-linejoin="round"/>
        <rect x="6" y="44" width="132" height="28" rx="7" fill="#fff6f4" stroke="#432824" stroke-width="2.6" stroke-linejoin="round"/>

        <rect x="61" y="44" width="22" height="126" fill="#d43030" stroke="#432824" stroke-width="2.2"/>
        <rect x="14" y="106" width="116" height="18" fill="#d43030" stroke="#432824" stroke-width="2"/>

        <path d="M72 44 C50 8 16 24 42 44 Z" fill="#d43030" stroke="#432824" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M72 44 C94 8 128 24 102 44 Z" fill="#d43030" stroke="#432824" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="72" cy="44" r="9" fill="#f7cf68" stroke="#432824" stroke-width="2.2"/>

        <g transform="translate(22 82) rotate(-10)">
          <rect x="0" y="0" width="26" height="32" rx="4" fill="#fdeceb" stroke="#432824" stroke-width="1.6"/>
          <circle cx="13" cy="6" r="2" fill="#432824"/>
          <text x="13" y="24" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="700" font-size="12" fill="#b71f24">02</text>
        </g>
      </g>
    </svg>
  `;
}
