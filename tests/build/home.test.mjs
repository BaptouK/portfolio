import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPage } from './dist.mjs';
import { projets } from './content.mjs';
import { buildWithFixture } from './fixture-build.mjs';

const DISPONIBLE = /DISPONIBLE = true/.test(readFileSync('src/config.ts', 'utf8'));

const texts = (html, re) => [...html.matchAll(re)].map(m => m[1].trim());

test('home shows availability, name, photo', async () => {
  const h = await readPage('/');
  assert.equal(/Ouvert à de nouvelles missions/.test(h), DISPONIBLE);
  assert.match(h, /<h1[^>]*>\s*Baptiste Dupuis\s*<\/h1>/);
  assert.match(h, /<source media="\(min-width: 761px\)" srcset="\/photo\/baptiste\.webp"/);
  assert.match(h, /<img[^>]*alt="Baptiste Dupuis"/);
});

test('drafts are excluded from the production build', async () => {
  const h = await readPage('/');
  for (const d of projets().filter(p => p.statut === 'brouillon')) {
    assert.doesNotMatch(h, new RegExp(`href="/projets/${d.id}/"`), `draft ${d.id} is linked`);
  }
  assert.doesNotMatch(h, /À collecter/);
});

test('pro section shows only when a pro project is published', async () => {
  const pros = projets().filter(p => p.type === 'pro' && p.statut === 'publie');
  assert.equal(/id="pro"/.test(await readPage('/')), pros.length > 0);
});

test('pro cards carry no DA mark', () => {
  const r = buildWithFixture('valid-pro.md');
  assert.equal(r.status, 0, r.output.slice(-800));
  const h = readFileSync(`${r.outDir}/index.html`, 'utf8');
  const card = [...h.matchAll(/<a class="procard"[^>]*>([\s\S]*?)<\/a>/g)].map(m => m[1]).find(c => c.includes('Client témoin'));
  assert.ok(card, 'fixture card missing');
  assert.doesNotMatch(card, /<svg/);
});

test('software index lists published perso projects in order', async () => {
  const h = await readPage('/');
  const expected = projets().filter(p => p.type === 'perso' && p.statut === 'publie');
  assert.deepEqual(texts(h, /<span class="rn">([^<]+)<\/span>/g), expected.map(p => p.nom));
  for (const p of expected) assert.match(h, new RegExp(`<a class="row" href="/projets/${p.id}/"`));
});

test('aussi lists cite and bientot with a badge on bientot', async () => {
  const h = await readPage('/');
  const block = h.match(/<ul class="aussi"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? '';
  const expected = projets().filter(p => p.statut === 'cite' || p.statut === 'bientot');
  assert.deepEqual(texts(block, /<strong>([^<]+)<\/strong>/g), expected.map(p => p.nom));
  const items = [...block.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1]);
  expected.forEach((p, i) => assert.equal(/class="soon"/.test(items[i]), p.statut === 'bientot', p.nom));
});

test('contact block offers address, LinkedIn, GitHub and CV', async () => {
  const h = await readPage('/');
  const block = h.match(/id="contact"([\s\S]*?)<\/section>/)?.[1] ?? '';
  for (const label of ['LinkedIn', 'GitHub', 'CV']) assert.match(block, new RegExp(label));
  assert.match(block, /data-copy="[^"@]+@[^"]+"/);
});

