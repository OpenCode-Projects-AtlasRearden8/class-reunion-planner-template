'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const html = read('index.html');
const css = read('css/styles.css');
const printCss = read('css/print.css');
const readme = read('README.md');
const license = read('LICENSE');

const sectionIds = ['overview', 'schedule', 'rsvp', 'lodging', 'memories', 'budget', 'contacts'];

function collectIds(source) {
  return [...source.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
}

function collectRefs(source) {
  return [...source.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
}

function numericCells(block) {
  return [...block.matchAll(/<td class="num">([^<]+)<\/td>/g)]
    .map((match) => Number(match[1].replace(/[^0-9]/g, '')));
}

test('the project ships every required file', () => {
  const required = [
    'index.html',
    'css/styles.css',
    'css/print.css',
    'tests/site.test.js',
    'package.json',
    'README.md',
    'LICENSE',
    'idea.md',
    'STATUS.md'
  ];

  for (const file of required) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} should exist`);
  }
});

test('index.html is a complete, accessible static page', () => {
  assert.match(html, /^<!doctype html>\s*<html lang="en">/i);
  assert.match(html, /<meta charset="utf-8">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  assert.match(html, /<title>[^<]*Class of 2007[^<]*Reunion[^<]*<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]{40,}">/);
  assert.match(html, /<a class="skip-link" href="#main">Skip to main content<\/a>/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /<header class="site-header">/);
  assert.match(html, /<nav class="site-nav" aria-label="[^"]+">/);
  assert.match(html, /<footer class="site-footer">/);
  assert.match(html, /<p class="print-only">/);

  const h1Count = (html.match(/<h1\b/g) || []).length;
  assert.equal(h1Count, 1, 'the page should have exactly one h1');
});

test('all required page sections are present, labelled, and linked', () => {
  for (const id of sectionIds) {
    assert.match(html, new RegExp(`<section[^>]*\\bid="${id}"[^>]*>`), `missing section #${id}`);
    assert.match(html, new RegExp(`aria-labelledby="${id}-title"`), `section #${id} is not labelled`);
    assert.match(html, new RegExp(`<h[12] id="${id}-title"`), `section #${id} needs a heading`);
  }

  const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/);
  assert.ok(nav, 'navigation should exist');
  for (const id of sectionIds) {
    assert.match(nav[0], new RegExp(`href="#${id}"`), `navigation should link to #${id}`);
  }
});

test('roster, budget, and income tables are fully labelled', () => {
  const tableCount = (html.match(/<table\b/g) || []).length;
  const captionCount = (html.match(/<caption\b/g) || []).length;
  const regionCount = (html.match(/role="region"/g) || []).length;

  assert.ok(tableCount >= 3, 'expected roster, expense, and income tables');
  assert.equal(captionCount, tableCount, 'every table needs a caption');
  assert.equal(regionCount, tableCount, 'every table needs a scrollable region');

  const headerTags = [...html.matchAll(/<th\b[^>]*>/g)].map((match) => match[0]);
  assert.ok(headerTags.length > 20, 'tables should contain a meaningful set of headers');
  for (const tag of headerTags) {
    assert.match(tag, /scope="(?:col|row)"/, `header cell lacks scope: ${tag}`);
  }
});

