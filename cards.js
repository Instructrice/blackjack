// Cartes (découpées dans cartes.webp), jetons et logo.
const Art = (() => {
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], ORDER = 'shcd';
  const NAMES = { A: 'As', R: 'Roi', D: 'Dame', V: 'Valet' }, SUITS = { s: 'pique', h: 'cœur', c: 'trèfle', d: 'carreau' };
  const GREEN = '#0d4a37', CREAM = '#f8efdb', RED = '#b01c2b';
  const at = i => `${(i % 9) / 8 * 100}% ${Math.floor(i / 9) / 5 * 100}%`;
  const img = (i, label) => `<div class="img" role="img" aria-label="${label}" style="background-position:${at(i)}"></div>`;
  const face = ({ r, s }) => img(ORDER.indexOf(s) * 13 + RANKS.indexOf(r), `${NAMES[r] || r} de ${SUITS[s]}`);
  const back = () => img(52, 'Carte cachée');

  // Emblème : un pique frappé du 21, posé sur un jeton
  const logo = (bg = true) => {
    let n = '';
    for (let i = 0; i < 8; i++) n += `<path d="M236 58h40l-4 46h-32z" fill="${RED}" transform="rotate(${i * 45} 256 256)"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bg ? '0 0 512 512' : '52 52 408 408'}" role="img" aria-label="Logo Blackjack 21">${bg ? `<rect width="512" height="512" fill="${GREEN}"/>` : ''}<circle cx="256" cy="256" r="204" fill="#d9ad55"/><circle cx="256" cy="256" r="198" fill="${CREAM}"/>${n}<circle cx="256" cy="256" r="155" fill="#d9ad55"/><circle cx="256" cy="256" r="149" fill="${GREEN}"/>` +
      `<path d="M256 118C242 160 138 206 138 280C138 324 170 348 202 348C224 348 240 338 249 324C246 354 234 374 212 386L300 386C278 374 266 354 263 324C272 338 288 348 310 348C342 348 374 324 374 280C374 206 270 160 256 118Z" fill="${CREAM}"/>` +
      `<g fill="none" stroke="${GREEN}" stroke-width="22"><path d="M190 246C190 212 244 212 244 244C244 268 198 278 193 303L250 303"/><path d="M270 238L296 222L296 314"/></g></svg>`;
  };

  // Dégradés partagés par tous les jetons ; à placer une fois dans la page
  const defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="cg" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient><linearGradient id="cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient></defs></svg>';
  const CHIPS = { 1: ['#e9e2d2', '#5d6b7a'], 5: ['#b01c2b', '#f6eedd'], 25: ['#177a4e', '#f6eedd'], 100: ['#1d1b22', '#f6eedd'], 500: ['#5b2a83', '#e6c06a'] };
  const chip = v => {
    const [c, n] = CHIPS[v];
    let k = '';
    for (let i = 0; i < 6; i++) k += `<path d="M40.5 2.700Q50 .9 59.500 2.700L57 17Q50 15.800 43 17Z" fill="${n}" transform="rotate(${i * 60} 50 50)"/><circle cx="50" cy="9.500" r="2.200" fill="${n}" transform="rotate(${i * 60 + 30} 50 50)"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="${c}"/>${k}<circle cx="50" cy="50" r="33.500" fill="${n}"/><circle cx="50" cy="50" r="33.500" fill="none" stroke="url(#cr)" stroke-width="2.500"/><circle cx="50" cy="50" r="28.500" fill="none" stroke="${c}" stroke-width="1.500" stroke-dasharray="3 2"/><text x="50" y="${v > 99 ? 57.5 : 60}" text-anchor="middle" font-size="${v > 99 ? 22 : 29}" font-weight="700" font-family="Outfit,system-ui,sans-serif" fill="${v === 500 ? '#3d1a5a' : v === 1 ? '#fff' : c}">${v}</text><circle cx="50" cy="50" r="49" fill="url(#cg)"/><circle cx="50" cy="50" r="48.300" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.400"/></svg>`;
  };
  return { face, back, chip, logo, defs };
})();
if (typeof module !== 'undefined') module.exports = Art;
