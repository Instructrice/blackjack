// Peinture des cartes en SVG (1000 x 1400). Sert à fabriquer cartes.webp ; le jeu n'en a pas besoin.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const j = a => (rnd() - .5) * 2 * a;
const f = n => +n.toFixed(1);

const SUIT = {
  s: { name: 'pique', c: '#17151a', d: 'M50 3C44 20 6 40 6 64C6 78 17 85 28 85C36 85 43 81 47 75C46 85 42 92 34 97L66 97C58 92 54 85 53 75C57 81 64 85 72 85C83 85 94 78 94 64C94 40 56 20 50 3Z' },
  h: { name: 'cœur', c: '#c1121f', d: 'M50 95C20 68 5 50 5 31C5 15 17 6 29 6C39 6 47 12 50 21C53 12 61 6 71 6C83 6 95 15 95 31C95 50 80 68 50 95Z' },
  c: { name: 'trèfle', c: '#17151a', d: 'M50 4A21 21 0 0 1 67 37A21 21 0 1 1 55 72C56 82 60 91 68 97L32 97C40 91 44 82 45 72A21 21 0 1 1 33 37A21 21 0 0 1 50 4Z' },
  d: { name: 'carreau', c: '#c1121f', d: 'M50 1C60 21 73 38 90 50C73 62 60 79 50 99C40 79 27 62 10 50C27 38 40 21 50 1Z' }
};
const pip = (s, x, y, w, flip, fill) => `<path d="${SUIT[s].d}" fill="${fill || SUIT[s].c}" transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${w / 100}) translate(-50 -50)"/>`;

// Mèches : interpolation entre deux courbes guides [x0,y0,x1,y1,x2,y2,x3,y3]
function strands(a, b, n, cols, w = 1, jit = 1) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const t = (i + rnd()) / n, p = a.map((v, k) => f(v + (b[k] - v) * t + j(jit)));
    o += `<path d="M${p[0]} ${p[1]}C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}" stroke="${cols[Math.floor(rnd() * cols.length)]}" stroke-width="${f(w * (.5 + rnd()))}"/>`;
  }
  return `<g fill="none" stroke-linecap="round">${o}</g>`;
}
const mir = g => `<g transform="scale(-1 1)">${g}</g>`;

const HAIR = {
  grey: ['#6d675f', '#8f887d', '#b5aea2', '#d9d3c7', '#efeae0', '#4f4a44'],
  brown: ['#2b170d', '#43261a', '#5d3622', '#7a4a2c', '#9a653d', '#1c0e08'],
  black: ['#0e0b0d', '#1b1618', '#2b2326', '#40353a', '#594a50', '#070506'],
  blond: ['#7a5220', '#a0722f', '#c39445', '#dcb465', '#f0d391', '#5c3b14'],
  red: ['#4f1c0b', '#7a2e12', '#9d431b', '#bd5f2a', '#d98548', '#371206']
};
const LOOK = {
  Rs: { hair: 'grey', a: ['#1d3a78', '#0c1c42', '#4a6fbd'], b: ['#8f1a22', '#4d0a10', '#cf4a4c'], eye: '#4b7391', look: -.7, gem: '#b3121f' },
  Rh: { hair: 'brown', a: ['#a5141f', '#560810', '#e04a4c'], b: ['#1c3566', '#0b1836', '#4c6fb0'], eye: '#5b3a1f', look: .7, gem: '#1d4fa8' },
  Rc: { hair: 'black', a: ['#17573f', '#07291d', '#3f9470'], b: ['#8f1a22', '#4d0a10', '#cf4a4c'], eye: '#3b2616', look: .2, gem: '#b3121f' },
  Rd: { hair: 'red', a: ['#54205f', '#280b30', '#8d4d9b'], b: ['#a97516', '#5d3b05', '#e2b04a'], eye: '#4d7a55', look: -.2, gem: '#0f7a55' },
  Ds: { hair: 'black', a: ['#1d3a78', '#0c1c42', '#4a6fbd'], b: ['#8f1a22', '#4d0a10', '#cf4a4c'], eye: '#3f6d8e', look: .7, gem: '#b3121f' },
  Dh: { hair: 'blond', a: ['#a5141f', '#560810', '#e04a4c'], b: ['#1c3566', '#0b1836', '#4c6fb0'], eye: '#4a7fae', look: -.6, gem: '#1d4fa8' },
  Dc: { hair: 'red', a: ['#17573f', '#07291d', '#3f9470'], b: ['#8f1a22', '#4d0a10', '#cf4a4c'], eye: '#4d7a55', look: -.2, gem: '#b3121f' },
  Dd: { hair: 'brown', a: ['#54205f', '#280b30', '#8d4d9b'], b: ['#a97516', '#5d3b05', '#e2b04a'], eye: '#5b3a1f', look: .4, gem: '#0f7a55' },
  Vs: { hair: 'brown', a: ['#1d3a78', '#0c1c42', '#4a6fbd'], b: ['#8f1a22', '#4d0a10', '#cf4a4c'], eye: '#3f6d8e', look: -.7, gem: '#b3121f', mou: 1 },
  Vh: { hair: 'blond', a: ['#a5141f', '#560810', '#e04a4c'], b: ['#1c3566', '#0b1836', '#4c6fb0'], eye: '#4a7fae', look: .6, gem: '#1d4fa8' },
  Vc: { hair: 'black', a: ['#17573f', '#07291d', '#3f9470'], b: ['#8f1a22', '#4d0a10', '#cf4a4c'], eye: '#3b2616', look: .3, gem: '#b3121f', mou: 1 },
  Vd: { hair: 'red', a: ['#54205f', '#280b30', '#8d4d9b'], b: ['#a97516', '#5d3b05', '#e2b04a'], eye: '#4d7a55', look: -.4, gem: '#0f7a55' }
};

