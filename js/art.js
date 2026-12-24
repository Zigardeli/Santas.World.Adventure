// Hand-drawn SVG illustrations (no external assets).
(function () {
  const circles = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');

  const box = (x, y, w, h, c, r) => `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>
    <rect x="${x + w * .6}" y="${y}" width="${w * .4}" height="${h}" rx="4" fill="#000" opacity=".13"/>
    <rect x="${x + w / 2 - 6}" y="${y}" width="12" height="${h}" fill="${r}"/>
    <rect x="${x - 3}" y="${y - 7}" width="${w + 6}" height="13" rx="4" fill="${c}"/>
    <rect x="${x + w / 2 - 6}" y="${y - 7}" width="12" height="13" fill="${r}"/>
    <path d="M${x + w / 2} ${y - 7}c-30-4-24-28-6-18 6 4 6 12 6 18c0-6 0-14 6-18 18-10 24 14-6 18z" fill="${r}"/></g>`;

  function santa(part) {
    const view = part === 'head' ? '52 8 136 142' : '0 0 240 290';
    return `<svg class="santa" viewBox="${view}" aria-hidden="true">
    <ellipse cx="120" cy="278" rx="92" ry="9" fill="#000" opacity=".22"/>
    <g>${box(22, 120, 34, 30, '#2e9e6b', '#ffd34e')}${box(48, 112, 30, 34, '#3f7fd6', '#fff')}
      <path d="M50 138C8 150 2 225 20 256c14 22 66 22 80 0 12-32 2-96-36-118z" fill="#a9693a"/>
      <path d="M50 138c-4 10 18 14 20 2M40 180q-14 30-4 60" stroke="#7c4a25" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <path d="M82 232h34v32H72c-8 0-8-20 10-22zM124 232h34v10c18 2 20 22 10 22h-44z" fill="#2b2b35"/>
    <path d="M120 118c-52 0-66 70-60 122h120c6-52-8-122-60-122z" fill="#d7263d"/>
    <path d="M150 128c24 22 30 70 26 112h-30z" fill="#000" opacity=".12"/>
    <rect x="110" y="130" width="20" height="110" fill="#fff"/>
    <rect x="56" y="228" width="128" height="20" rx="10" fill="#fff"/>
    <rect x="63" y="194" width="114" height="18" fill="#2b2b35"/>
    <rect x="104" y="190" width="32" height="26" rx="5" fill="#ffd34e"/><rect x="112" y="197" width="16" height="12" rx="2" fill="#2b2b35"/>
    <path d="M82 132c-26 8-40 32-34 56l20 6c2-20 10-30 24-34z" fill="#c11f34"/>
    ${circles([[54, 190, 13]], '#fff')}${circles([[58, 201, 11]], '#2e7d4f')}
    <g class="wave"><path d="M158 132c28 2 46-14 50-44l-26-6c-6 18-14 24-32 24z" fill="#c11f34"/>
      <rect x="180" y="78" width="32" height="15" rx="7" fill="#fff" transform="rotate(14 196 85)"/>
      <path d="M186 78c-10-24 6-38 18-32 4-12 18-6 12 6 8 14 0 30-16 30z" fill="#2e7d4f"/></g>
    ${circles([[82, 88, 9], [158, 88, 9]], '#f2b48f')}
    <circle cx="120" cy="86" r="39" fill="#ffcfa8"/>
    ${circles([[84, 110, 14], [90, 128, 17], [104, 142, 18], [121, 148, 19], [138, 142, 18], [151, 128, 17], [156, 110, 14], [106, 122, 18], [135, 122, 18], [121, 130, 20]], '#fff')}
    <path d="M94 146q26 20 52 0" stroke="#dfe7f2" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M108 112q12 14 24 0z" fill="#8c2436"/>
    <path d="M120 104c-10-10-32-6-34 8 12 8 28 6 34-2 6 8 22 10 34 2-2-14-24-18-34-8z" fill="#fff" stroke="#dfe7f2" stroke-width="2"/>
    ${circles([[92, 96, 8], [148, 96, 8]], '#ff8f8f88')}
    <circle cx="120" cy="96" r="10" fill="#f59a83"/><circle cx="117" cy="93" r="3" fill="#fff" opacity=".6"/>
    <g class="eyes">${circles([[104, 81, 5], [136, 81, 5]], '#27324a')}${circles([[106, 79, 1.8], [138, 79, 1.8]], '#fff')}</g>
    <path d="M94 71q9-8 19-2M127 69q10-6 19 2" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M80 62c2-40 40-56 70-42 24 10 32 34 34 58-12-20-20-26-28-20z" fill="#d7263d"/>
    <rect x="74" y="52" width="92" height="19" rx="9.5" fill="#fff"/>
    <circle cx="184" cy="80" r="13" fill="#fff"/>
  </svg>`;
  }

  const miniMap = () => window.WORLD_MAP.map(c => Object.entries(c.parts)
    .map(([k, d]) => `<path d="${d}" fill="${window.CONTINENTS[k].color}"/>`).join('')).join('');

  function scene() {
    let planks = '', floor = '', garland = '', tree = '', stars = '';
    for (let x = -10; x < 1200; x += 92) planks += `<rect x="${x}" y="0" width="89" height="660" fill="${(x / 92) % 2 > 1 ? '#7a3f2c' : '#82452f'}"/>`;
    for (let y = 650, i = 0; y < 800; y += 38, i++) floor += `<rect y="${y}" width="1200" height="36" fill="${i % 2 ? '#a5683c' : '#b47444'}"/><rect x="${(i * 337) % 1100}" y="${y}" width="3" height="36" fill="#7c4a25"/>`;
    const bulbs = ['#ffd34e', '#ff5964', '#57d98b', '#62b7ff'];
    for (let i = 0; i < 6; i++) {
      const x = i * 200;
      garland += `<path d="M${x} 8q100 80 200 0" stroke="#1f6b45" stroke-width="20" fill="none" stroke-linecap="round"/>`;
      for (let j = 1; j < 6; j++) {
        const t = j / 6;
        garland += `<circle class="bulb" style="animation-delay:${(i * 5 + j) % 7 / 4}s" cx="${x + t * 200}" cy="${22 + 160 * t * (1 - t)}" r="8" fill="${bulbs[(i + j) % 4]}"/>`;
      }
    }
    for (const [y, w, h] of [[330, 70, 100], [400, 95, 120], [490, 122, 135], [590, 148, 140]]) {
      tree += `<path d="M1040 ${y - h + 40}L${1040 + w} ${y + 45}q-${w} 28-${2 * w} 0z" fill="#1f7a4d"/><path d="M1040 ${y - h + 40}L${1040 + w} ${y + 45}q-${w / 2} 14-${w} 12z" fill="#000" opacity=".12"/>`;
    }
    [[1020, 320], [1070, 360], [990, 400], [1060, 440], [1110, 505], [970, 505], [1035, 520], [1000, 590], [1090, 600], [930, 620], [1150, 625], [1045, 390]].forEach(([x, y], i) => {
      tree += `<circle class="bulb" style="animation-delay:${i % 5 / 3}s" cx="${x}" cy="${y}" r="11" fill="${bulbs[i % 4]}"/>`;
    });
    [[190, 250], [230, 220], [330, 280], [180, 310], [270, 260], [350, 215]].forEach(([x, y]) => stars += `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" class="bulb"/>`);

    return `<svg class="scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${planks}
    <g><rect x="140" y="180" width="240" height="220" rx="14" fill="#1b2a5c"/>${stars}
      <circle cx="315" cy="235" r="24" fill="#fff3c4"/><circle cx="305" cy="228" r="22" fill="#1b2a5c"/>
      <path d="M140 370q60-45 130-10 60-35 110-8v48H140z" fill="#eaf4ff"/>
      <path d="M178 368l18-50 18 50zM212 374l14-36 14 36z" fill="#143f3a"/>
      <rect x="140" y="180" width="240" height="220" rx="14" fill="none" stroke="#d99a55" stroke-width="18"/>
      <path d="M260 180v220M140 290h240" stroke="#d99a55" stroke-width="9"/>
      <rect x="120" y="400" width="280" height="20" rx="8" fill="#e7ac65"/></g>
    <g><rect x="120" y="488" width="270" height="180" fill="#b14a3a"/>
      <path d="M120 518h270M120 550h270M120 582h270M120 614h270M165 488v30M250 488v30M340 488v30M140 550v32M370 550v32M140 614v32M370 614v32" stroke="#e8a48f" stroke-width="3"/>
      <path d="M180 668v-80q75-60 150 0v80z" fill="#2a1a1a"/>
      <g class="fire"><path d="M205 666c-20-44 20-46 16-74 30 20 22 34 30 40 8-14 8-20 8-28 30 30 44 36 40 62z" fill="#ff8c2b"/><path d="M230 666c-10-28 18-28 20-46 24 22 34 30 24 46z" fill="#ffd34e"/></g>
      <rect x="100" y="466" width="310" height="26" rx="8" fill="#e7ac65"/>
      <path d="M140 492h30v45c0 22-40 24-44 8-2-12 14-12 14-20zM330 492h30v45c0 22-40 24-44 8-2-12 14-12 14-20z" fill="#d7263d"/>
      <path d="M138 492h34v13h-34zM328 492h34v13h-34z" fill="#fff"/>
      ${box(170, 436, 34, 30, '#3f7fd6', '#fff')}${box(300, 430, 40, 36, '#2e9e6b', '#ffd34e')}</g>
    <g transform="translate(0 66)"><rect x="414" y="205" width="372" height="236" rx="10" fill="#e7ac65"/><rect x="426" y="217" width="348" height="212" rx="4" fill="#bfe6f5"/>
      <svg x="430" y="222" width="340" height="202" viewBox="300 300 35400 17500">${miniMap()}</svg>
      <path d="M545 250q70-30 100 20t80 50" fill="none" stroke="#d7263d" stroke-width="3" stroke-dasharray="7 7"/>
      ${circles([[545, 250, 6], [645, 270, 6], [725, 320, 6]], '#d7263d')}${circles([[600, 205, 8]], '#d7263d')}</g>
    <g><rect x="820" y="255" width="150" height="14" rx="6" fill="#e7ac65"/>
      <rect x="836" y="223" width="32" height="32" rx="4" fill="#ff5964"/><rect x="870" y="223" width="32" height="32" rx="4" fill="#ffd34e"/><rect x="853" y="191" width="32" height="32" rx="4" fill="#62b7ff"/>
      ${circles([[935, 209, 14], [924, 196, 7], [946, 196, 7]], '#c98a52')}<ellipse cx="935" cy="238" rx="18" ry="18" fill="#c98a52"/></g>
    ${floor}
    <rect x="1022" y="630" width="36" height="55" fill="#7c4a25"/>${tree}
    <path d="M1040 205l13 30 32 3-24 21 8 32-29-17-29 17 8-32-24-21 32-3z" fill="#ffd34e"/>
    ${box(950, 660, 70, 60, '#d7263d', '#ffd34e')}${box(1100, 680, 56, 50, '#3f7fd6', '#fff')}${box(1010, 700, 62, 46, '#8e5bd0', '#57d98b')}
    ${box(60, 690, 80, 70, '#2e9e6b', '#ff5964')}${box(150, 718, 56, 46, '#ffb02e', '#d7263d')}
    ${garland}
  </svg>`;
  }

  // Drawn around (0,0), sized in screen pixels, facing right.
  const sleigh = () => `<g stroke-linecap="round">
    <path d="M-12 -2Q8 -10 28 -6" stroke="#7c4a25" stroke-width="1.5" fill="none"/>
    <path d="M-46 -14c4 16 8 18 22 18h10c6 0 6-12 6-16-10 4-18 6-24-2z" fill="#d7263d"/>
    <path d="M-44 10h30q10 0 10-8M-36 4v6M-20 4v6" stroke="#ffd34e" stroke-width="3" fill="none"/>
    <circle cx="-34" cy="-16" r="8" fill="#a9693a"/><circle cx="-20" cy="-13" r="6" fill="#ffcfa8"/><path d="M-27 -16l6-13 8 12z" fill="#d7263d"/><circle cx="-20" cy="-10" r="4" fill="#fff"/>
    <ellipse cx="30" cy="-4" rx="13" ry="7" fill="#9a5f33"/><circle cx="43" cy="-13" r="6" fill="#9a5f33"/><circle cx="49" cy="-12" r="2.5" fill="#ff3b3b"/>
    <path d="M42 -18l-4-10m1 5l-5-2m10 6l4-10m-2 5l6-2M22 1l-5 10M27 2l1 10M37 1l7 9M41 -2l8 6" stroke="#6b3f1f" stroke-width="2" fill="none"/>
    <circle cx="-56" cy="-4" r="2" fill="#fff"/><circle cx="-66" cy="4" r="1.5" fill="#ffd34e"/></g>`;

  const gift = () => `<g transform="translate(0 -4) scale(.55)">${box(-22, -38, 44, 38, '#d7263d', '#ffd34e')}</g>`;

  window.Art = { santa, scene, sleigh, gift };
})();
