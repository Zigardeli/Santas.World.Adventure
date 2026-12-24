// Hand-drawn SVG illustrations (no external assets).
(function () {
  const circles = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
  const lin = (id, stops, dir = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const rad = (id, stops, at = 'cx=".38" cy=".3" r=".8"') => `<radialGradient id="${id}" ${at}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

  // Shared gradients; placed once in the page so that every illustration can use them.
  const defs = () => `<defs>
    ${rad('g-coat', [[0, '#f7566a'], [.55, '#d7263d'], [1, '#97152a']])}${rad('g-skin', [[0, '#ffe2c6'], [.7, '#ffcaa0'], [1, '#eda27c']])}
    ${rad('g-fur', [[0, '#fff'], [.7, '#f4f7ff'], [1, '#cbd7ee']])}${rad('g-beard', [[0, '#fff'], [.65, '#f7f9ff'], [1, '#c9d5ec']], 'cx=".5" cy=".25" r=".8"')}
    ${rad('g-sack', [[0, '#cf8d53'], [1, '#7c4a25']])}${rad('g-glove', [[0, '#4fb07c'], [1, '#1f6b45']])}${rad('g-nose', [[0, '#ffc0ab'], [1, '#ea7a62']])}
    ${rad('g-deer', [[0, '#c98a55'], [1, '#84512a']])}${rad('g-elf', [[0, '#5cc98c'], [1, '#1f7a4d']])}${lin('g-gold', [[0, '#fff0a8'], [.5, '#ffd34e'], [1, '#d99a1c']])}
    ${lin('g-tree', [[0, '#3fae72'], [1, '#125238']])}${lin('g-wood', [[0, '#f3c07c'], [1, '#b97b3c']])}${lin('g-night', [[0, '#0d1740'], [1, '#3a539c']])}
    ${rad('g-warm', [[0, '#ffc566', .75], [.5, '#ff9a3c', .25], [1, '#ff9a3c', 0]], '')}${rad('g-vignette', [[.55, '#1a0a10', 0], [1, '#1a0a10', .62]], 'r=".75"')}
    ${lin('sky-day', [[0, '#7fcdf5'], [1, '#e6f8ff']])}${lin('sky-dusk', [[0, '#f58a8a'], [.6, '#ffc78a'], [1, '#ffe9b8']])}${lin('sky-night', [[0, '#141f52'], [1, '#4a62b0']])}
  </defs>`;

  const box = (x, y, w, h, c, r) => `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>
    <rect x="${x + w / 2 - w * .08}" y="${y}" width="${w * .16}" height="${h}" fill="${r}"/>
    <rect x="${x + w * .62}" y="${y}" width="${w * .38}" height="${h}" rx="4" fill="#000" opacity=".14"/>
    <rect x="${x}" y="${y + 4}" width="${w}" height="5" fill="#000" opacity=".16"/>
    <rect x="${x - 3}" y="${y - 7}" width="${w + 6}" height="13" rx="4" fill="${c}"/><rect x="${x - 3}" y="${y - 7}" width="${w + 6}" height="4" rx="2" fill="#fff" opacity=".3"/>
    <rect x="${x + w / 2 - w * .08}" y="${y - 7}" width="${w * .16}" height="13" fill="${r}"/>
    <path d="M${x + w / 2} ${y - 7}c-30-4-24-28-6-18 6 4 6 12 6 18c0-6 0-14 6-18 18-10 24 14-6 18z" fill="${r}"/>
    <path d="M${x + w / 2 - 14} ${y - 18}q4-5 8 0M${x + w / 2 + 6} ${y - 18}q4-5 8 0" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/></g>`;

  function santa(part) {
    const view = part === 'head' ? '52 8 144 146' : '0 0 240 290';
    return `<svg class="santa" viewBox="${view}" aria-hidden="true">
    <ellipse cx="120" cy="278" rx="96" ry="9" fill="#000" opacity=".25"/>
    ${part === 'head' ? '' : `<g>${box(20, 118, 34, 34, '#2e9e6b', '#ffd34e')}${box(50, 110, 30, 38, '#3f7fd6', '#fff')}
      <path d="M50 138C8 150 2 225 20 256c14 22 66 22 80 0 12-32 2-96-36-118z" fill="url(#g-sack)"/>
      <path d="M40 142q18 9 34-1" stroke="#ffd34e" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M36 176q-14 34-4 66M58 170q-6 20-4 40" stroke="#6b3f1f" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M22 196l14-10 14 10-14 12z" fill="#e0a566"/></g>
    <path d="M80 232h36v34H70c-9 0-8-22 10-24zM124 232h36v10c18 2 19 24 10 24h-46z" fill="#2b2b35"/>
    <path d="M74 256q8-6 18-4M150 252q10-2 18 4" stroke="#6a6a7c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 262h50v5H66zM124 262h50v5h-50z" fill="#15151c"/>`}
    <path d="M120 116c-54 0-68 72-62 126h124c6-54-8-126-62-126z" fill="url(#g-coat)"/>
    <path d="M82 214q-6 10-6 22M160 214q6 10 6 22" stroke="#7d1022" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="109" y="130" width="22" height="108" fill="url(#g-fur)"/>
    ${circles([[64, 240, 12], [80, 242, 12], [96, 243, 12], [112, 243, 12], [128, 243, 12], [144, 243, 12], [160, 242, 12], [176, 240, 12]], 'url(#g-fur)')}
    <path d="M61 192q59 14 118 0l2 19q-61 13-122 0z" fill="#2b2b35"/><path d="M63 195q57 13 114 0" stroke="#66667a" stroke-width="2" fill="none"/>
    <rect x="103" y="193" width="34" height="27" rx="6" fill="url(#g-gold)"/><rect x="111" y="200" width="18" height="13" rx="3" fill="#2b2b35"/>
    <path d="M82 130c-28 8-42 34-36 58l23 6c2-20 10-30 25-34z" fill="url(#g-coat)"/><path d="M69 192c2-18 9-28 22-33" stroke="#7d1022" stroke-opacity=".45" stroke-width="3" fill="none"/>
    <circle cx="59" cy="204" r="13" fill="url(#g-glove)"/>${circles([[48, 189, 8], [58, 192, 9], [68, 194, 8]], 'url(#g-fur)')}
    <g class="wave"><path d="M156 132c30 4 50-12 54-44l-28-6c-6 18-14 24-32 24z" fill="url(#g-coat)"/>
      <path d="M185 80c-11-24 5-40 18-34 4-12 19-6 13 7 8 14 0 32-16 32z" fill="url(#g-glove)"/>${circles([[183, 82, 9], [196, 86, 10], [209, 89, 9]], 'url(#g-fur)')}</g>
    ${circles([[81, 90, 9], [159, 90, 9]], '#f2b48f')}
    <circle cx="120" cy="86" r="40" fill="url(#g-skin)"/>
    <path d="M78 92c-8 24 2 52 24 66 12 9 26 9 38 0 22-14 32-42 22-66-6 14-20 20-42 20s-36-6-42-20z" fill="url(#g-beard)"/>
    ${circles([[80, 108, 11], [84, 126, 13], [96, 142, 14], [112, 153, 14], [129, 153, 14], [145, 142, 14], [157, 126, 13], [161, 108, 11]], 'url(#g-beard)')}
    <path d="M92 124q8 10 4 20M106 134q6 8 2 18M134 134q-6 8-2 18M148 124q-8 10-4 20" stroke="#b8c7e4" stroke-width="2.500" fill="none" stroke-linecap="round"/>
    <path d="M106 113q14 18 28 0z" fill="#8c2436"/><path d="M112 121q8-5 16 0-8 6-16 0z" fill="#ff8a94"/>
    <path d="M120 104c-10-10-34-7-37 9 13 9 30 7 37-2 7 9 24 11 37 2-3-16-27-19-37-9z" fill="url(#g-fur)" stroke="#c9d5ec" stroke-width="1.500"/>
    ${circles([[91, 97, 9], [149, 97, 9]], '#ff7f7f66')}
    <ellipse cx="120" cy="97" rx="11" ry="9.500" fill="url(#g-nose)"/><circle cx="116" cy="93" r="3" fill="#fff" opacity=".75"/>
    <g class="eyes">${circles([[104, 82, 6], [136, 82, 6]], '#2b3a5e')}${circles([[106, 79.500, 2.300], [138, 79.500, 2.300], [102, 84, 1.100], [134, 84, 1.100]], '#fff')}</g>
    <path d="M93 73q10-9 21-2M126 71q11-7 21 2" stroke="#fff" stroke-width="6.500" fill="none" stroke-linecap="round"/>
    <path d="M78 62c2-42 42-58 73-43 25 11 33 35 35 60-12-20-20-24-28-18z" fill="url(#g-coat)"/><path d="M150 26q22 14 30 40" stroke="#7d1022" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${circles([[80, 62, 10], [93, 58, 11], [107, 56, 11], [121, 56, 11], [135, 56, 11], [149, 58, 11], [161, 62, 10], [185, 82, 13]], 'url(#g-fur)')}
  </svg>`;
  }

  const elfBody = `
    <ellipse cx="60" cy="176" rx="34" ry="5" fill="#000" opacity=".25"/>
    <path d="M44 140h12v28H44zM64 140h12v28H64z" fill="#fff"/><path d="M44 146h12M44 156h12M64 146h12M64 156h12" stroke="#d7263d" stroke-width="5"/>
    <path d="M58 166v10H34q-6-8 4-10 6 2 8-2zM62 166v10h24q6-8-4-10-6 2-8-2z" fill="#7c4a25"/>${circles([[33, 166, 4], [87, 166, 4]], '#ffd34e')}
    <path d="M60 88q-26 0-28 58l9-7 9 8 10-8 10 8 9-8 9 7q-2-58-28-58z" fill="url(#g-elf)"/><rect x="33" y="120" width="54" height="8" fill="#7c4a25"/><rect x="54" y="118" width="12" height="12" rx="2" fill="url(#g-gold)"/>
    <path d="M36 98q-16 12-10 30l10-2q-2-14 6-20zM84 98q18 4 20-22l-10-2q-2 12-12 12z" fill="url(#g-elf)"/>${circles([[30, 130, 6], [99, 72, 6]], '#ffcaa0')}`;
  const elfHead = `
    <path d="M30 60L6 46q2 22 24 26zM90 60l24-14q-2 22-24 26z" fill="url(#g-skin)"/><circle cx="60" cy="62" r="32" fill="url(#g-skin)"/>
    <path d="M30 54q14-14 30-8 16-6 30 8-4-22-30-22T30 54z" fill="#b5642a"/>
    ${circles([[48, 63, 5], [72, 63, 5]], '#2b3a5e')}${circles([[50, 61, 2], [74, 61, 2]], '#fff')}${circles([[40, 73, 6], [80, 73, 6]], '#ff7f7f77')}
    <path d="M49 76q11 13 22 0z" fill="#8c2436"/><circle cx="60" cy="69" r="4" fill="url(#g-nose)"/>
    <path d="M28 44Q36 6 82 0q-6 8 2 14 8 12 8 30-32-12-64 0z" fill="url(#g-elf)"/><path d="M26 48q34-16 68 0l-1-10q-33-13-66 0z" fill="#d7263d"/><circle cx="84" cy="3" r="6" fill="url(#g-gold)"/>
    <path d="M86 80q-10 12-26 12t-26-12l4 14 10-5 12 8 12-8 10 5z" fill="#d7263d"/>`;
  const elf = part => `<svg class="elf" viewBox="${part === 'head' ? '2 -4 116 104' : '0 -6 120 188'}" aria-hidden="true">${part === 'head' ? '' : elfBody}${elfHead}</svg>`;

  const reindeer = () => `<g>
    <ellipse cx="70" cy="222" rx="66" ry="7" fill="#000" opacity=".25"/>
    <path d="M34 160v58h12v-54zM56 162v56h12v-54zM92 162v56h12v-56zM112 156v62h12v-66z" fill="#84512a"/><path d="M33 210h14v9H33zM55 210h14v9H55zM91 210h14v9H91zM111 210h14v9h-14z" fill="#3d2513"/>
    <path d="M26 146q-2-38 40-36l44 2q24-4 22 34-4 30-50 28-54 0-56-28z" fill="url(#g-deer)"/><path d="M24 128q-14-6-10-16 14-2 18 10z" fill="#fff"/>
    <path d="M100 122q-2-40 12-58l28 10q0 40-14 62z" fill="url(#g-deer)"/><path d="M99 104q18 14 36 8l-3 14q-18 4-34-8z" fill="#d7263d"/><circle cx="116" cy="124" r="7" fill="url(#g-gold)"/>
    <path d="M112 40q-10-6-8-34M106 22L92 12M134 40q6-10 4-36M137 20l14-10" stroke="#6b3f1f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M104 46L82 40q4 16 20 14z" fill="#a86c3c"/><path d="M102 62q0-26 24-26 22 0 26 22 20 2 20 18t-22 16q-48 4-48-30z" fill="url(#g-deer)"/><path d="M146 66q22-4 26 10t-20 14q-16-4-6-24z" fill="#e3b083"/>
    <circle cx="130" cy="58" r="5" fill="#222"/><circle cx="132" cy="56" r="2" fill="#fff"/><path d="M148 84q8 5 16 0" stroke="#6b3f1f" stroke-width="2.500" fill="none" stroke-linecap="round"/>
    <circle cx="170" cy="68" r="17" fill="#ff5a4a" opacity=".3" class="bulb"/><circle cx="170" cy="68" r="9" fill="#ff3b3b"/><circle cx="167" cy="65" r="3" fill="#fff" opacity=".8"/></g>`;

  const miniMap = () => window.WORLD_MAP.map(c => Object.entries(c.parts)
    .map(([k, d]) => `<path d="${d}" fill="${window.CONTINENTS[k].color}"/>`).join('')).join('');

  function scene() {
    let planks = '', floor = '', garland = '', tree = '', stars = '';
    for (let x = -10, i = 0; x < 1200; x += 92, i++) planks += `<rect x="${x}" y="0" width="92" height="660" fill="${['#7d4330', '#86492f', '#743c2a'][i % 3]}"/><path d="M${x} 0v660" stroke="#4d2418" stroke-width="4"/><path d="M${x + 30} 0q8 200-4 340t6 320M${x + 62} 0q-8 150 4 330t-6 330" stroke="#5c2e1f" stroke-opacity=".5" stroke-width="2" fill="none"/>`;
    for (let y = 650, i = 0; y < 800; y += 38, i++) floor += `<rect y="${y}" width="1200" height="38" fill="${i % 2 ? '#a5683c' : '#b87a48'}"/><path d="M0 ${y}h1200" stroke="#6d4021" stroke-width="3"/><path d="M${(i * 337) % 1100} ${y}v38M${(i * 337 + 520) % 1200} ${y}v38" stroke="#6d4021" stroke-width="3"/>`;
    const bulbs = ['#ffd34e', '#ff5964', '#57d98b', '#62b7ff'];
    const bulb = (x, y, r, i) => `<g class="bulb" style="animation-delay:${i % 7 / 4}s"><circle cx="${x}" cy="${y}" r="${r * 2.400}" fill="${bulbs[i % 4]}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bulbs[i % 4]}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#fff" opacity=".8"/></g>`;
    for (let i = 0; i < 6; i++) {
      const x = i * 200;
      garland += `<path d="M${x} 8q100 80 200 0" stroke="#134d33" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M${x} 6q100 80 200 0" stroke="#2f8a5a" stroke-width="16" fill="none" stroke-dasharray="3 7"/>`;
      for (let j = 1; j < 6; j++) { const t = j / 6; garland += bulb(x + t * 200, 26 + 160 * t * (1 - t), 8, i * 5 + j); }
      garland += `<path d="M${x} 14l-22 34 8 4 14-20 14 20 8-4z" fill="#a81a2e"/><path d="M${x} 14q-34-22-34 2t34 2q34 22 34-2t-34-2z" fill="#e5383b"/><circle cx="${x}" cy="15" r="8" fill="#ff7a86"/>`;
    }
    for (const [y, w, h] of [[590, 150, 150], [490, 124, 140], [400, 96, 124], [330, 70, 104]]) {
      tree += `<path d="M1040 ${y - h + 40}Q${1040 + w * .4} ${y} ${1040 + w} ${y + 45}q-14 12-${w * .33} 4-12 16-${w * .33} 6-16 14-${w * .34} 2-20 12-${w * .34}-2-18 10-${w * .33}-6-18 8-${w * .33}-4Q${1040 - w * .4} ${y} 1040 ${y - h + 40}z" fill="url(#g-tree)"/><path d="M${1040 - w * .62} ${y + 22}q${w * .62} 34 ${w * 1.240}-6" stroke="url(#g-gold)" stroke-width="5" fill="none" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    }
    [[1020, 320], [1070, 356], [990, 400], [1062, 440], [1112, 505], [966, 500], [1035, 530], [1000, 596], [1090, 606], [925, 622], [1152, 622], [1046, 392]].forEach(([x, y], i) => { tree += bulb(x, y, 11, i); });
    [[190, 250], [230, 220], [330, 290], [180, 300], [275, 262], [355, 215], [215, 285]].forEach(([x, y], i) => { stars += `<circle cx="${x}" cy="${y}" r="${1.500 + i % 3}" fill="#fff" class="bulb" style="animation-delay:${i / 3}s"/>`; });
    const book = ['#e5383b', '#2f6fd0', '#2e9e6b', '#ffb02e', '#8e5bd0'];

    return `<svg class="scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${planks}
    <g><rect x="140" y="180" width="240" height="220" rx="14" fill="url(#g-night)"/>${stars}
      <circle cx="318" cy="236" r="44" fill="#fff3c4" opacity=".14"/><circle cx="318" cy="236" r="25" fill="#fff3c4"/>${circles([[310, 230, 5], [325, 243, 4]], '#ecd98f')}
      <path d="M140 362q60-45 130-10 60-35 110-8v56H140z" fill="#c9dcf5"/><path d="M140 384q70-34 130-10t110-8v34H140z" fill="#fff"/>
      <path d="M178 372l20-58 20 58zM214 380l15-42 15 42z" fill="#184b43"/><path d="M190 338l8-24 8 24-8-5zM223 354l6-16 6 16-6-4z" fill="#fff"/>
      <path d="M296 372v-22h36v22z" fill="#8a4b32"/><path d="M290 352l24-20 24 20z" fill="#fff"/><rect x="306" y="355" width="12" height="11" fill="#ffd34e"/>
      <rect x="140" y="180" width="240" height="220" rx="14" fill="none" stroke="url(#g-wood)" stroke-width="18"/><path d="M260 186v208M146 290h228" stroke="url(#g-wood)" stroke-width="10"/>
      <path d="M150 390q26-20 54 0zM270 390q40-22 100 0z" fill="#fff"/><rect x="118" y="398" width="284" height="22" rx="8" fill="url(#g-wood)"/>
      <path d="M126 168q-6 120 8 226 34-60 36-226zM394 168q6 120-8 226-34-60-36-226z" fill="url(#g-coat)"/><rect x="112" y="160" width="296" height="16" rx="8" fill="url(#g-gold)"/></g>
    <g><rect x="120" y="488" width="270" height="180" fill="#a94432"/>
      <path d="M120 518h270M120 550h270M120 582h270M120 614h270M165 488v30M250 488v30M340 488v30M140 518v32M370 518v32M165 550v32M350 550v32M140 582v32M370 582v32M160 614v54M350 614v54" stroke="#e6b09c" stroke-width="3"/>
      <path d="M172 668v-84q83-64 166 0v84z" fill="#6d2a1e"/><path d="M182 668v-78q73-58 146 0v78z" fill="#1d1010"/><ellipse cx="255" cy="640" rx="76" ry="52" fill="url(#g-warm)"/>
      <g class="fire"><path d="M200 664c-20-46 22-50 18-84 32 22 24 40 32 46 8-14 8-22 8-32 32 32 48 40 44 70z" fill="#ff7a1f"/><path d="M216 664c-10-32 14-30 14-50 26 18 20 30 28 32 6-8 6-14 6-20 20 20 26 26 22 38z" fill="#ffb02e"/><path d="M236 664c-6-18 12-18 14-30 14 14 22 18 16 30z" fill="#fff0a8"/></g>
      <path d="M200 666l100-12M204 654l96 12" stroke="#6b3f1f" stroke-width="10" stroke-linecap="round"/>
      <rect x="98" y="464" width="314" height="28" rx="8" fill="url(#g-wood)"/><path d="M104 466q20 24 50 6 26 20 52 0 26 20 52 0 26 20 52 0 26 20 52 0 20 12 44-6" stroke="#2f8a5a" stroke-width="9" fill="none"/>
      ${[134, 236, 326].map((x, i) => `<path d="M${x} 498h32v44c0 24-42 26-46 8-2-12 14-12 14-20z" fill="${['url(#g-coat)', 'url(#g-elf)', 'url(#g-coat)'][i]}"/><rect x="${x - 3}" y="492" width="38" height="15" rx="7" fill="url(#g-fur)"/>`).join('')}
      ${box(170, 430, 34, 34, '#3f7fd6', '#fff')}${box(300, 424, 40, 40, '#2e9e6b', '#ffd34e')}<rect x="240" y="428" width="12" height="36" fill="#fff6e0"/><path d="M246 428q-7-8 0-18 7 10 0 18z" fill="#ffb02e"/><circle cx="246" cy="420" r="24" fill="url(#g-warm)"/></g>
    <g transform="translate(0 66)"><rect x="410" y="205" width="388" height="244" rx="12" fill="#000" opacity=".3"/><rect x="408" y="199" width="384" height="244" rx="12" fill="url(#g-wood)"/><rect x="422" y="213" width="356" height="216" rx="4" fill="#a9dcf2"/>
      <svg x="426" y="220" width="348" height="204" viewBox="300 300 35400 17500">${miniMap()}</svg>
      <path d="M545 250q70-30 100 20t80 50" fill="none" stroke="#d7263d" stroke-width="3" stroke-dasharray="7 7"/>
      ${circles([[545, 250, 6], [645, 270, 6], [725, 320, 6]], '#d7263d')}<path d="M422 213h356v24q-180-14-356 30z" fill="#fff" opacity=".22"/></g>
    <g><rect x="816" y="255" width="158" height="16" rx="6" fill="url(#g-wood)"/>${row5(book)}
      ${circles([[944, 210, 15], [932, 197, 7], [956, 197, 7]], 'url(#g-deer)')}<ellipse cx="944" cy="238" rx="19" ry="18" fill="url(#g-deer)"/><ellipse cx="944" cy="214" rx="7" ry="5" fill="#f0cfa8"/>${circles([[939, 207, 2], [949, 207, 2], [944, 212, 2.500]], '#222')}<path d="M934 224h20l-10 6z" fill="#d7263d"/></g>
    ${floor}
    <ellipse cx="640" cy="742" rx="330" ry="46" fill="#8f1a30"/><ellipse cx="640" cy="742" rx="300" ry="38" fill="none" stroke="#ffd34e" stroke-width="5" stroke-dasharray="12 10"/>
    <ellipse cx="1040" cy="690" rx="120" ry="14" fill="#000" opacity=".25"/><rect x="1020" y="626" width="40" height="62" fill="#6b3f1f"/>${tree}
    <circle cx="1040" cy="248" r="70" fill="url(#g-warm)" class="bulb"/><path d="M1040 200l15 32 35 4-26 23 8 35-32-18-32 18 8-35-26-23 35-4z" fill="url(#g-gold)" stroke="#c98a12" stroke-width="2"/>
    ${box(950, 660, 70, 60, '#d7263d', '#ffd34e')}${box(1104, 676, 58, 54, '#3f7fd6', '#fff')}${box(1016, 702, 62, 48, '#8e5bd0', '#57d98b')}
    ${box(40, 690, 74, 68, '#2e9e6b', '#ff5964')}${box(122, 722, 52, 42, '#ffb02e', '#d7263d')}
    <g transform="translate(220 545)">${reindeer()}</g>
    <circle cx="255" cy="620" r="360" fill="url(#g-warm)" class="glow-light"/>
    <rect width="1200" height="800" fill="url(#g-vignette)"/>
    ${garland}
  </svg>`;
  }
  function row5(colors) {
    return colors.map((c, i) => `<rect x="${830 + i * 16}" y="${206 + (i % 3) * 7}" width="14" height="${49 - (i % 3) * 7}" rx="2" fill="${c}"/><rect x="${830 + i * 16}" y="${216 + (i % 3) * 7}" width="14" height="4" fill="#ffd34e"/>`).join('');
  }

  // Drawn around (0,0) in screen pixels, facing right.
  const deer = (x, nose) => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="-4" rx="13" ry="7" fill="url(#g-deer)"/><path d="M8-6l5-9 6 3-5 10z" fill="#a86c3c"/><ellipse cx="17" cy="-15" rx="7" ry="5" fill="url(#g-deer)"/><circle cx="24" cy="-14" r="2.600" fill="${nose}"/><circle cx="18" cy="-17" r="1" fill="#222"/>
    <path d="M14-20l-4-9m1 5l-5-1m11 5l3-10m-1 5l5-2" stroke="#6b3f1f" stroke-width="1.800" fill="none"/><path class="legs" d="M-8 1l-7 8M-3 2l-1 10M6 1l7 8M9-1l9 6" stroke="#84512a" stroke-width="2.500" fill="none"/><path d="M8-10l6 4" stroke="#d7263d" stroke-width="3"/></g>`;
  const sleigh = () => `<g stroke-linecap="round" transform="scale(1.250)">
    <path d="M-14-6Q20-16 78-10" stroke="#7c4a25" stroke-width="1.500" fill="none"/>
    <circle cx="-42" cy="-18" r="10" fill="url(#g-sack)"/><g transform="translate(-52 -36) scale(.28)">${box(0, 0, 36, 34, '#2e9e6b', '#ffd34e')}${box(42, -4, 34, 36, '#3f7fd6', '#fff')}</g>
    <path d="M-28-6q-2-16 9-16t10 16z" fill="url(#g-coat)"/><circle cx="-19" cy="-25" r="7" fill="url(#g-skin)"/><path d="M-26-22q7 14 14 0-7 4-14 0z" fill="#fff"/><path d="M-27-28q4-13 16-8 4 2 4 9-10-4-20-1z" fill="url(#g-coat)"/><circle cx="-6" cy="-26" r="2.500" fill="#fff"/><path d="M-27-27q8-4 16-1" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M-60-16c4 18 8 20 26 20h20c10 0 10-14 8-20-10 6-40 10-54 0z" fill="url(#g-coat)"/><path d="M-59-15q24 12 52 1" stroke="url(#g-gold)" stroke-width="3" fill="none"/>
    <path d="M-58 12h46q14 0 14-10M-48 4v8M-22 4v8" stroke="#ffd34e" stroke-width="3" fill="none"/>
    ${deer(22, '#4a2a14')}${deer(60, '#ff3b3b')}
    ${circles([[-70, 2, 2.500], [-80, -8, 2], [-88, 6, 1.500], [-76, 12, 1.500], [-96, -2, 1.200]], '#ffe27a')}</g>`;

  const gift = () => `<g transform="translate(0 -2) scale(.55)">${box(-22, -38, 44, 38, '#d7263d', '#ffd34e')}</g>`;

  const seaLife = {
    whale: '<path d="M-34 4q0-22 30-22 26 0 30 18 8 0 10-12 4-6 10-4-2 6 2 10-2 14-18 18-10 10-34 8-30 0-30-16z" fill="#5a86c8"/><path d="M-32 8q20 14 50 8-12 6-26 5-18 0-24-13z" fill="#dcebff"/><circle cx="-20" cy="-2" r="2.500" fill="#1d2b50"/><path d="M-8-20q-8-10-14-6M-8-20q4-12 12-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    boat: '<path d="M-28 8h54l-10 16h-34z" fill="#c9513f"/><path d="M-2-34v40h-24z" fill="#fff"/><path d="M4-26v32h20z" fill="#ffe9b8"/><path d="M0-38v46" stroke="#7c4a25" stroke-width="3"/><path d="M-36 26q9-6 18 0t18 0 18 0 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    fish: '<path d="M-20 0q16-16 34 0l12-9v18L14 0q-18 16-34 0z" fill="#ff9f6b"/><circle cx="-10" cy="-2" r="2" fill="#1d2b50"/><path d="M0-7q5 7 0 14" stroke="#fff" stroke-width="2.500" fill="none"/>',
  };
  const compass = () => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="40" fill="#fffdf3" stroke="url(#g-gold)" stroke-width="7"/><path d="M0-32L8 0H-8z" fill="#d7263d"/><path d="M0 32L8 0H-8z" fill="#4b5a86"/><path d="M-26 0L0-5V5zM26 0L0-5V5z" fill="#b9c4dd"/><circle r="4" fill="url(#g-gold)"/></svg>`;

  // A framed postcard for a destination city.
  const postcard = city => `<svg class="postcard" viewBox="0 0 240 150" aria-hidden="true">${window.LANDMARKS[city.art]}</svg>`;

  window.Art = { defs, santa, elf, scene, sleigh, gift, seaLife, compass, postcard };
})();