const gem = (x, y, r, c) => `<ellipse cx="${x}" cy="${y}" rx="${f(r * 1.25)}" ry="${f(r * 1.25)}" fill="url(#goldD)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${f(y + r * .25)}" r="${f(r * .6)}" fill="#fff" opacity=".18"/><ellipse cx="${f(x - r * .3)}" cy="${f(y - r * .4)}" rx="${f(r * .32)}" ry="${f(r * .2)}" fill="#fff" opacity=".9"/>`;
const pearl = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#pearl)"/>`;

function face(rank, L) {
  const q = rank === 'D', k = rank === 'R', H = HAIR[L.hair];
  const shape = q ? 'M-18.5-14C-19.5 0-17.5 11-11.500 21C-7 28.500-3.500 31.500 0 31.500C3.500 31.500 7 28.500 11.500 21C17.500 11 19.500 0 18.500-14C17-32-17-32-18.500-14Z'
    : 'M-20-14C-21 1-19.500 12-15 21.500C-10 29.500-5 33 0 33C5 33 10 29.500 15 21.500C19.500 12 21 1 20-14C19-32-19-32-20-14Z';
  const ey = -3, ex = 8.8;
  const eye = s => {
    const w = q ? 5.700 : 5.100, up = q ? 4.700 : 3.700, x = s * ex, ix = f(x + L.look * 1.4);
    const alm = `M${f(x - w)} ${ey + .5}Q${f(x - w * .3)} ${ey - up} ${f(x + w * .35)} ${ey - up * .75}Q${f(x + w * .8)} ${ey - 1.8} ${f(x + w)} ${ey + .2}Q${f(x + w * .2)} ${ey + 3} ${f(x - w)} ${ey + .5}Z`;
    const id = `e${rank}${L.hair}${s > 0 ? 1 : 0}${Math.round(L.look * 10) + 20}`;
    return `<ellipse cx="${x}" cy="${ey - 2}" rx="8" ry="5.500" fill="#7a4527" opacity="${q ? .28 : .38}" filter="url(#l2)"/>
      <clipPath id="${id}"><path d="${alm}"/></clipPath><g clip-path="url(#${id})"><path d="${alm}" fill="#f4ece4"/><circle cx="${ix}" cy="${ey - .5}" r="${q ? 2.900 : 2.600}" fill="${L.eye}"/><circle cx="${ix}" cy="${ey - .5}" r="${q ? 2.900 : 2.600}" fill="none" stroke="#140c08" stroke-width=".7" opacity=".75"/><circle cx="${ix}" cy="${ey - .5}" r="1.250" fill="#0a0605"/><path d="M${x - 7} ${ey - 4.500}h14v2.600q-7-1.800-14 1z" fill="#2a130a" opacity=".45" filter="url(#l05)"/><circle cx="${f(ix - .9)}" cy="${ey - 1.500}" r=".65" fill="#fff"/></g>
      <path d="M${f(x - w)} ${ey + .5}Q${f(x - w * .3)} ${ey - up} ${f(x + w * .35)} ${ey - up * .75}Q${f(x + w * .8)} ${ey - 1.8} ${f(x + w)} ${ey + .2}" fill="none" stroke="#1f0f08" stroke-width="${q ? 1.300 : 1}" stroke-linecap="round"/>
      ${q ? `<path d="M${f(x + s * w)} ${ey + .2}l${s * 2} -1.700" stroke="#1f0f08" stroke-width="1" stroke-linecap="round"/>` : ''}
      <path d="M${f(x - w + .5)} ${ey - 2.200}Q${x} ${ey - up - 2.300} ${f(x + w - .3)} ${ey - 2.200}" fill="none" stroke="#7a4527" stroke-width=".6" opacity=".8"/>
      <path d="M${f(x - w + 1)} ${ey + 2}Q${x} ${ey + 4.200} ${f(x + w - .5)} ${ey + 1.600}" fill="none" stroke="#a86a45" stroke-width=".55" opacity=".8"/>`;
  };
  const brow = strands([3.2, -8.500, 7, -11.500, 11, -12, 15.500, -8.800], [3.500, -6.800, 7, -9, 11, -9.500, 15.500, -8.200], q ? 14 : 30, k ? H.slice(0, 4) : H.slice(0, 3), q ? .5 : .8, .3);
  let o = `<path d="${shape}" fill="url(#skin)"/><clipPath id="fc${rank}"><path d="${shape}"/></clipPath><g clip-path="url(#fc${rank})">
    <path d="M24-34V40H-2C10 30 15 14 13-4C12-14 14-24 24-34Z" fill="#8d4a28" opacity=".5" filter="url(#l3)"/>
    <path d="M-24-34V36H-8C-16 24-19 8-18-6Z" fill="#a35f39" opacity=".35" filter="url(#l2)"/>
    <ellipse cx="0" cy="-26" rx="22" ry="7" fill="#7a3f20" opacity=".55" filter="url(#l2)"/>
    <ellipse cx="-4" cy="-15" rx="9" ry="4.500" fill="#fff3e2" opacity=".6" filter="url(#l2)"/>
    <ellipse cx="-11" cy="8" rx="6" ry="4.500" fill="${q ? '#e0605a' : '#d07a55'}" opacity="${q ? .45 : .35}" filter="url(#l2)"/><ellipse cx="11" cy="8" rx="5" ry="4.500" fill="${q ? '#cf4a46' : '#b75d3c'}" opacity="${q ? .42 : .35}" filter="url(#l2)"/>
    <ellipse cx="-10" cy="4" rx="4" ry="2" fill="#fff3e2" opacity=".55" filter="url(#l1)"/>
    <ellipse cx="0" cy="25" rx="7" ry="2" fill="#8d4a28" opacity=".45" filter="url(#l1)"/><ellipse cx="-1.500" cy="28.500" rx="4" ry="2" fill="#fff3e2" opacity=".5" filter="url(#l1)"/></g>`;
  // Nez
  o += `<path d="M2-6C2.500 1 5.500 6 5.200 10C4 12.800 0 12.500-2 12.200C2 9 1 0 2-6Z" fill="#8d4a28" opacity=".5" filter="url(#l1)"/><path d="M-.8-7C-.6 0-1 5-.9 8" stroke="#fff6ea" stroke-width="1.700" opacity=".75" fill="none" filter="url(#l05)" stroke-linecap="round"/><circle cx="-.7" cy="9" r="1.200" fill="#fff" opacity=".6" filter="url(#l05)"/>
    <path d="M-4.600 10.500C-5 8.500-3.800 7.800-3.200 8.200M4.700 10.500C5.200 8.500 4 7.600 3.300 8.200" stroke="#8d4a28" stroke-width=".6" fill="none"/><path d="M-4.300 10.900Q-2.700 9.800-1.400 11.500Q0 12.600 1.500 11.500Q2.800 9.800 4.500 10.900" stroke="#5a2512" stroke-width=".85" fill="none" stroke-linecap="round"/>`;
  o += eye(-1) + eye(1) + brow + mir(brow);
  // Bouche
  const lip = q ? ['#b3202c', '#d9474c'] : ['#9b4a3c', '#bb6a58'], my = 17.5, mw = q ? 6.200 : 6.600, th = q ? 1.25 : .9;
  o += `<path d="M${-mw} ${my}C-4 ${my - 1.8 * th}-1.800 ${my - 2.6 * th} 0 ${my - 1.6 * th}C1.800 ${my - 2.6 * th} 4 ${my - 1.8 * th} ${mw} ${my}C3 ${my + .5}-3 ${my + .5} ${-mw} ${my}Z" fill="${lip[0]}"/><path d="M${-mw} ${my}C-3 ${my + .5} 3 ${my + .5} ${mw} ${my}C3.500 ${my + 4 * th}-3.500 ${my + 4 * th} ${-mw} ${my}Z" fill="${lip[1]}"/><path d="M${-mw - .4} ${my - .2}Q-2 ${my + .7} 0 ${my + .1}Q2 ${my + .7} ${mw + .4} ${my - .2}" stroke="#4a1410" stroke-width=".7" fill="none" stroke-linecap="round"/><ellipse cx="-1.300" cy="${my + 1.8 * th}" rx="2" ry=".6" fill="#fff" opacity=".5" filter="url(#l05)"/>`;
  if (k) {
    o += `<g fill="none" stroke="#8d4a28" stroke-width=".5" opacity=".6"><path d="M-9-17Q0-19 9-17M-7-14.500Q0-16 7-14.500M-1.500-8v-3M1.500-8v-3M-15 1.500l-3 1.500M15 1.500l3 1.500"/></g>`;
    // Barbe puis moustache
    const side = strands([-20, -6, -22, 14, -20, 34, -9, 47], [-7, 22, -8, 30, -5, 40, -1, 52], 120, H, 1, 1.200);
    o += `<path d="M-20.500-4C-23 18-20 38-9 47Q0 55 9 47C20 38 23 18 20.500-4C17 8 14 15 8 15.500Q0 13-8 15.500C-14 15-17 8-20.500-4ZM-6 17.500Q0 16 6 17.500Q4 22 0 22Q-4 22-6 17.500Z" fill="${H[1]}" fill-rule="evenodd"/>${side}${mir(side)}`;
    o += strands([-6, 23, -6, 32, -4, 42, -2, 52], [6, 23, 6, 32, 4, 42, 2, 52], 60, H, .9, .8);
  }
  if (k || L.mou) {
    const m = strands([-.5, 13, -5, 12, -10, 14, k ? -15 : -12, k ? 21 : 16], [-.5, 15.500, -5, 16, -9, 18, k ? -13 : -12.500, k ? 23 : 15.200], k ? 46 : 26, H, k ? .9 : .6, .4);
    o += m + mir(m);
  }
  return o;
}

