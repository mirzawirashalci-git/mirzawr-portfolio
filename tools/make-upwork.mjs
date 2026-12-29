// Builds upwork.html (mirzawr.com/upwork) from index.html.
// The Upwork version has no off-platform contact info: no Connect section,
// no email copy; both "Let's talk" buttons open Mirza's Upwork profile.
// It is hidden from search engines and not linked from the main site.
//
// Run after every change to index.html:   node tools/make-upwork.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const UPWORK = 'https://www.upwork.com/freelancers/~01f1981e86b256d093';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(join(root, 'index.html'), 'utf8');

// Each step must match, otherwise stop (index.html changed shape — fix this script).
const step = (name, re, to, expected) => {
  const n = [...html.matchAll(new RegExp(re.source, 'g'))].length;
  if (n !== expected) throw new Error(`[${name}] expected ${expected} match(es), found ${n}`);
  html = html.replace(re, to);
};

// 1. Hide from search engines
step('noindex', /(<meta name="viewport"[^>]*>)/, '$1\n<meta name="robots" content="noindex, nofollow">', 1);

// 2. Remove the Connect section (email, GitHub, LinkedIn, Instagram)
step('connect', /\n  <!-- CONNECT -->\n  <section id="connect">[\s\S]*?<\/section>\n/, '\n', 1);

// 3. "Let's talk" buttons -> link to the Upwork profile
step('talk-open', /<button class="btn-talk js-talk" type="button">/g,
  `<a class="btn-talk" href="${UPWORK}" target="_blank" rel="noopener">`, 2);
step('talk-close', /(<a class="btn-talk"[\s\S]*?<span>Let’s talk<\/span>\n\s*)<\/button>/g, '$1</a>', 2);

// 3b. Envelope icon -> Upwork logo (tools/upwork-icon.svg, traced from Mirza's logo file)
const ICON = readFileSync(join(root, 'tools/upwork-icon.svg'), 'utf8').trim();
step('icon', /(<a class="btn-talk"[^>]*>\s*)<svg viewBox="0 0 17 17"[\s\S]*?<\/svg>/g, `$1${ICON}`, 2);

// 4. Remove the email address and the copy-email behaviour
step('email', /const EMAIL = '[^']*';/, "const EMAIL = '';", 1);
step('copy', /\n  \$\$\('\.js-talk, \.js-copy'\)\.forEach\(b => b\.addEventListener\('click', copyEmail\)\);/, '', 1);

// 5. Games: their Back button returns to /upwork instead of the main site
step('games', /href="\/(kaiju-roar|paws-panic|smash-monday)"/g, 'href="/$1?from=upwork"', 3);

// 6. Anemone Cove is hidden here: the game file is kept as-is and its only
//    exit ("Go to mirzawr.com") leads to the main site, which has contact info.
step('anemone', /\n      <a class="ico" data-art="anemone" href="\/anemone-cove">[\s\S]*?<\/a>(?=\n)/, '', 1);

// Final safety check: no contact info left
for (const bad of ['@gmail', 'mailto:', 'linkedin.com', 'instagram.com', 'github.com', 'js-copy', 'js-talk']) {
  if (html.includes(bad)) throw new Error(`contact info still present: ${bad}`);
}

writeFileSync(join(root, 'upwork.html'), html);
console.log('upwork.html written');