test('contact closes on the positioning line and the DA mark', async () => {
  const h = await readPage('/');
  const block = h.match(/id="contact"([\s\S]*?)<\/section>/)?.[1] ?? '';
  const sign = block.match(/<div class="sign"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
  assert.match(sign.replace(/<[^>]+>/g, ''), /Sérieux dans ce que je livre, curieux de ce qui vient\./);
  assert.match(sign, /<svg[^>]*class="mark"/);
});

test('the software section is named "Mes projets", in the menu and the hero too', async () => {
  const h = await readPage('/');
  assert.match(h, /<section id="projets">\s*<div class="wrap">\s*<p class="label">Mes projets<\/p>/);
  assert.match(h, /<a href="\/#projets">Projets<\/a>/);
  assert.match(h, /href="#projets">Voir mes projets<\/a>/);
  assert.doesNotMatch(h, /#logiciels|>Mes logiciels<|>Logiciels<|Voir mes logiciels/);
});

test('the menu leads to the contact; the CV is a plain link', async () => {
  const h = await readPage('/');
  const nav = h.match(/<nav class="top"[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.match(nav, /<a class="btn outline" href="\/#contact">Me contacter<\/a>/);
  assert.match(nav, /<a href="\/cv\/[^"]+\.pdf">CV<\/a>/);
  assert.doesNotMatch(nav, />Contact</);
});

test('"Mes technologies" lists the tool logos, each one named, between projects and contact', async () => {
  const h = await readPage('/');
  const block = h.match(/<section id="technos">([\s\S]*?)<\/section>/)?.[1] ?? '';
  assert.match(block, /<p class="label">Technos<\/p>\s*<h2>Mes technologies<\/h2>/);
  const items = [...block.matchAll(/<li title="([^"]+)"[^>]*>\s*<svg[^>]*aria-label="([^"]+)"/g)];
  assert.equal(items.length, 22);
  for (const [, title, label] of items) assert.equal(title, label);
  // One run of logos, sorted by kind: languages, front, back and data, infra, tooling.
  assert.deepEqual(items.map(i => i[1]), [
    'TypeScript', 'Rust', 'Java', 'PHP',
    'React', 'Angular',
    'Node.js', 'Spring', 'PostgreSQL', 'MySQL', 'MongoDB',
    'Docker', 'Proxmox', 'Traefik', 'WireGuard', 'Debian', 'Linux', 'Grafana', 'Prometheus',
    'Git', 'GitLab', 'Claude',
  ]);
  assert.equal((block.match(/<ul class="logos"/g) ?? []).length, 1, 'a single list, no theme rows');
  assert.doesNotMatch(block, /<h3/);
  assert.ok(h.indexOf('id="projets"') < h.indexOf('id="technos"') && h.indexOf('id="technos"') < h.indexOf('id="contact"'));
});

test('"Mon parcours" sits after the missions: a work list, then a school list, from the CV', async () => {
  const h = await readPage('/');
  const block = h.match(/<section id="parcours">([\s\S]*?)<\/section>/)?.[1] ?? '';
  assert.match(block, /<p class="label">Parcours<\/p>\s*<h2>Mon parcours<\/h2>/);
  assert.deepEqual(texts(block, /<h3[^>]*>([^<]+)<\/h3>/g), ['Professionnel', 'Études']);
  assert.deepEqual(texts(block, /<span class="en"[^>]*>([^<]+)<\/span>/g).map(t => t.replace('&#39;', "'")), [
    'Netir', '97immo', 'Sup de Vinci, Nantes', 'CCNA1, Cisco', "Lycée Jeanne d'Arc, Brétigny-sur-Orge",
  ]);
  assert.match(block, /mention assez bien/);
  assert.doesNotMatch(block, /Phénix/);
  // Right after the hero, or after "Missions" once a pro page is published.
  const before = /id="pro"/.test(h) ? 'id="pro"' : 'class="hero"';
  assert.ok(h.indexOf(before) < h.indexOf('id="parcours"') && h.indexOf('id="parcours"') < h.indexOf('id="projets"'));
  assert.match(h, /<a href="\/#parcours">Parcours<\/a>/);
});

test('a parcours line links to its project page only when that page is published', async () => {
  const h = await readPage('/');
  const block = h.match(/<section id="parcours">([\s\S]*?)<\/section>/)?.[1] ?? '';
  const published = new Set(projets().filter(p => p.statut === 'publie').map(p => p.id));
  for (const id of ['netir', '97immo']) {
    assert.equal(block.includes(`href="/projets/${id}/"`), published.has(id), id);
  }
});

test('school and certification lines link out, the lycée does not', async () => {
  const h = await readPage('/');
  const block = h.match(/<section id="parcours">([\s\S]*?)<\/section>/)?.[1] ?? '';
  const items = [...block.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1]);
  const item = name => items.find(i => i.includes(name)) ?? '';
  assert.match(item('Sup de Vinci'), /<a href="https:\/\/www\.supdevinci\.fr\/"/);
  assert.match(item('CCNA1'), /<a href="https:\/\/www\.netacad\.com\/courses\/ccna-introduction-networks"/);
  assert.doesNotMatch(item('Lycée'), /<a /);
  assert.doesNotMatch(item('Lycée'), /class="arr"/);
});