function crown(rank, L) {
  const G = 'url(#gold)', S = '#4a2c05';
  if (rank === 'R') {
    let o = `<path d="M-19-26C-20-44-12-52 0-53C12-52 20-44 19-26Z" fill="${L.a[0]}"/><path d="M-10-27C-12-42-7-50 0-52C7-50 12-42 10-27" fill="none" stroke="${L.a[2]}" stroke-width="2" opacity=".6" filter="url(#l1)"/>`;
    o += `<path d="M-23-24L-28-49L-17.500-38L-12.500-54L-5-39L0-59L5-39L12.500-54L17.500-38L28-49L23-24Q0-33-23-24Z" fill="${G}" stroke="${S}" stroke-width=".8" stroke-linejoin="round"/>`;
    o += `<path d="M-21-28L-25-44M-12-32L-12.500-49M0-34V-54M12-32L12.500-49M21-28L25-44" stroke="#fff2b8" stroke-width=".8" opacity=".7"/>`;
    o += `<path d="M-23.500-22Q0-31.500 23.500-22L24-29Q0-39-24-29Z" fill="url(#goldD)" stroke="${S}" stroke-width=".7"/>`;
    for (let i = -9; i <= 9; i++) o += pearl(i * 2.450, -23.300 - (1 - (i / 9.500) ** 2) * 4.500 + .8, .85);
    o += gem(0, -31.500, 2.500, L.gem) + gem(-11.500, -29.800, 1.900, '#0f7a55') + gem(11.500, -29.800, 1.900, '#0f7a55') + gem(-20, -27.200, 1.300, L.gem) + gem(20, -27.200, 1.300, L.gem);
    return o + [[-28, -50], [-12.5, -55], [0, -60], [12.5, -55], [28, -50]].map(p => pearl(p[0], p[1], 2.300)).join('');
  }
  if (rank === 'D') {
    let o = `<path d="M-19-23C-21-33-17-42-13-46L-9-36L-5-47L0-37L5-47L9-36L13-46C17-42 21-33 19-23Q0-33-19-23Z" fill="${G}" stroke="${S}" stroke-width=".7" stroke-linejoin="round"/><path d="M-19.500-22Q0-32 19.500-22L20-26.500Q0-37-20-26.500Z" fill="url(#goldD)" stroke="${S}" stroke-width=".6"/>`;
    for (let i = -8; i <= 8; i++) o += pearl(i * 2.300, -22.500 - (1 - (i / 8.500) ** 2) * 5, .85);
    o += gem(0, -30.200, 2.200, L.gem) + gem(-9, -28.700, 1.500, L.gem) + gem(9, -28.700, 1.500, L.gem);
    return o + [[-13, -47], [-5, -48], [5, -48], [13, -47]].map(p => pearl(p[0], p[1], 1.900)).join('') + pearl(0, -38, 1.500);
  }
  // Toque du valet et sa plume
  let o = `<path d="M-25-21C-34-34-24-51-2-51C20-52 33-40 25-21Q0-34-25-21Z" fill="url(#va)"/><path d="M-20-28C-24-38-14-47 0-47" stroke="${L.a[2]}" stroke-width="3" fill="none" opacity=".7" filter="url(#l1)"/><path d="M8-48C20-46 27-38 23-26M-6-50C4-44 12-38 14-28M-16-46C-10-40-4-36-2-30" stroke="${L.a[1]}" stroke-width="1.800" fill="none" opacity=".75" filter="url(#l05)"/>`;
  o += `<path d="M-25.500-19Q0-31 25.500-19L25.500-25.500Q0-38-25.500-25.500Z" fill="${G}" stroke="${S}" stroke-width=".7"/>`;
  for (let i = -5; i <= 5; i++) o += `<path d="M${i * 4.4}-${f(23.5 + (1 - (i / 5.6) ** 2) * 6)}l1.500 1.800-1.500 1.800-1.500-1.800z" fill="${L.b[0]}"/>`;
  const p1 = strands([17, -28, 26, -40, 25, -46, 14, -53], [17, -28, 38, -36, 42, -46, 32, -52], 60, ['#fffdf6', '#efe6d4', '#d8cbb2', '#c2b294', '#fff'], 1.200, .8);
  return o + `<path d="M17-28C24-38 24-48 14-53C28-57 42-50 38-41C35-34 26-30 17-28Z" fill="#d8cbb2"/>${p1}<path d="M17-28C28-35 31-45 24-53" stroke="#8a7a5c" stroke-width=".8" fill="none"/>` + gem(17.500, -27.500, 2.600, L.gem);
}

