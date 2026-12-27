(() => {
  'use strict';
  const START = 500, RESCUE = 100, CHIPS = [1, 5, 25, 100, 500], KEY = 'blackjack21', DECKS = 6;
  const $ = id => document.getElementById(id);
  const eur = n => new Intl.NumberFormat('fr-FR').format(n) + '\u00a0€';
  // Réglage du joueur, dans la fenêtre des règles
  const still = { get matches() { return !S.anim; } };

  /* ---------- État ---------- */
  const fresh = () => ({ v: 1, bank: START, best: START, rounds: 0, wins: 0, rescues: 0, last: 0, sound: true, anim: true, phase: 'bet', chips: [], shoe: [], dealer: [], open: false, hands: [], active: 0, net: 0, uid: 0 });
  let S = fresh();
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { ...S, ...o }; } catch { /* sauvegarde absente ou illisible */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* stockage bloqué */ } };

  /* ---------- Règles ---------- */
  const val = r => r === 'A' ? 11 : 'RDV'.includes(r) ? 10 : +r;
  function score(cards) {
    let t = 0, aces = 0;
    for (const c of cards) { t += val(c.r); if (c.r === 'A') aces++; }
    while (t > 21 && aces) { t -= 10; aces--; }
    return { t, soft: aces > 0 };
  }
  const natural = h => h.cards.length === 2 && !h.split && score(h.cards).t === 21;
  function rnd(n) { // tirage uniforme
    const a = new Uint32Array(1), max = Math.floor(2 ** 32 / n) * n;
    do crypto.getRandomValues(a); while (a[0] >= max);
    return a[0] % n;
  }
  function shuffle() {
    S.shoe = [];
    for (let d = 0; d < DECKS; d++) for (const s of 'shcd') for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R']) S.shoe.push({ r, s });
    for (let i = S.shoe.length - 1; i > 0; i--) { const j = rnd(i + 1);[S.shoe[i], S.shoe[j]] = [S.shoe[j], S.shoe[i]]; }
  }
  const draw = () => { if (!S.shoe.length) shuffle(); return { ...S.shoe.pop(), id: ++S.uid }; };
  const bet = () => S.chips.reduce((a, b) => a + b, 0);
  const hand = () => S.hands[S.active];
  const can = {
    double: () => hand().cards.length === 2 && S.bank >= hand().bet,
    split: () => hand().cards.length === 2 && S.hands.length < 4 && val(hand().cards[0].r) === val(hand().cards[1].r) && S.bank >= hand().bet
  };

  function deal(amount) {
    if (amount < 1 || amount > S.bank) return;
    if (S.shoe.length < DECKS * 52 / 4) shuffle();
    S.bank -= amount; S.last = amount; S.chips = []; S.net = 0; S.open = false; S.active = 0;
    const p = [draw()], d = [draw()]; p.push(draw()); d.push(draw());
    S.hands = [{ cards: p, bet: amount }]; S.dealer = d; S.phase = 'play';
    // La banque vérifie son blackjack avant que le joueur n'engage plus d'argent
    if (score(p).t === 21 || score(d).t === 21) bankPlays(); else commit();
  }
  function act(a) {
    if (busy || S.phase !== 'play') return;
    const h = hand();
    if (a === 'hit') { h.cards.push(draw()); if (score(h.cards).t >= 21) h.done = true; }
    else if (a === 'stand') h.done = true;
    else if (a === 'double' && can.double()) { S.bank -= h.bet; h.bet *= 2; h.cards.push(draw()); h.done = true; }
    else if (a === 'split' && can.split()) {
      S.bank -= h.bet;
      const aces = h.cards[0].r === 'A', n = { cards: [h.cards.pop()], bet: h.bet, split: true };
      h.split = true; h.cards.push(draw()); n.cards.push(draw());
      for (const x of [h, n]) if (aces || score(x.cards).t === 21) x.done = true;
      S.hands.splice(S.active + 1, 0, n);
    } else return;
    while (S.active < S.hands.length && S.hands[S.active].done) S.active++;
    if (S.active === S.hands.length) bankPlays(); else commit();
  }
  function bankPlays() {
    S.open = true;
    const alive = S.hands.some(h => score(h.cards).t <= 21 && !natural(h));
    if (alive) while (score(S.dealer).t < 17) S.dealer.push(draw());
    const d = score(S.dealer).t, dbj = S.dealer.length === 2 && d === 21;
    for (const h of S.hands) {
      const p = score(h.cards).t, bj = natural(h);
      const push = back => { h.gain = back - h.bet; S.bank += back; };
      if (p > 21) { h.res = 'Sauté'; push(0); }
      else if (bj && dbj) { h.res = 'Égalité'; push(h.bet); }
      else if (bj) { h.res = 'Blackjack'; push(h.bet + Math.ceil(h.bet * 1.5)); }
      else if (dbj) { h.res = 'Perdu'; push(0); }
      else if (d > 21 || p > d) { h.res = 'Gagné'; push(h.bet * 2); }
      else if (p === d) { h.res = 'Égalité'; push(h.bet); }
      else { h.res = 'Perdu'; push(0); }
    }
    S.net = S.hands.reduce((a, h) => a + h.gain, 0);
    S.rounds++; if (S.net > 0) S.wins++; S.best = Math.max(S.best, S.bank);
    S.phase = 'done'; S.active = -1;
    commit();
  }

  /* ---------- Son ---------- */
  let ac;
  function tone(f, dur, when = 0, type = 'triangle', vol = .12) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    } catch { /* audio indisponible */ }
  }
  const snd = {
    card: w => tone(190, .07, w, 'square', .05), chip: () => { tone(2100, .05); tone(2700, .06, .045); },
    win: () => [523, 659, 784].forEach((f, i) => tone(f, .22, i * .09)), lose: () => tone(210, .3), push: () => tone(392, .18)
  };

  /* ---------- Affichage ---------- */
  let busy = false, timer = 0;
  const seen = new Set(); // cartes déjà posées : elles ne sont pas ré-animées
  let turned = S.open;
  for (const c of [...S.dealer, ...S.hands.flatMap(h => h.cards)]) seen.add(c.id);

  const cardHtml = (c, down, delay, turn, k = 0) => {
    // Une carte visible arrive de dos et se retourne en vol
    const flip = turn ?? (delay != null && !down ? delay + 190 : null);
    const inner = down ? `<div class="bk">${Art.back()}</div>` : `<div>${Art.face(c)}</div>${flip != null ? `<div class="bk" aria-hidden="true">${Art.back()}</div>` : ''}`;
    return `<div class="card${delay != null ? ' deal' : ''}" style="--d:${delay || 0}ms;--k:${k}"><div class="in${down ? ' down' : ''}${flip != null ? ' turn' : ''}"${flip != null ? ` style="--d:${flip}ms"` : ''}>${inner}</div></div>`;
  };

  /* ---------- Animations ---------- */
  const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
  function fly(html, from, to, { delay = 0, dur = 380, size = 44, lift = 60, cls = '' } = {}) {
    if (still.matches || !from || !to) return;
    const d = document.createElement('div');
    d.className = 'fly ' + cls; d.innerHTML = html; if (!cls) d.style.width = size + 'px';
    document.body.append(d);
    const h = (cls ? 20 : size) / 2, p = (o, y, r) => `translate(${o.x - h}px,${o.y - h + y}px) rotate(${r}deg)`;
    const half = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const a = d.animate([{ transform: p(from, 0, 0) }, { transform: p(half, -lift, 200), offset: .5 }, { transform: p(to, 0, 360) }], { duration: dur, delay, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'both' });
    a.onfinish = a.oncancel = () => d.remove();
  }
  function burst(n) {
    if (still.matches) return;
    const o = mid($('msg'));
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div'); d.className = 'fly coin'; document.body.append(d);
      const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 190, x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r * .6 - 90;
      const at = (px, py, t, s) => `translate(${px - 10}px,${py - 10}px) rotateY(${t}deg) scale(${s})`;
      const k = d.animate([{ transform: at(o.x, o.y, 0, .3), opacity: 1 }, { transform: at(x, y, 500, 1), opacity: 1, offset: .45, easing: 'ease-in' }, { transform: at(x + Math.cos(a) * 50, innerHeight + 30, 1300, 1), opacity: 1 }], { duration: 1300 + Math.random() * 700, delay: Math.random() * 160, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
      k.onfinish = k.oncancel = () => d.remove();
    }
  }
  // Fin de main : les jetons gagnés rejoignent le solde, les perdus partent à la banque
  function celebrate() {
    const bank = mid($('bank')), dealer = mid($('dealer')), hands = [...$('hands').children].map(mid);
    S.hands.forEach((h, i) => {
      const v = [...CHIPS].reverse().find(c => c <= Math.abs(h.gain) || c === 1);
      for (let k = 0; k < 5; k++) {
        if (h.gain > 0) fly(Art.chip(v), k % 2 ? dealer : hands[i], bank, { delay: 250 + k * 80, dur: 650, size: 34 });
        else if (h.gain < 0) fly(Art.chip(v), hands[i], dealer, { delay: 150 + k * 60, dur: 520, size: 34, lift: 20 });
      }
    });
    if (S.net > 0) burst(S.hands.some(h => h.res === 'Blackjack') ? 46 : 20);
  }
  let shown = null, raf = 0;
  function money(n) { // le solde défile jusqu'à sa nouvelle valeur
    const from = shown ?? n; cancelAnimationFrame(raf); shown = n;
    if (from === n || still.matches || document.hidden) { $('bank').textContent = eur(n); return; }
    const t0 = performance.now(), dur = n > from ? 900 : 300;
    const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / dur)); $('bank').textContent = eur(Math.round(from + (n - from) * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  let mix = true;

  function commit() {
    save();
    const step = 230, order = new Map();
    let ms = 0;
    const plan = c => { if (!seen.has(c.id)) { order.set(c.id, ms); snd.card(ms / 1000); ms += step; seen.add(c.id); } };
    // Donne initiale : une carte chacun, deux fois
    if (S.hands.length === 1 && !seen.has(S.hands[0].cards[0].id)) for (let i = 0; i < 2; i++) { plan(S.hands[0].cards[i]); plan(S.dealer[i]); }
    S.hands.forEach(h => h.cards.forEach(plan));
    let turn = null;
    if (S.open && !turned) { ms += 180; turn = ms; ms += 480; turned = true; }
    S.dealer.forEach(plan);
    if (!S.open) turned = false;
    busy = true;
    paint(order, turn);
    clearTimeout(timer);
    timer = setTimeout(() => {
      busy = false; paint();
      if (S.phase === 'done') { celebrate(); S.net > 0 ? snd.win() : S.net < 0 ? snd.lose() : snd.push(); }
    }, still.matches ? 0 : ms + 330);
  }

  const total = cards => { const s = score(cards); return s.soft && s.t < 21 ? `${s.t - 10} / ${s.t}` : s.t; };
  const pile = n => {
    const out = [];
    for (const v of [...CHIPS].reverse()) while (n >= v) { out.push(v); n -= v; }
    return out.slice(0, 8).map((v, i) => Art.chip(v).replace('<svg', `<svg style="--i:${i}"`)).join('');
  };

  function paint(order, turn) {
    const betting = S.phase === 'bet', done = S.phase === 'done' && !busy;
    // Pendant l'animation, le solde n'anticipe pas le résultat
    const pending = S.phase === 'done' && busy ? S.hands.reduce((a, h) => a + h.bet + h.gain, 0) : 0;
    money(S.bank - (betting ? bet() : 0) - pending);
    $('table').classList.toggle('wait', busy);
    $('dealer').className = 'cards' + (betting ? ' idle' : '') + (betting && mix ? ' mix' : '');
    $('dealer').innerHTML = betting ? [0, 1, 2, 3, 4].map(k => `<div class="card" style="--k:${k}">${Art.back()}</div>`).join('') : S.dealer.map((c, i) => cardHtml(c, i === 1 && !S.open, order?.get(c.id), i === 1 && turn != null ? turn : null, i)).join('');
    $('dtotal').textContent = S.dealer.length ? total(S.open ? S.dealer : [S.dealer[0]]) : '';

    const H = $('hands');
    H.className = (S.hands.length > 1 ? 'many ' : '') + (S.phase === 'done' ? 'end' : '');
    if (betting) {
      const b = bet();
      H.innerHTML = `<div class="hand"><button id="spot" type="button" ${b ? 'aria-label="Retirer le dernier jeton"' : 'disabled'}>${b ? `<div class="pile">${pile(b)}</div>` : 'Pose ta mise'}</button><p class="betline">${b ? 'Mise : ' + eur(b) : '&nbsp;'}</p></div>`;
      if (b) $('spot').onclick = () => { S.chips.pop(); snd.chip(); save(); paint(); };
    } else {
      H.innerHTML = S.hands.map((h, i) => `<div class="hand${i === S.active ? ' on' : ''}${done && h.gain > 0 ? ' win' : done && h.gain < 0 ? ' lose' : ''}"><div class="cards">${h.cards.map((c, k) => cardHtml(c, false, order?.get(c.id), null, k)).join('')}<b class="score" aria-label="Ton total : ${total(h.cards)}">${total(h.cards)}</b>${done && S.hands.length > 1 ? `<span class="res${h.gain > 0 ? ' win' : ''}">${h.res}</span>` : ''}</div>
        <div class="tag stake"><i>${Art.chip([...CHIPS].reverse().find(v => v <= h.bet))}</i><span>Mise ${eur(h.bet)}</span></div></div>`).join('');
      const on = H.querySelector('.on');
      if (on && H.scrollWidth > H.clientWidth) H.scrollLeft = on.offsetLeft - (H.clientWidth - on.offsetWidth) / 2;
    }

    const M = $('msg');
    M.className = done ? 'pop' + (S.net > 0 ? '' : ' bad') : '';
    if (done) {
      const one = S.hands.length === 1 && S.hands[0].res, d = score(S.dealer).t;
      const title = one === 'Blackjack' ? 'Blackjack !' : one === 'Sauté' ? 'Tu dépasses 21' : S.net > 0 ? 'C’est gagné !' : S.net < 0 ? 'Perdu' : 'Égalité';
      const why = d > 21 && S.net > 0 ? 'La banque saute. ' : S.dealer.length === 2 && d === 21 ? 'Blackjack de la banque. ' : '';
      M.innerHTML = `<h2 aria-label="${title}">${[...title].map((l, i) => `<i aria-hidden="true" style="--i:${i}">${l}</i>`).join('')}</h2><p>${why}${S.net > 0 ? '+' + eur(S.net) : S.net < 0 ? '−' + eur(-S.net) : 'Mise rendue'}</p>`;
    } else M.innerHTML = betting ? '<p class="rule">Le blackjack paie 3 pour 2<br>La banque reste à 17</p>' : '';
    controls(done);
    if (betting) mix = false;
  }

  const btn = (id, label, cls = '', off = false, k = '') => `<button type="button" class="btn ${cls}" data-a="${id}" ${off ? 'disabled' : ''}>${label}${k ? `<kbd>${k}</kbd>` : ''}</button>`;
  function controls(done) {
    const F = $('controls'), focus = document.activeElement?.dataset?.a;
    const broke = S.bank === 0 && (done || S.phase === 'bet');
    if (broke) F.innerHTML = `<p>Tu n’as plus un euro. La banque te remet en jeu.</p><div class="acts">${btn('rescue', 'Reprendre ' + eur(RESCUE), 'gold')}</div>`;
    else if (S.phase === 'bet') {
      const b = bet(), left = S.bank - b;
      F.innerHTML = `<div class="tray${mix ? '' : ' still'}">${CHIPS.map((v, i) => `<button type="button" style="--k:${i}" class="chip" data-a="chip${v}" aria-label="Miser ${v} €" ${v > left ? 'disabled' : ''}>${Art.chip(v)}</button>`).join('')}</div>
        <div class="acts">${btn('clear', 'Effacer', 'line', !b)}${btn('all', 'Tapis', 'line', !left)}${btn('deal', 'Distribuer', 'gold wide', !b)}</div>`;
    } else if (S.phase === 'done') {
      const again = Math.min(S.last, S.bank);
      F.innerHTML = `<div class="acts">${btn('change', 'Changer la mise', 'line', !done)}${btn('again', 'Rejouer ' + eur(again || S.last), 'gold', !done)}</div>`;
    } else {
      F.innerHTML = `<div class="acts four">${btn('hit', 'Tirer', 'gold', busy, 'T')}${btn('stand', 'Rester', '', busy, 'R')}${btn('double', 'Doubler', 'line', busy || !can.double(), 'D')}${btn('split', 'Partager', 'line', busy || !can.split(), 'P')}</div>`;
    }
    if (focus) F.querySelector(`[data-a="${focus}"]:not(:disabled)`)?.focus({ preventScroll: true });
  }

  function clearTable() { S.phase = 'bet'; S.hands = []; S.dealer = []; S.open = false; S.chips = []; turned = false; seen.clear(); mix = true; }
  function run(a) {
    if (busy) return;
    if (a.startsWith('chip')) { const v = +a.slice(4); if (S.phase !== 'bet' || v > S.bank - bet()) return; const o = mid($('controls').querySelector(`[data-a="${a}"]`)); S.chips.push(v); snd.chip(); save(); paint(); fly(Art.chip(v), o, mid($('spot')), { size: o.w, dur: 300, lift: 30 }); }
    else if (a === 'clear') { S.chips = []; save(); paint(); }
    else if (a === 'all') { let n = S.bank - bet(); for (const v of [...CHIPS].reverse()) while (n >= v) { S.chips.push(v); n -= v; } snd.chip(); save(); paint(); }
    else if (a === 'deal') { if (S.phase === 'bet') deal(bet()); }
    else if (a === 'change') { clearTable(); save(); paint(); }
    else if (a === 'again') { if (S.phase === 'done' && S.bank) { const n = Math.min(S.last, S.bank); clearTable(); deal(n); } }
    else if (a === 'rescue') { if (S.bank === 0 && S.phase !== 'play') { clearTable(); S.bank = RESCUE; S.rescues++; snd.win(); save(); paint(); } }
    else act(a);
  }
  $('controls').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) run(b.dataset.a); });
  addEventListener('keydown', e => {
    if ($('game').hidden || $('rules').open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const a = { t: 'hit', r: 'stand', d: 'double', p: 'split' }[e.key.toLowerCase()];
    if (a && S.phase === 'play') run(a);
    else if (e.key === 'Enter' && !e.target.closest?.('button')) { const g = $('controls').querySelector('.gold:not(:disabled)'); if (g && S.phase !== 'play') run(g.dataset.a); }
  });

  /* ---------- Écrans ---------- */
  function home() {
    $('game').hidden = true; $('home').hidden = false;
    const started = S.rounds > 0 || S.phase !== 'bet' || S.bank !== START;
    $('play').textContent = !started ? 'Jouer' : S.bank ? `Reprendre avec ${eur(S.bank)}` : 'Reprendre la partie';
  }
  $('play').onclick = () => { $('home').hidden = true; $('game').hidden = false; scrollTo(0, 0); mix = true; paint(); $('game').classList.add('enter'); };
  $('game').addEventListener('animationend', e => { if (e.animationName === 'iris') $('game').classList.remove('enter'); });
  $('quit').onclick = () => { if (!busy) home(); };
  const soundIcon = () => {
    $('sound').setAttribute('aria-label', S.sound ? 'Couper le son' : 'Activer le son');
    $('sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${S.sound ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  };
  $('sound').onclick = () => { S.sound = !S.sound; save(); soundIcon(); snd.chip(); };

  const animLabel = () => { document.documentElement.classList.toggle('calm', !S.anim); $('anim').textContent = S.anim ? 'Animations : oui' : 'Animations : non'; $('anim').setAttribute('aria-pressed', S.anim); };
  $('anim').onclick = () => { S.anim = !S.anim; save(); animLabel(); };
  animLabel();
  let armed = false;
  const disarm = () => { armed = false; $('reset').textContent = 'Repartir à 500 €'; };
  document.querySelectorAll('[data-rules]').forEach(b => b.onclick = () => {
    disarm();
    $('stats').innerHTML = [['Mains jouées', S.rounds], ['Mains gagnées', S.wins], ['Record', eur(S.best)], ['Reprises à 100 €', S.rescues]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('rules').showModal();
  });
  $('close').onclick = () => $('rules').close();
  $('rules').onclick = e => { if (e.target === $('rules')) $('rules').close(); };
  $('reset').onclick = () => {
    if (!armed) { armed = true; $('reset').textContent = 'Confirmer la remise à zéro'; return; }
    clearTimeout(timer); busy = false;
    S = { ...fresh(), sound: S.sound, anim: S.anim }; seen.clear(); turned = false; mix = true; save(); $('rules').close();
    if ($('game').hidden) home(); else paint();
  };

  $('defs').innerHTML = Art.defs;
  document.querySelectorAll('[data-logo]').forEach(e => e.innerHTML = Art.logo(false));
  const obj = (x, y, w, r, svg, i) => `<div class="obj" style="left:${x}%;top:${y}%;width:${w}%;transform:rotate(${r}deg);--d:${i * 90}ms">${svg}</div>`;
  $('art').innerHTML = '<div class="disc"></div>' + [
    [15, 17, 37, -13, Art.face({ r: 'A', s: 's' })], [46, 19, 37, 9, Art.face({ r: 'R', s: 'h' })],
    [7, 71, 18, 0, Art.chip(100)], [22, 76, 18, 18, Art.chip(25)], [74, 73, 18, -12, Art.chip(500)], [62, 79, 18, 9, Art.chip(5)]
  ].map((a, i) => obj(...a, i)).join('');
  // Les cartes de l'accueil suivent légèrement la souris
  if (matchMedia('(hover: hover)').matches) $('home').addEventListener('pointermove', e => {
    if (still.matches) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    document.querySelectorAll('#art .obj').forEach((o, i) => { const k = 14 + i * 7; o.style.translate = `${x * k}px ${y * k}px`; });
  });
  soundIcon(); home();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