test('the budget table totals are arithmetically correct', () => {
  const expenseTable = html.match(/<table>\s*<caption>Expense plan[\s\S]*?<\/table>/);
  assert.ok(expenseTable, 'expense table should exist');

  const expenseBody = expenseTable[0].match(/<tbody>([\s\S]*?)<\/tbody>/);
  const expenseFoot = expenseTable[0].match(/<tfoot>([\s\S]*?)<\/tfoot>/);
  assert.ok(expenseBody && expenseFoot, 'expense table needs body and total rows');

  const data = numericCells(expenseBody[1]);
  const totals = numericCells(expenseFoot[1]);
  assert.ok(data.length > 0, 'expense table should contain data rows');
  assert.equal(data.length % 4, 0, 'every expense row needs four numeric columns');
  assert.equal(totals.length, 4, 'expense total row needs four numeric columns');

  const rowCount = data.length / 4;
  for (let column = 0; column < 4; column += 1) {
    let sum = 0;
    for (let row = 0; row < rowCount; row += 1) {
      sum += data[row * 4 + column];
    }
    assert.equal(totals[column], sum, `expense column ${column} should add up`);
  }

  const incomeTable = html.match(/<table>\s*<caption>Expected income[\s\S]*?<\/table>/);
  assert.ok(incomeTable, 'income table should exist');
  assert.match(incomeTable[0], /178 seats at \$60 average/);

  const incomeBody = incomeTable[0].match(/<tbody>([\s\S]*?)<\/tbody>/);
  const incomeFoot = incomeTable[0].match(/<tfoot>([\s\S]*?)<\/tfoot>/);
  assert.ok(incomeBody && incomeFoot, 'income table needs body and summary rows');

  const sources = numericCells(incomeBody[1]);
  const summary = numericCells(incomeFoot[1]);
  assert.equal(sources.length, 3, 'income table should list three sources');
  assert.equal(summary.length, 3, 'income summary should list total, expenses, and surplus');
  assert.equal(summary[0], sources.reduce((sum, amount) => sum + amount, 0), 'income total should add up');
  assert.equal(summary[2], summary[0] - summary[1], 'projected surplus should equal income minus expenses');
});

test('internal links and local asset references resolve', () => {
  const ids = collectIds(html);
  assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');

  for (const ref of collectRefs(html)) {
    if (/^mailto:/i.test(ref)) {
      assert.match(ref, /^mailto:[^@]+@example\.com$/, 'sample email addresses must use example.com');
      continue;
    }
    if (/^tel:/i.test(ref)) {
      continue;
    }

    assert.doesNotMatch(ref, /^[a-z][a-z0-9+.-]*:/i, `unexpected URL scheme in ${ref}`);
    assert.doesNotMatch(ref, /^\/\//, `protocol-relative URL is not allowed: ${ref}`);

    const [filePart, hash] = ref.split('#');
    let targetIds = ids;

    if (filePart) {
      const targetPath = path.join(root, decodeURIComponent(filePart));
      assert.ok(fs.existsSync(targetPath), `missing local file referenced by ${ref}`);
      if (/\.html?$/i.test(filePart)) {
        targetIds = collectIds(read(filePart));
      }
    }

    if (hash) {
      assert.ok(targetIds.includes(hash), `missing anchor target #${hash}`);
    }
  }
});

test('sample contact data uses reserved domains and fictional phone numbers', () => {
  const emails = [...html.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)]
    .map((match) => match[0]);
  assert.ok(emails.length >= 7, 'sample contacts should include shared committee inboxes');
  for (const email of emails) {
    assert.match(email, /@example\.com$/, `sample email must use example.com: ${email}`);
  }

  const phones = [...html.matchAll(/\(\d{3}\)\s\d{3}-\d{4}/g)].map((match) => match[0]);
  assert.ok(phones.length >= 3, 'sample contacts and venues should include phone numbers');
  for (const phone of phones) {
    assert.match(phone, /^\(555\)/, `sample phone must use the fictional 555 range: ${phone}`);
  }
});