function hairBack(rank, L) {
  const H = HAIR[L.hair];
  const spec = rank === 'D'
    ? ['M0-34C-28-34-31-8-29 18C-28 36-33 50-26 58L26 58C33 50 28 36 29 18C31-8 28-34 0-34Z', [-6, -30, -36, -26, -24, 20, -34, 60], [-14, -24, -20, -4, -14, 28, -12, 58], 130]
    : rank === 'R'
      ? ['M0-32C-26-32-30-8-30 12C-30 26-34 34-28 40L28 40C34 34 30 26 30 12C30-8 26-32 0-32Z', [-18, -26, -32, -10, -28, 20, -36, 38], [-16, -22, -20, -2, -20, 20, -18, 40], 90]
      : ['M0-32C-26-32-29-8-28 12C-28 24-30 32-23 34L23 34C30 32 28 24 28 12C29-8 26-32 0-32Z', [-18, -26, -32, -10, -30, 22, -22, 36], [-16, -22, -20, -4, -22, 20, -15, 30], 90];
  const g = strands(spec[1], spec[2], spec[3], H, 1.300, 1.500);
  return `<path d="${spec[0]}" fill="${H[5]}"/>${g}${mir(g)}`;
}
function hairFront(rank, L) {
  if (rank === 'R') return '';
  const H = HAIR[L.hair];
  const g = rank === 'D'
    ? strands([-1, -28, -14, -27, -21, -14, -20, 6], [-6, -29, -20, -28, -24, -10, -24, 14], 46, H, 1, .5)
    : strands([-2, -29, -12, -26, -19, -20, -20, 2], [-8, -29, -22, -26, -25, -8, -24, 10], 40, H, 1.100, .6);
  return g + mir(g);
}

