import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = ['test', 'tests'].includes(path.basename(here)) ? path.resolve(here, '..') : here;
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');

function printBlocks(css) {
  const blocks = [];
  const re = /@media\s+(?:only\s+)?print\b[^{]*\{/gi;
  for (const match of css.matchAll(re)) {
    const start = match.index + match[0].length;
    let depth = 1;
    let end = start;
    while (end < css.length && depth > 0) {
      if (css[end] === '{') depth += 1;
      if (css[end] === '}') depth -= 1;
      end += 1;
    }
    blocks.push(css.slice(start, end - 1));
  }
  return blocks.join('\n');
}

test('static accessibility and print integrity', () => {
  const sources = [
  "styles.css"
  ].map(read);
  const printCss = printBlocks(sources.join('\n'));
  assert.notEqual(printCss, '', 'an @media print block is present');
  assert.match(printCss, /@page/, 'print block defines page margins');
  assert.match(printCss, /background:\s*(?:#fff|#ffffff|white)\b/, 'print resets ink-heavy surfaces to white paper');
  assert.match(printCss, /color:\s*(?:#111|#111111|black)\b/, 'print resets text to dark ink');
  assert.match(printCss, /button[\s\S]*display:\s*none !important/, 'print hides interactive buttons');
  assert.match(printCss, /max-height:\s*none !important/, 'print keeps scrollable content unclipped');
  assert.match(printCss, /overflow:\s*visible !important/, 'print makes clipped overflow visible');

});

test('package test script runs every checked-in node test module', () => {
  assert.match(read('package.json'), /"test"\s*:\s*"node --test tests\/serve\.test\.mjs tests\/static-integrity\.test\.mjs tests\/social-metadata\.test\.mjs tests\/titration\.test\.js"/, 'npm test enumerates every checked-in test file for Node 22 and 24 compatibility');
});

test('static page declares a tight offline content security policy', () => {
  const html = read('index.html');
  const csp = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1] ?? '';
  assert.notEqual(csp, '', 'CSP meta policy is present');
  assert.match(csp, /default-src 'self'/, 'default source is self');
  assert.match(csp, /object-src 'none'/, 'plugins and embedded objects are blocked');
  assert.match(csp, /base-uri 'none'/, 'base URL rewriting is blocked');
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/, 'CSP does not allow inline script or eval');
});

test('browser automation scripts never copy or inspect browser credential stores', () => {
  const scripts = readdirSync(path.join(root, 'scripts'))
    .filter((name) => /\.(?:mjs|js|cjs|py)$/.test(name));
  assert.ok(scripts.length > 0, 'scripts directory is present');
  for (const name of scripts) {
    const source = read(path.join('scripts', name));
    for (const forbidden of ['Local State', 'Login Data', 'Cookies-journal', 'Network.getAllCookies']) {
      assert.equal(source.includes(forbidden), false, `${name} must not reference ${forbidden}`);
    }
  }
});

test('app rendering uses DOM text APIs instead of HTML injection sinks', () => {
  assert.doesNotMatch(read('app.js'), /\.innerHTML\s*=/, 'app.js never assigns innerHTML');
  assert.doesNotMatch(read('app.js'), /insertAdjacentHTML|outerHTML|document\.write/, 'app.js never uses another HTML injection sink');
});