test('the page is self-contained and makes no network requests', () => {
  assert.doesNotMatch(html, /<script\b/i, 'no scripts are needed');
  assert.doesNotMatch(html, /\b(?:href|src)="https?:\/\//i, 'no remote links or assets in the page');
  assert.doesNotMatch(html, /javascript:/i, 'no javascript URLs');
  assert.doesNotMatch(css, /@import|https?:\/\//i, 'screen CSS must not import or fetch remote resources');
  assert.doesNotMatch(printCss, /@import|https?:\/\//i, 'print CSS must not import or fetch remote resources');
});

test('the dedicated print stylesheet is linked and print-ready', () => {
  assert.match(html, /<link rel="stylesheet" href="css\/styles\.css">/);
  assert.match(html, /<link rel="stylesheet" href="css\/print\.css" media="print">/);

  assert.ok(printCss.length > 800, 'print stylesheet should be substantive');
  assert.match(printCss, /@page\s*\{/);
  assert.match(printCss, /@media print\s*\{/);
  assert.match(printCss, /\.site-nav[\s\S]*?display:\s*none\s*!important/);
  assert.match(printCss, /\.print-only[\s\S]*?display:\s*block\s*!important/);
  assert.match(printCss, /thead\s*\{[\s\S]*?display:\s*table-header-group/);
  assert.match(printCss, /(?:break-inside|page-break-inside):\s*avoid/);
  assert.match(printCss, /background:\s*#fff/);
  assert.match(css, /\.print-only\s*\{\s*display:\s*none/);
});

test('README contains copy-paste usage and offline test commands', () => {
  assert.match(readme, /^# Class Reunion Planner Template$/m);
  assert.match(readme, /^## Requirements$/m);
  assert.match(readme, /^## Usage$/m);
  assert.match(readme, /^### Editing map$/m);
  assert.match(readme, /^### Troubleshooting$/m);
  assert.match(readme, /cd class-reunion-planner-template/);
  assert.match(readme, /python3 -m http\.server 8000/);
  assert.match(readme, /npm test/);
  assert.match(readme, /node --test/);
  assert.match(readme, /Asdale Dynamics, LLC/);
  assert.match(readme, /MIT License/);
});

test('STATUS.md documents the build, run steps, verification, and gaps', () => {
  const status = read('STATUS.md');
  for (const heading of ['## What was built', '## How to run', '## Verification results', '## Known gaps']) {
    assert.match(status, new RegExp(`^${heading}$`, 'm'), `STATUS.md is missing ${heading}`);
  }
  assert.match(status, /npm test/);
  assert.match(status, /python3 -m http\.server 8000/);
});

test('the license uses the required copyright line', () => {
  const lines = license.trim().split(/\r?\n/);
  assert.equal(lines[0], 'MIT License');
  assert.ok(
    lines.includes('Copyright (c) 2026 Asdale Dynamics, LLC'),
    'LICENSE must include the exact Asdale Dynamics copyright line'
  );
});

test('package metadata supports offline testing with no dependencies', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.private, true);
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.scripts.test, 'node --test');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test('no workflows, secrets, or unfinished content markers are present', () => {
  assert.equal(fs.existsSync(path.join(root, '.github', 'workflows')), false);

  const files = [
    'index.html',
    'css/styles.css',
    'css/print.css',
    'README.md',
    'LICENSE',
    'package.json',
    'idea.md',
    'STATUS.md'
  ];

  const secretPatterns = [
    /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/,
    /AKIA[0-9A-Z]{16}/,
    /ghp_[A-Za-z0-9]{30,}/,
    /sk-[A-Za-z0-9]{20,}/,
    /(?:api[_-]?key|secret|password)\s*[:=]\s*["'][^"']+["']/i
  ];

  const fillerWord = [108, 111, 114, 101, 109].map((code) => String.fromCharCode(code)).join('');
  const fillerWordTwo = [105, 112, 115, 117, 109].map((code) => String.fromCharCode(code)).join('');
  const unfinishedMarkers = new RegExp(
    [fillerWord, fillerWordTwo].join('\\s+') +
      '|' + ['TO', 'DO'].join('') +
      '|' + ['place', 'holder'].join('') +
      '|' + ['FIX', 'ME'].join(''),
    'i'
  );

  for (const file of files) {
    const content = read(file);
    for (const pattern of secretPatterns) {
      assert.doesNotMatch(content, pattern, `${file} should not contain secret-shaped text`);
    }
    assert.doesNotMatch(content, unfinishedMarkers, `${file} should not contain unfinished markers`);
  }
});