// Main refermée, vue de face
const hand = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-44-38C-60-20-58 40-40 58L30 62C48 50 50-20 34-40Z" fill="url(#skin2)" stroke="#6b3519" stroke-width="3"/>${[-32, -10, 12, 34].map((yy, i) => `<rect x="-52" y="${yy - 11}" width="${88 - i * 5}" height="24" rx="12" fill="url(#skin2)" stroke="#7a3f20" stroke-width="2.500"/><path d="M-38 ${yy - 5}h${50 - i * 4}" stroke="#fff3e2" stroke-width="5" opacity=".55" stroke-linecap="round" filter="url(#b4)"/><path d="M-46 ${yy - 3}q-3 4 0 8" stroke="#a86a45" stroke-width="2" fill="none"/>`).join('')}<path d="M-20-40C0-58 36-50 40-30C42-18 26-16 18-22C6-28-8-26-20-28Z" fill="url(#skin2)" stroke="#7a3f20" stroke-width="2.500"/></g>`;

function prop(rank, L) {
  if (rank === 'R') return `<path d="M756 130L776 176V560H736V176Z" fill="url(#steel)" stroke="#2c3340" stroke-width="3"/><path d="M756 140V560" stroke="#5a6475" stroke-width="4"/><path d="M746 180V555" stroke="#fff" stroke-width="4" opacity=".8"/>`;
  if (rank === 'V') return `<rect x="744" y="300" width="22" height="420" fill="url(#wood)" stroke="#2a1206" stroke-width="2"/><path d="M755 128C772 180 784 210 768 262L764 300H746L742 262C726 210 738 180 755 128Z" fill="url(#steel)" stroke="#2c3340" stroke-width="3"/><path d="M755 150V290" stroke="#5a6475" stroke-width="3"/><path d="M766 288C830 262 846 330 812 372C814 336 790 326 766 330ZM744 288C716 280 696 296 688 320C708 310 726 316 744 330Z" fill="url(#steel)" stroke="#2c3340" stroke-width="3"/><rect x="738" y="284" width="34" height="48" rx="5" fill="url(#goldV)" stroke="#4a2c05" stroke-width="2"/>`;
  let r = `<path d="M752 330C760 420 768 500 752 640" stroke="#2f5a2c" stroke-width="11" fill="none"/><path d="M757 330C765 420 772 500 757 640" stroke="#77a35f" stroke-width="3" fill="none"/><path d="M764 440C800 400 838 410 846 440C820 466 786 466 764 440Z" fill="#3b7036" stroke="#1f3f1d" stroke-width="2.500"/><path d="M766 440C795 432 820 432 842 440" stroke="#8dbb74" stroke-width="2.500" fill="none"/><path d="M758 400C730 370 698 380 692 402C712 424 740 420 758 400Z" fill="#3b7036" stroke="#1f3f1d" stroke-width="2.500"/>`;
  // Rose : pétales en spirale
  const [c0, c1, c2] = L.b;
  for (let ring = 0; ring < 4; ring++) for (let i = 0, n = 6 - ring; i < n; i++) {
    const a = i / n * 360 + ring * 34, R = 48 - ring * 14, s = 40 - ring * 7;
    r += `<g transform="translate(752 268) rotate(${f(a)}) translate(0 ${-R + 10})"><path d="M${-s} 12C${-s} ${-s * .9} ${s} ${-s * .9} ${s} 12C${s * .5} ${s * .8} ${-s * .5} ${s * .8} ${-s} 12Z" fill="${ring % 2 ? c0 : c2}" stroke="${c1}" stroke-width="2.500"/><path d="M${-s * .7} 8C${-s * .6} ${-s * .4} ${s * .6} ${-s * .4} ${s * .7} 8C${s * .3} ${s * .5} ${-s * .3} ${s * .5} ${-s * .7} 8Z" fill="${c0}" opacity=".8"/></g>`;
  }
  return r + `<circle cx="752" cy="268" r="9" fill="${c1}"/>`;
}

function body(rank, L) {
  const G = 'url(#gold)', S = '#4a2c05';
  const sil = 'M150 702V640C168 566 290 538 404 492H596C710 538 832 566 850 640V702Z';
  let o = `<clipPath id="bd"><path d="${sil}"/></clipPath><g clip-path="url(#bd)"><rect x="150" y="480" width="700" height="225" fill="url(#va)"/><rect x="150" y="480" width="350" height="225" fill="url(#dam)"/><path d="M500 480H850V705H500Z" fill="url(#vb)"/><path d="M500 480H850V705H500Z" fill="url(#dam2)"/>`;
  // Plis du tissu
  const fold = (d, c, w, op) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${op}" filter="url(#b8)"/>`;
  o += fold('M190 720C200 640 240 590 300 560', L.a[1], 26, .9) + fold('M250 720C255 660 290 610 340 580', L.a[2], 14, .7) + fold('M300 720C300 670 330 620 380 590', L.a[1], 22, .85) + fold('M165 700C172 640 200 600 240 580', L.a[2], 12, .6);
  o += fold('M810 720C800 640 760 590 700 560', L.b[1], 26, .9) + fold('M750 720C745 660 710 610 660 580', L.b[2], 14, .7) + fold('M700 720C700 670 670 620 620 590', L.b[1], 22, .85);
  o += `</g>`;
  // Manches rayées d'or
  o += `<g clip-path="url(#bd)">${[0, 1, 2].map(i => `<path d="M${150 + i * 34} 720C${158 + i * 32} ${640 - i * 6} ${190 + i * 28} ${600 - i * 10} ${232 + i * 26} ${572 - i * 8}" stroke="${G}" stroke-width="7" fill="none"/>`).join('')}</g>`;
  // Plastron brodé
  o += `<path d="M430 500H570L590 702H410Z" fill="${G}" stroke="${S}" stroke-width="3"/><path d="M446 500H554L571 702H429Z" fill="url(#v${rank === 'V' ? 'b' : 'a'})" stroke="${S}" stroke-width="2"/><path d="M446 500H554L571 702H429Z" fill="url(#dam)"/>`;
  for (let i = 0; i < 3; i++) o += `<g transform="translate(500 ${600 + i * 44})"><path d="M0-22L16 0L0 22L-16 0Z" fill="${G}" stroke="${S}" stroke-width="1.500"/></g>` + (i < 2 ? gem(500, 600 + i * 44, 7, L.gem) : '');
  for (let i = 0; i < 7; i++) o += pearl(436 - i * 2.4, 540 + i * 24, 5) + pearl(564 + i * 2.4, 540 + i * 24, 5);
  // Ceinture sur la ligne médiane
  o += `<rect x="150" y="684" width="700" height="18" fill="url(#goldV)"/><path d="M150 684H850" stroke="${S}" stroke-width="2.500"/>`;
  for (let x = 170; x < 850; x += 33) o += pearl(x, 700, 6);
  // Cou
  o += `<path d="M446 440H554V506C540 540 460 540 446 506Z" fill="url(#skin)"/><path d="M446 450C470 500 530 500 554 450V486C530 520 470 520 446 486Z" fill="#6b3519" opacity=".6" filter="url(#b8)"/>`;
  if (rank === 'R') { // Hermine
    const er = 'M404 486C380 500 330 512 296 528C330 590 420 632 500 634C580 632 670 590 704 528C670 512 620 500 596 486C570 540 430 540 404 486Z';
    o += `<path d="${er}" fill="#f3ede0" stroke="#8c7f68" stroke-width="2"/><clipPath id="er"><path d="${er}"/></clipPath><g clip-path="url(#er)">`;
    for (let i = 0; i < 420; i++) { const x = 290 + rnd() * 420, y = 485 + rnd() * 155, a = (x - 500) / 200; o += `<path d="M${f(x)} ${f(y)}l${f(a * 12)} ${f(14 + rnd() * 10)}" stroke="${['#fff', '#d9cfbb', '#c3b79f', '#fff'][i % 4]}" stroke-width="2"/>`; }
    for (const [x, y] of [[345, 540], [400, 575], [460, 602], [540, 602], [600, 575], [655, 540], [425, 540], [575, 540], [500, 575]]) o += `<path d="M${x} ${y - 12}C${x + 9} ${y} ${x + 6} ${y + 16} ${x} ${y + 24}C${x - 6} ${y + 16} ${x - 9} ${y} ${x} ${y - 12}Z" fill="#17131a"/>`;
    o += `</g>`;
  } else if (rank === 'D') { // Décolleté, dentelle et collier
    o += `<path d="M404 490C420 580 460 612 500 616C540 612 580 580 596 490C560 510 440 510 404 490Z" fill="url(#skin)"/><path d="M446 500C470 530 530 530 554 500" stroke="#6b3519" stroke-width="16" opacity=".35" fill="none" filter="url(#b8)"/><path d="M470 560Q500 580 530 560" stroke="#a35f39" stroke-width="5" opacity=".5" fill="none" filter="url(#b4)"/>`;
    for (let i = 0; i <= 26; i++) { const t = i / 26, a = Math.PI * (1 - t), x = 500 + Math.cos(a) * 104, y = 492 + Math.sin(a) * 128; o += `<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#fbf6ea" stroke="#a89a7e" stroke-width="1.800"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="none" stroke="#a89a7e" stroke-width="1.500"/>`; }
    for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 - i / 14); o += pearl(500 + Math.cos(a) * 60, 494 + Math.sin(a) * 48, 7); }
    o += gem(500, 562, 13, L.gem);
  } else { // Fraise et chaîne
    for (let i = -8; i <= 8; i++) { const x = 500 + i * 13.5, y = 520 - Math.abs(i) ** 1.7 * 1.100; o += `<path d="M${f(x - 10)} ${f(y - 22)}C${f(x - 14)} ${f(y + 10)} ${f(x - 6)} ${f(y + 24)} ${f(x)} ${f(y + 24)}C${f(x + 6)} ${f(y + 24)} ${f(x + 14)} ${f(y + 10)} ${f(x + 10)} ${f(y - 22)}Z" fill="#fbf6ea" stroke="#94866b" stroke-width="2"/><path d="M${f(x)} ${f(y - 16)}V${f(y + 14)}" stroke="#b8ab90" stroke-width="4" opacity=".7" filter="url(#b4)"/>`; }
    for (let i = 0; i <= 22; i++) { const a = Math.PI * (1 - i / 22); o += `<ellipse cx="${f(500 + Math.cos(a) * 170)}" cy="${f(535 + Math.sin(a) * 95)}" rx="9" ry="6.500" fill="none" stroke="url(#goldV)" stroke-width="4.500"/>`; }
    o += gem(500, 636, 14, L.gem);
  }
  return o;
}

