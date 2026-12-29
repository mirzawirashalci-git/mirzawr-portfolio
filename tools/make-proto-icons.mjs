// PROTOTYPE ONLY: builds proto-icons.html from index.html, with the Personal Projects cards
// replaced by the three moving-icon layouts. index.html itself is not touched.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(join(root, 'index.html'), 'utf8');
const step = (name, re, to) => { if (!re.test(html)) throw new Error('no match: ' + name); html = html.replace(re, to); };
step('noindex', /(<meta name="viewport"[^>]*>)/, '$1\n<meta name="robots" content="noindex, nofollow">');
step('css', /<\/head>/, '<link rel="stylesheet" href="/proto/icons.css">\n</head>');
step('cards', /<div class="pgrid">[\s\S]*?\n    <\/div>\n  <\/section>/, () => '<div class="pv pv-a"><div class="dock-row"></div></div>\n    <div class="pv pv-b"><div class="home-grid"></div></div>\n    <div class="pv pv-c"><div class="loose"></div></div>\n  </section>');
// the kaiju sprites are taken straight from the game
const game = readFileSync(join(root, 'kaiju-roar.html'), 'utf8');
const rows = n => JSON.stringify([...game.match(new RegExp(`const ${n} = \\[[^\\n]*\\n([\\s\\S]*?)\\n\\];`))[1].matchAll(/"([^"]+)"/g)].map(m => m[1]));
step('js', /<\/body>/, () => `<script>window.KAIJU_REX=${rows('REX')};window.KAIJU_ROAR=${rows('REX_ROAR')};</script>\n<script src="/proto/icons.js"></script>\n</body>`);
writeFileSync(join(root, 'proto-icons.html'), html);
console.log('proto-icons.html written');
