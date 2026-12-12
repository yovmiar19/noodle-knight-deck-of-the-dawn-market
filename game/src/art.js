// Hand-drawn inline SVG characters and layered act scenery. No image files, no network.
const SKIN = {
  dumpling: ['#fff3d6', '#e8b25c'], chili: ['#ff5a3c', '#c63a2e'], slime: ['#8fe8a8', '#2e9e5b'],
  crab: ['#ff9d6b', '#e05a2b'], leek: ['#b8f0a0', '#3d9e4d'], mushroom: ['#ffe3c2', '#c63a2e'],
  golem: ['#9db4c8', '#54687c'], baron: ['#c9a7f2', '#7b3fa0'], egg: ['#fff8e6', '#ff8a3c'],
  meatball: ['#b06a3f', '#7a3f1d'], serpent: ['#a8c8e8', '#5468a8'], pepperknight: ['#7dd87d', '#2e7c3e'],
  lobster: ['#ff7b6b', '#b02a2a'], furnace: ['#8a8a9e', '#3f3f52'], queen: ['#ffb27d', '#c63a2e'],
  gargoyle: ['#ffd9ec', '#b06a9e'], mochi: ['#f2e8ff', '#8a6ac8'], cake: ['#ff9db8', '#a52a4e'],
  sommelier: ['#7a2a3f', '#3f1420'], maw: ['#5e2b80', '#2a1240'], merchant: ['#ffd98f', '#b96a00'],
};

function face(angry) {
  const brow = angry
    ? '<path d="M70 88 L92 98 M130 88 L108 98" stroke="#33231a" stroke-width="6" stroke-linecap="round"/>'
    : '';
  return `${brow}
    <circle cx="82" cy="108" r="11" fill="#fff"/><circle cx="118" cy="108" r="11" fill="#fff"/>
    <circle cx="84" cy="110" r="5.5" fill="#33231a"/><circle cx="116" cy="110" r="5.5" fill="#33231a"/>
    <circle cx="86" cy="107" r="2" fill="#fff"/><circle cx="118" cy="107" r="2" fill="#fff"/>
    <ellipse cx="62" cy="128" rx="11" ry="7" fill="#ff9db8" opacity=".75"/>
    <ellipse cx="138" cy="128" rx="11" ry="7" fill="#ff9db8" opacity=".75"/>`;
}