function half(rank, s) {
  const L = LOOK[rank + s]; seed = 11 + 'RDV'.indexOf(rank) * 97 + 'shcd'.indexOf(s) * 31;
  const T = 'translate(500 340) scale(4.35)';
  return `<g transform="${T}">${hairBack(rank, L)}</g>${prop(rank, L)}${body(rank, L)}
    ${rank === 'R' ? `<path d="M690 552C724 540 790 540 824 552V574C790 562 724 562 690 574Z" fill="url(#goldV)" stroke="#4a2c05" stroke-width="3"/>` : ''}${hand(rank === 'V' ? 762 : 760, 622, 0)}<path d="M700 664C740 650 790 650 826 664V702H694Z" fill="url(#vb)" stroke="url(#goldV)" stroke-width="7"/>
    <g transform="translate(500 340) scale(4.35)">${face(rank, L)}${hairFront(rank, L)}${crown(rank, L)}</g>${pip(s, 232, 200, 96)}`;
}

const stops = a => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
const blur = (id, n) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${n}"/></filter>`;
const defs = L => `<defs>
  <linearGradient id="skin" x1="0" x2="1" y1="0" y2=".25">${stops([[0, '#f3cfae'], [.35, '#f9dfc4'], [.7, '#e9b78f'], [1, '#c98a60']])}</linearGradient>
  <linearGradient id="skin2" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#f9dfc4'], [1, '#d59a6f']])}</linearGradient>
  <linearGradient id="gold" x1="0" x2="1" y1="0" y2="0">${stops([[0, '#8a5a10'], [.18, '#e8bf4f'], [.32, '#fff3bd'], [.5, '#dba52f'], [.72, '#a87014'], [.88, '#f0cd68'], [1, '#7a4c0b']])}</linearGradient>
  <linearGradient id="goldD" x1="0" x2="1">${stops([[0, '#5e3a07'], [.3, '#d6a136'], [.5, '#f8e08c'], [.7, '#b98320'], [1, '#573406']])}</linearGradient>
  <linearGradient id="goldV" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#7a4c0b'], [.35, '#fbe597'], [.6, '#cf972a'], [1, '#6b4208']])}</linearGradient>
  <linearGradient id="steel" x1="0" x2="1">${stops([[0, '#77808f'], [.3, '#f5f8fb'], [.5, '#aab3c0'], [.55, '#dfe5ec'], [1, '#626b79']])}</linearGradient>
  <linearGradient id="wood" x1="0" x2="1">${stops([[0, '#3b1c0c'], [.4, '#9a5a2c'], [1, '#2f1508']])}</linearGradient>
  <radialGradient id="pearl" cx=".35" cy=".3" r=".8">${stops([[0, '#fff'], [.5, '#ece4d6'], [1, '#8f8371']])}</radialGradient>
  ${['a', 'b'].map(k => `<linearGradient id="v${k}" x1="0" x2="1" y1="0" y2="1">${stops([[0, L[k][2]], [.35, L[k][0]], [1, L[k][1]]])}</linearGradient>`).join('')}
  ${['dam', 'dam2'].map((id, i) => `<pattern id="${id}" width="56" height="64" patternUnits="userSpaceOnUse"><g fill="${['#f0c65a', '#f0c65a'][i]}" opacity=".8">${i ? '<path d="M28 6C34 16 40 20 40 28C40 34 34 36 30 33C31 40 33 42 37 45H19C23 42 25 40 26 33C22 36 16 34 16 28C16 20 22 16 28 6Z"/><circle cx="0" cy="58" r="4"/><circle cx="56" cy="58" r="4"/>' : '<path d="M28 8C33 16 33 24 28 32C23 24 23 16 28 8ZM25 32C14 34 10 26 14 20C20 20 24 26 25 32ZM31 32C42 34 46 26 42 20C36 20 32 26 31 32ZM20 34H36V38H20ZM28 38L32 48L28 54L24 48Z"/><circle cx="0" cy="4" r="3.500"/><circle cx="56" cy="4" r="3.500"/>'}</g></pattern>`).join('')}
  ${blur('l05', .4)}${blur('l1', .9)}${blur('l2', 1.8)}${blur('l3', 3)}${blur('b4', 3)}${blur('b8', 7)}</defs>`;

