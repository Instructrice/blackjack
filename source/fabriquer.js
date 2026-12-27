// Fabrique cartes.webp avec Chrome : node source/fabriquer.js "<chemin de chrome.exe>" <dossier temporaire>
const P = require('./portraits.js'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [, , chrome, tmp] = process.argv, W = 360, H = 504, COLS = 9, ROWS = 6;
const list = []; for (const s of 'shcd') for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R']) list.push(P.card(r, s));
list.push(P.back());
const iso = (s, i) => s.replace(/id="(\w+)"/g, `id="$1_${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1_${i})`);
const run = (args) => execFileSync(chrome, ['--headless=new', `--user-data-dir=${path.join(tmp, 'chrome')}`, '--virtual-time-budget=20000', ...args], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const url = f => 'file:///' + path.join(tmp, f).replace(/\\/g, '/');
fs.writeFileSync(path.join(tmp, 'sheet.html'), `<meta charset=utf8><link href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@700&display=block" rel=stylesheet><body style="margin:0;width:${W * COLS}px;font-size:0">${list.map((s, i) => `<div style="display:inline-block;width:${W}px;height:${H}px">${iso(s, i).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`).join('')}`);
run(['--hide-scrollbars', '--default-background-color=00000000', `--window-size=${W * COLS},${H * ROWS}`, `--screenshot=${path.join(tmp, 'sheet.png')}`, url('sheet.html')]);
const b64 = fs.readFileSync(path.join(tmp, 'sheet.png')).toString('base64');
fs.writeFileSync(path.join(tmp, 'conv.html'), `<body><script>const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);document.body.textContent='@@'+c.toDataURL('image/webp',.86)+'@@'};i.src='data:image/png;base64,${b64}'</script>`);
const out = run(['--dump-dom', url('conv.html')]).toString().match(/@@data:image\/webp;base64,([^@]+)@@/);
fs.writeFileSync(path.join(__dirname, '..', 'cartes.webp'), Buffer.from(out[1], 'base64'));