function accessory(kind, main, dark) {
  switch (kind) {
    case 'dumpling': return `<path d="M55 62 Q70 34 85 58 Q100 30 115 58 Q130 34 145 62 Q100 44 55 62Z" fill="#fffdf4" stroke="${dark}" stroke-width="4"/>
      <path d="M78 138 Q100 152 122 138" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'chili': return `<path d="M100 52 Q104 26 128 20 Q112 40 116 54Z" fill="#2e9e5b"/>
      <path d="M78 140 Q100 128 122 140" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M84 136 L90 148 L96 136 L104 148 L110 136 L116 148" fill="#fff"/>`;
    case 'slime': return `<ellipse cx="78" cy="72" rx="20" ry="10" fill="#fff" opacity=".55"/>
      <circle cx="100" cy="140" r="9" fill="#33231a"/>`;
    case 'crab': return `<circle cx="26" cy="96" r="26" fill="${main}" stroke="${dark}" stroke-width="5"/>
      <circle cx="174" cy="96" r="26" fill="${main}" stroke="${dark}" stroke-width="5"/>
      <path d="M26 78 L40 96 L26 114 M174 78 L160 96 L174 114" stroke="${dark}" stroke-width="5" fill="none"/>
      <path d="M80 142 Q100 132 120 142" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'leek': return `<path d="M84 58 Q66 14 44 8 Q70 44 72 64Z M100 54 Q100 8 118 2 Q112 42 114 60Z M116 58 Q136 16 156 12 Q130 46 128 64Z" fill="#3d9e4d"/>
      <path d="M84 140 Q100 150 116 140" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'mushroom': return `<path d="M28 84 Q100 6 172 84 Q100 62 28 84Z" fill="${dark}"/>
      <circle cx="66" cy="52" r="12" fill="#fff"/><circle cx="118" cy="38" r="15" fill="#fff"/><circle cx="146" cy="64" r="9" fill="#fff"/>
      <path d="M84 142 Q100 150 116 142" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'golem': case 'furnace': return `<rect x="52" y="34" width="96" height="26" rx="10" fill="${dark}"/>
      <circle cx="100" cy="146" r="17" fill="#ff8a3c"/><circle cx="100" cy="146" r="9" fill="#ffd75e"/>
      <rect x="8" y="104" width="34" height="52" rx="14" fill="${main}" stroke="${dark}" stroke-width="5"/>
      <rect x="158" y="104" width="34" height="52" rx="14" fill="${main}" stroke="${dark}" stroke-width="5"/>
      <path d="M80 132 L120 132" stroke="#33231a" stroke-width="6" stroke-linecap="round"/>`;
    case 'baron': case 'sommelier': return `<rect x="62" y="8" width="76" height="52" rx="8" fill="#33231a"/>
      <rect x="46" y="54" width="108" height="13" rx="6" fill="#33231a"/><rect x="62" y="44" width="76" height="12" fill="#ffd75e"/>
      <path d="M76 146 Q100 134 124 146" stroke="#33231a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="158" cy="138" r="17" fill="#c63a2e" opacity=".85"/><path d="M158 122 L158 104" stroke="#8a5a2b" stroke-width="5"/>`;
    case 'egg': return `<path d="M52 96 Q70 76 88 94 Q104 74 122 92 Q138 76 150 94 L150 66 Q100 40 52 66Z" fill="#ff8a3c"/>
      <circle cx="100" cy="142" r="10" fill="#33231a"/>`;
    case 'meatball': return `<circle cx="66" cy="66" r="9" fill="${dark}"/><circle cx="132" cy="58" r="11" fill="${dark}"/>
      <circle cx="150" cy="118" r="8" fill="${dark}"/><path d="M72 138 Q100 156 128 138" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'serpent': return `<path d="M58 62 Q40 30 66 22 Q60 46 74 58Z M142 62 Q160 30 134 22 Q140 46 126 58Z" fill="${dark}"/>
      <path d="M100 140 L100 158 M100 158 L90 168 M100 158 L110 168" stroke="#ff5a7d" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'pepperknight': return `<path d="M100 52 Q106 22 132 16 Q114 38 118 54Z" fill="#2e7c3e"/>
      <path d="M150 84 L186 52 L192 92 L162 118Z" fill="#d8e4ee" stroke="#8a9db0" stroke-width="4"/>
      <path d="M80 142 Q100 132 120 142" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'lobster': return `<circle cx="22" cy="84" r="28" fill="${main}" stroke="${dark}" stroke-width="5"/>
      <circle cx="178" cy="84" r="28" fill="${main}" stroke="${dark}" stroke-width="5"/>
      <path d="M84 58 Q60 22 38 20 M116 58 Q140 22 162 20" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M80 142 Q100 132 120 142" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'queen': return `<path d="M58 56 L70 18 L92 44 L104 12 L118 44 L138 18 L146 56Z" fill="#ffd75e" stroke="#b96a00" stroke-width="4"/>
      <circle cx="104" cy="34" r="7" fill="#ff5a7d"/>
      <path d="M78 140 Q100 152 122 140" stroke="#a52a1e" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'gargoyle': return `<path d="M40 84 Q2 60 8 22 Q42 40 54 70Z M160 84 Q198 60 192 22 Q158 40 146 70Z" fill="${dark}"/>
      <path d="M66 58 L58 30 L84 48 M134 58 L142 30 L116 48" fill="${dark}"/>
      <path d="M82 140 L90 152 L98 140 L106 152 L114 140" fill="#fff"/>`;
    case 'mochi': return `<circle cx="100" cy="44" r="17" fill="#ffd9ec"/><circle cx="100" cy="44" r="8" fill="#ff9db8"/>
      <ellipse cx="100" cy="142" rx="13" ry="8" fill="#33231a"/>`;
    case 'cake': return `<path d="M48 66 Q100 40 152 66 L152 84 Q100 62 48 84Z" fill="#fff"/>
      <circle cx="100" cy="42" r="14" fill="#c63a2e"/><path d="M100 30 Q108 16 120 14" stroke="#2e7c3e" stroke-width="5" fill="none"/>
      <path d="M80 142 Q100 132 120 142" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'maw': return `<path d="M40 62 Q100 26 160 62 L160 80 Q100 52 40 80Z" fill="#ffd75e"/>
      <circle cx="100" cy="52" r="10" fill="#ff5a7d"/>
      <ellipse cx="100" cy="140" rx="42" ry="26" fill="#2a0a18"/>
      <path d="M64 124 L72 140 L80 124 L90 140 L100 124 L110 140 L120 124 L128 140 L136 124" fill="#fff"/>
      <path d="M70 158 L78 146 L88 158 L100 146 L112 158 L122 146 L130 158" fill="#fff"/>`;
    case 'merchant': return `<path d="M46 70 Q100 22 154 70 L154 84 Q100 58 46 84Z" fill="#c63a2e"/>
      <circle cx="100" cy="40" r="11" fill="#ffd75e"/>
      <path d="M74 140 Q100 158 126 140" stroke="#33231a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="160" cy="130" r="19" fill="#ffd75e" stroke="#b96a00" stroke-width="5"/>
      <text x="160" y="138" text-anchor="middle" font-size="19" font-weight="900" fill="#8a4d00">G</text>`;
    default: return `<path d="M82 140 Q100 152 118 140" stroke="#33231a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
}

export function enemyArt(kind, size = 200) {
  const [main, dark] = SKIN[kind] || SKIN.dumpling;
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="100" cy="184" rx="62" ry="12" fill="rgba(90,45,0,.28)"/>
    <path d="M100 44 C142 44 166 82 166 122 C166 162 138 184 100 184 C62 184 34 162 34 122 C34 82 58 44 100 44Z"
      fill="${main}" stroke="${dark}" stroke-width="6"/>
    <ellipse cx="72" cy="76" rx="24" ry="13" fill="#fff" opacity=".4" transform="rotate(-24 72 76)"/>
    ${face(kind !== 'merchant')}
    ${accessory(kind, main, dark)}
  </svg>`;
}

export function heroArt(size = 252) {
  return `<svg viewBox="0 0 260 260" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="130" cy="242" rx="82" ry="14" fill="rgba(90,45,0,.3)"/>
    <path d="M70 128 Q30 190 44 238 Q86 218 96 176Z" fill="#c63a2e"/>
    <path d="M88 150 Q130 132 172 150 L182 232 Q130 248 78 232Z" fill="#fffaf0" stroke="#d8b98a" stroke-width="5"/>
    <path d="M88 150 L172 150 L176 182 L84 182Z" fill="#17a8c8"/>
    <rect x="84" y="196" width="92" height="15" rx="7" fill="#b96a00"/>
    <circle cx="130" cy="203" r="11" fill="#ffd75e" stroke="#b96a00" stroke-width="4"/>
    <circle cx="130" cy="104" r="52" fill="#ffd9b0" stroke="#d89a5c" stroke-width="5"/>
    <path d="M82 78 Q62 34 96 30 Q104 8 130 16 Q156 8 164 30 Q198 34 178 78 Q130 62 82 78Z"
      fill="#fff" stroke="#d8c8b0" stroke-width="5"/>
    <rect x="84" y="70" width="92" height="17" rx="8" fill="#fff" stroke="#d8c8b0" stroke-width="4"/>
    <circle cx="112" cy="108" r="6.5" fill="#33231a"/><circle cx="148" cy="108" r="6.5" fill="#33231a"/>
    <circle cx="114" cy="106" r="2.2" fill="#fff"/><circle cx="150" cy="106" r="2.2" fill="#fff"/>
    <path d="M100 96 Q112 90 122 96 M138 96 Q148 90 160 96" stroke="#33231a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M112 130 Q130 144 148 130" stroke="#a52a1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="94" cy="124" rx="11" ry="7" fill="#ff9db8" opacity=".8"/>
    <ellipse cx="166" cy="124" rx="11" ry="7" fill="#ff9db8" opacity=".8"/>
    <path d="M92 146 Q130 164 168 146 L160 168 Q130 180 100 168Z" fill="#ff5a3c"/>
    <g transform="rotate(24 196 150)">
      <rect x="190" y="96" width="11" height="86" rx="5" fill="#8a5a2b"/>
      <ellipse cx="195" cy="84" rx="24" ry="19" fill="#d8e4ee" stroke="#8a9db0" stroke-width="5"/>
      <ellipse cx="195" cy="82" rx="15" ry="11" fill="#ffb27d"/>
    </g>
    <circle cx="52" cy="182" r="42" fill="#54687c" stroke="#33231a" stroke-width="6"/>
    <circle cx="52" cy="182" r="31" fill="#8aa4b8"/>
    <circle cx="52" cy="182" r="13" fill="#ffd75e" stroke="#b96a00" stroke-width="4"/>
    <path d="M28 162 Q52 148 76 162" stroke="#fff" stroke-width="6" fill="none" opacity=".65" stroke-linecap="round"/>
  </svg>`;
}

// Layered scenery per act: sky, sun/moon, far silhouettes, stalls/rocks, lantern strings, ground.
export function sceneArt(act, mode) {
  const skies = {
    1: ['#6fdcf2', '#b8f3e2', '#ffe9b8'], 2: ['#ffd98f', '#ffb27d', '#ff9d7d'], 3: ['#7d9fe8', '#c9a7f2', '#ffd9ec'],
  };
  const [a, b, c] = mode === 'map' ? skies[1] : (skies[act] || skies[1]);
  const orb = act === 3
    ? '<circle cx="1090" cy="104" r="52" fill="#fff8e6"/><circle cx="1066" cy="90" r="44" fill="#7d9fe8" opacity=".55"/>'
    : '<circle cx="1090" cy="104" r="58" fill="#fff3b8"/><circle cx="1090" cy="104" r="44" fill="#ffd75e"/>';
  const far = mode === 'map'
    ? `<path d="M0 470 L200 380 L420 470 L640 370 L880 470 L1080 385 L1280 470 L1280 720 L0 720Z" fill="#3ec6a8" opacity=".38"/>
       <path d="M0 540 Q340 470 700 528 Q1020 578 1280 522 L1280 720 L0 720Z" fill="#57c98a" opacity=".5"/>`
    : act === 1
    ? `<path d="M0 430 L140 330 L300 430 L470 310 L650 430 L830 320 L1010 430 L1160 340 L1280 430 L1280 720 L0 720Z" fill="#3ec6a8" opacity=".5"/>
       ${[90, 330, 580, 860, 1120].map((x) => `<g><rect x="${x}" y="392" width="150" height="96" fill="#a86a3f"/>
         <path d="M${x - 16} 396 L${x + 75} 340 L${x + 166} 396Z" fill="#ff5a3c"/>
         <path d="M${x - 16} 396 L${x + 30} 366 L${x + 75} 396 L${x + 120} 366 L${x + 166} 396" fill="#fff3cf"/></g>`).join('')}`
    : act === 2
    ? `<path d="M470 480 L640 215 L810 480Z" fill="#c47a5c" opacity=".85"/><path d="M592 282 L640 215 L690 282 Q640 260 592 282Z" fill="#fff3cf"/>
       <path d="M626 252 Q640 340 624 480 L656 480 Q646 340 656 256Z" fill="#ff7b3f" opacity=".9"/>
       <path d="M0 480 L220 380 L420 480 L900 480 L1080 390 L1280 480 L1280 720 L0 720Z" fill="#a85a44" opacity=".65"/>`
    : `<path d="M0 470 L180 350 L360 470 L560 330 L760 470 L960 350 L1280 470 L1280 720 L0 720Z" fill="#5e4a8a" opacity=".55"/>
       ${[140, 470, 800, 1100].map((x) => `<g><rect x="${x}" y="360" width="26" height="150" fill="#7b5aa8"/>
         <path d="M${x - 34} 366 L${x + 13} 306 L${x + 60} 366Z" fill="#ffd75e"/></g>`).join('')}
       ${Array.from({ length: 42 }, (_, i) => `<circle cx="${(i * 173) % 1280}" cy="${30 + ((i * 67) % 240)}" r="${2 + (i % 3)}" fill="#fff" opacity=".9"/>`).join('')}`;
  const lanterns = [0].map((row) => {
    const y = 44 + row * 54;
    const cols = ['#ff5a3c', '#ffd75e', '#3ec6c6', '#ff9db8', '#8fe8a8'];
    return `<path d="M-20 ${y} Q640 ${y + 74} 1300 ${y}" stroke="rgba(90,45,0,.55)" stroke-width="3" fill="none"/>` +
      Array.from({ length: 13 }, (_, i) => {
        const x = 30 + i * 102;
        const ly = y + 8 + Math.sin((x / 1280) * Math.PI) * 34;
        return `<g><line x1="${x}" y1="${ly - 12}" x2="${x}" y2="${ly}" stroke="rgba(90,45,0,.6)" stroke-width="3"/>
          <ellipse cx="${x}" cy="${ly + 15}" rx="17" ry="15" fill="${cols[(i + row) % 5]}" stroke="rgba(120,60,0,.5)" stroke-width="2"/>
          <ellipse cx="${x - 5}" cy="${ly + 9}" rx="5" ry="7" fill="#fff" opacity=".55"/></g>`;
      }).join('');
  }).join('');
  const ground = mode === 'map'
    ? '<path d="M0 560 Q320 500 640 552 Q960 604 1280 548 L1280 720 L0 720Z" fill="#7dd87d"/><path d="M0 616 Q400 566 1280 622 L1280 720 L0 720Z" fill="#4db86a"/>'
    : '<path d="M0 512 Q360 462 720 506 Q1040 544 1280 500 L1280 720 L0 720Z" fill="#f2c078"/><path d="M0 586 Q440 540 1280 596 L1280 720 L0 720Z" fill="#e09a52"/>';
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
    </linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sky)"/>${orb}
    <g fill="#fff" opacity=".88">
      <ellipse cx="210" cy="110" rx="92" ry="30"/><ellipse cx="272" cy="92" rx="62" ry="26"/>
      <ellipse cx="760" cy="76" rx="80" ry="24"/><ellipse cx="816" cy="60" rx="52" ry="20"/>
    </g>
    ${far}${ground}${lanterns}
  </svg>`;
}