const L0 = 0, M = 1, R = 2, t = 1 / 3;
const LAYOUT = {
  2: [[M, 0], [M, 1]], 3: [[M, 0], [M, .5], [M, 1]], 4: [[L0, 0], [R, 0], [L0, 1], [R, 1]], 5: [[L0, 0], [R, 0], [M, .5], [L0, 1], [R, 1]],
  6: [[L0, 0], [R, 0], [L0, .5], [R, .5], [L0, 1], [R, 1]], 7: [[L0, 0], [R, 0], [M, .25], [L0, .5], [R, .5], [L0, 1], [R, 1]],
  8: [[L0, 0], [R, 0], [M, .25], [L0, .5], [R, .5], [M, .75], [L0, 1], [R, 1]], 9: [[L0, 0], [R, 0], [L0, t], [R, t], [M, .5], [L0, 2 * t], [R, 2 * t], [L0, 1], [R, 1]],
  10: [[L0, 0], [R, 0], [M, t / 2], [L0, t], [R, t], [L0, 2 * t], [R, 2 * t], [M, 1 - t / 2], [L0, 1], [R, 1]]
};

const paper = `<rect width="1000" height="1400" rx="62" fill="#fbf8f1"/><rect width="1000" height="1400" rx="62" fill="url(#sheen)"/><rect x="2.500" y="2.500" width="995" height="1395" rx="60" fill="none" stroke="#c9c1b1" stroke-width="5"/>`;
const sheen = `<defs><linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fff', .9], [.5, '#fff', 0], [1, '#d8cdb8', .35]])}</linearGradient></defs>`;
const index = (r, s) => `<text x="90" y="170" text-anchor="middle" font-size="172" font-weight="700" font-family="'Roboto Slab',Rockwell,serif" fill="${SUIT[s].c}"${r === '10' ? ' textLength="138" lengthAdjust="spacingAndGlyphs"' : ''}>${r}</text>${pip(s, 90, 248, 104)}`;

function card(r, s) {
  let mid = '', d = '';
  if ('RDV'.includes(r)) {
    d = defs(LOOK[r + s]);
    const h = `<svg x="168" y="92" width="664" height="608" viewBox="168 92 664 608">${half(r, s)}</svg>`;
    mid = `<rect x="168" y="92" width="664" height="1216" fill="#fdf6e4"/>${h}<g transform="rotate(180 500 700)">${h}</g><path d="M168 700H832" stroke="#4a2c05" stroke-width="3"/><rect x="168" y="92" width="664" height="1216" fill="none" stroke="#23305e" stroke-width="6"/>`;
  } else if (r === 'A') {
    mid = s === 's' ? aceOfSpades() : pip(s, 500, 700, 330);
  } else mid = LAYOUT[r].map(([c, y]) => pip(s, 305 + c * 195, 235 + y * 930, 186, y > .5)).join('');
  const ix = index(r, s);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1400">${sheen}${d}${paper}${mid}${ix}<g transform="rotate(180 500 700)">${ix}</g></svg>`;
}

function aceOfSpades() {
  let o = pip('s', 500, 690, 610), sc = '';
  // Rinceaux gravés à l'intérieur du pique
  const curl = (x, y, r, k) => { let p = `M${x} ${y}`; for (let i = 1; i <= 26; i++) { const a = i / 26 * Math.PI * 3.1, q = r * (1 - i / 32); p += `L${f(x + k * (r - Math.cos(a) * q))} ${f(y - Math.sin(a) * q)}`; } return `<path d="${p}"/>`; };
  for (const k of [-1, 1]) sc += curl(500 + k * 12, 790, 62, k) + curl(500 + k * 14, 690, 42, k) + curl(500 + k * 90, 850, 40, k) + curl(500 + k * 10, 590, 24, k);
  o += `<g fill="none" stroke="#f3ede0" stroke-width="6" stroke-linecap="round">${sc}<path d="M500 470V830"/></g>`;
  o += `<g transform="translate(500 740)"><circle r="66" fill="#17151a" stroke="#f3ede0" stroke-width="6"/><circle r="54" fill="none" stroke="#f3ede0" stroke-width="2.500"/><text y="29" text-anchor="middle" font-size="82" font-weight="700" font-family="'Roboto Slab',serif" fill="#f3ede0">21</text></g>`;
  return o;
}

function back() {
  const G = '#f7efe0', C = '#9c1524';
  const petals = (x, y, n, r, w) => Array.from({ length: n }, (_, i) => `<path d="M0 0C${w} ${-r * .4} ${w} ${-r * .8} 0 ${-r}C${-w} ${-r * .8} ${-w} ${-r * .4} 0 0Z" transform="translate(${x} ${y}) rotate(${i * 360 / n})"/>`).join('');
  const corner = `<g fill="none" stroke="${G}" stroke-width="7"><path d="M130 330C130 200 200 130 330 130M130 390C160 250 250 160 390 130M180 180C240 200 260 240 230 270C205 290 180 262 200 240"/></g><g fill="${G}">${petals(300, 300, 8, 60, 16)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1400"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#b51d2c'], [.5, C], [1, '#7c0d19']])}</linearGradient><pattern id="gu" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="46" height="46" fill="none" stroke="${G}" stroke-width="4"/><circle cx="23" cy="23" r="8" fill="${G}"/><circle cx="23" cy="23" r="14" fill="none" stroke="${G}" stroke-width="2"/></pattern></defs>${sheen}${paper}<rect x="62" y="62" width="876" height="1276" rx="22" fill="url(#bg)"/><rect x="62" y="62" width="876" height="1276" rx="22" fill="url(#gu)" opacity=".62"/><rect x="92" y="92" width="816" height="1216" rx="10" fill="none" stroke="${G}" stroke-width="8"/><rect x="110" y="110" width="780" height="1180" fill="none" stroke="${G}" stroke-width="3"/>
  <circle cx="500" cy="700" r="300" fill="${C}" stroke="${G}" stroke-width="9"/><circle cx="500" cy="700" r="278" fill="none" stroke="${G}" stroke-width="3"/><g fill="${G}">${petals(500, 700, 24, 262, 13)}</g><circle cx="500" cy="700" r="168" fill="${C}" stroke="${G}" stroke-width="7"/><g fill="none" stroke="${G}" stroke-width="3">${petals(500, 700, 12, 158, 34)}</g><circle cx="500" cy="700" r="92" fill="${G}"/>${pip('s', 500, 694, 122, false, C)}
  ${['', 'translate(1000 0) scale(-1 1)', 'translate(0 1400) scale(1 -1)', 'translate(1000 1400) scale(-1 -1)'].map(x => `<g transform="${x}"><path d="M118 118H400C400 250 250 400 118 400Z" fill="${C}"/>${corner}</g>`).join('')}</svg>`;
}
module.exports = { card, back };
