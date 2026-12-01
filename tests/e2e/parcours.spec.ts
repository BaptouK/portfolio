import { test, expect, chromium, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

const EMAIL = readFileSync('src/config.ts', 'utf8').match(/email: '([^']+)'/)![1];
const projectRoutes = () => readdirSync('dist/projets').map(id => `/projets/${id}/`);

test('home to project and back', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('a.row').first();
  const name = (await first.locator('.rn').textContent())!.trim();
  await first.click();
  await expect(page.locator('h1')).toHaveText(name);
  await page.getByRole('link', { name: '← Tous les projets' }).click();
  await expect(page.locator('h1.name')).toHaveText('Baptiste Dupuis');
});

test('copy writes the address', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.locator('button.copy').click();
  await expect(page.locator('button.copy .k')).toHaveText('copié');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
});

test('copy falls back when clipboard is denied', async () => {
  // A plain-http origin that is not localhost is not a secure context: the browser exposes no
  // clipboard API there, which is the real failure we want to survive.
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP portfolio.test 127.0.0.1'] });
  const page = await browser.newPage();
  await page.goto('http://portfolio.test:4321/');
  expect(await page.evaluate(() => window.isSecureContext)).toBe(false);
  await page.locator('button.copy').click();
  await expect(page.locator('button.copy .k')).toHaveText("sélectionnez l'adresse");
  await expect(page.locator('button.copy .addr')).toHaveText(EMAIL);
  expect(await page.evaluate(() => String(window.getSelection()))).toBe(EMAIL);
  await browser.close();
});

test('no horizontal overflow at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', ...projectRoutes()]) {
    await page.goto(route);
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw, route).toBeLessThanOrEqual(cw);
  }
});

test('on a phone the photo is hidden and "Aussi" reads as a list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.hero .photo')).toBeHidden();
  await expect(page.locator('nav.top').getByRole('link', { name: 'Me contacter' })).toBeVisible();
  const items = await page.locator('.aussi li').evaluateAll(els => els.map(e => e.getBoundingClientRect()).map(r => ({ x: Math.round(r.x), y: Math.round(r.y), bottom: Math.round(r.bottom) })));
  expect(items.length).toBeGreaterThan(1);
  // One item per line, all aligned on the same left edge, none overlapping the next.
  for (const it of items) expect(it.x).toBe(items[0].x);
  for (let i = 1; i < items.length; i++) expect(items[i].y).toBeGreaterThanOrEqual(items[i - 1].bottom);
});

test('contact lands right under the sticky nav', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByRole('link', { name: 'Me proposer une mission' }).click();
    await expect(page).toHaveURL(/#contact$/);
    const nav = (await page.locator('nav.top').boundingBox())!;
    const navBottom = nav.y + nav.height;
    const top = await page.evaluate(() => document.getElementById('contact')!.getBoundingClientRect().top);
    expect(Math.abs(top - navBottom), `${width}px`).toBeLessThanOrEqual(1);
  }
});

test('contact, signature and footer fill one desktop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Me proposer une mission' }).click();
  const sign = (await page.locator('#contact .sign').boundingBox())!;
  const footer = (await page.locator('.fin > footer').boundingBox())!;
  // The footer ends exactly at the bottom of the screen...
  expect(Math.abs(footer.y + footer.height - 900)).toBeLessThanOrEqual(1);
  // ...and the signature sits right above it: #contact padding-bottom (40px) plus its border (1px).
  expect(Math.abs(footer.y - (sign.y + sign.height) - 41)).toBeLessThanOrEqual(1);
});

test('home and project pages keep a contentinfo landmark', async ({ page }) => {
  for (const route of ['/', ...projectRoutes()]) {
    await page.goto(route);
    await expect(page.getByRole('contentinfo'), route).toHaveCount(1);
  }
});

// WCAG relative luminance of a computed `rgb(r, g, b)` colour.
const lum = (rgb: string) => rgb.match(/\d+/g)!.slice(0, 3).map(Number).map(v => v / 255)
  .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pageBg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('theme follows the system when nothing is chosen', async ({ page }) => {
  for (const [scheme, bg] of [['dark', 'rgb(17, 17, 17)'], ['light', 'rgb(255, 255, 255)']] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
    expect(await pageBg(page)).toBe(bg);
  }
});

test('the theme button forces the other theme and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const btn = page.getByRole('button', { name: 'Passer en sombre' });
  await btn.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Passer en clair' })).toBeVisible();
  await page.goto('/projets/' + projectRoutes()[0].split('/')[2] + '/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // The stored choice wins over the system.
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the theme button stays reachable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('button.theme')).toBeVisible();
});

test('every logo corner reaches 3:1 on the page, in both themes', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const route of ['/', ...projectRoutes()]) {
      await page.goto(route);
      const bg = await pageBg(page);
      const corners = await page.locator('svg.mark .corner').evaluateAll(els => els.map(e => getComputedStyle(e).stroke));
      expect(corners.length, route).toBeGreaterThan(0);
      for (const c of corners) expect(ratio(c, bg), `${scheme} ${route} ${c}`).toBeGreaterThanOrEqual(3);
    }
  }
});

test('each software row carries its colour as a stroke over the logo', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const rows = await page.locator('a.row').evaluateAll(els => els.map(e => ({
      bar: getComputedStyle(e, '::before').backgroundColor,
      corner: getComputedStyle(e.querySelector('svg.mark .corner')!).stroke,
    })));
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.bar, scheme).toBe(r.corner);
  }
});

test('the hero texture is a dot field', async ({ page }) => {
  await page.goto('/');
  const img = await page.locator('.hero .texture').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(img).toContain('radial-gradient');
});

// emulateMedia resolves before the document handles the change: wait until matchMedia reports the
// new scheme and a frame has passed, so a stale data-theme cannot satisfy the assertion by luck.
async function flipSystem(page: Page, target: Page | import('@playwright/test').Frame, scheme: 'light' | 'dark') {
  await page.emulateMedia({ colorScheme: scheme });
  await expect.poll(() => target.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(scheme === 'dark');
  await target.evaluate(() => new Promise(r => requestAnimationFrame(() => r(null))));
}
const themeOf = (target: Page | import('@playwright/test').Frame) => target.evaluate(() => document.documentElement.dataset.theme);

test('a stored light choice wins over a dark system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Passer en clair' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('an unknown stored value falls back to the system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('theme', 'Dark'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('an open page follows a system flip, unless a choice is stored', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('button.theme')).toHaveAttribute('aria-label', 'Passer en clair');
  await page.locator('button.theme').click();
  await flipSystem(page, page, 'light');
  await flipSystem(page, page, 'dark');
  expect(await themeOf(page)).toBe('light');
  await expect(page.locator('button.theme')).toHaveAttribute('aria-label', 'Passer en sombre');
});

test('a choice made in another tab reaches the open ones', async ({ context }) => {
  const [a, b] = [await context.newPage(), await context.newPage()];
  for (const p of [a, b]) { await p.emulateMedia({ colorScheme: 'light' }); await p.goto('/'); }
  await a.locator('button.theme').click();
  await expect(b.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(b.locator('button.theme')).toHaveAttribute('aria-label', 'Passer en clair');
});

test('going back after a theme change shows the new theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.goto(projectRoutes()[0]);
  await page.locator('button.theme').click();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('without storage, a click still holds against a system flip', async ({ page }) => {
  // A sandboxed frame without allow-same-origin has an opaque origin: localStorage throws there.
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/404.html');
  await page.evaluate(() => { document.body.innerHTML = '<iframe sandbox="allow-scripts" src="/" style="width:1200px;height:800px"></iframe>'; });
  const frame = page.frameLocator('iframe');
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'light');
  // Preconditions: storage really throws here, and the frame does follow the system.
  const handle = page.frames().find(f => f !== page.mainFrame())!;
  expect(await handle.evaluate(() => { try { localStorage.getItem('theme'); return 'ok'; } catch { return 'throws'; } })).toBe('throws');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'light');
  await frame.locator('button.theme').click();
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'dark');
  await flipSystem(page, handle, 'dark');
  await flipSystem(page, handle, 'light');
  expect(await themeOf(handle)).toBe('dark');
  await expect(frame.locator('button.theme')).toHaveAttribute('aria-label', 'Passer en clair');
});

test('without JavaScript the inert theme button is hidden', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://localhost:4321/');
  await expect(page.locator('button.theme')).toBeHidden();
  await context.close();
});

test('the dark theme reads the dark-adjusted colours', async ({ page }) => {
  // Published colours happen to pass on both backgrounds (--cl = --cd): give one row distinct
  // values to prove each theme picks its own.
  for (const [scheme, expected] of [['light', 'rgb(1, 2, 3)'], ['dark', 'rgb(4, 5, 6)']] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const got = await page.locator('a.row').first().evaluate(row => {
      for (const el of [row as HTMLElement, row.querySelector<SVGElement>('svg.mark')!]) {
        el.style.setProperty('--cl', 'rgb(1, 2, 3)');
        el.style.setProperty('--cd', 'rgb(4, 5, 6)');
      }
      return [getComputedStyle(row, '::before').backgroundColor, getComputedStyle(row.querySelector('svg.mark .corner')!).stroke];
    });
    expect(got, scheme).toEqual([expected, expected]);
  }
});

test('hovering a software row speaks its colour and steps the arrow aside', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('a.row').first();
  await row.hover();
  await page.waitForTimeout(300);
  const [bar, arrow, transform] = await row.evaluate(r => {
    const a = getComputedStyle(r.querySelector('.arr')!);
    return [getComputedStyle(r, '::before').backgroundColor, a.color, a.transform];
  });
  expect(arrow).toBe(bar);
  expect(transform).toBe('matrix(1, 0, 0, 1, 6, -6)');
});

test('a linked parcours line fills on hover and steps its arrow aside; the lycée stays still', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#parcours li > a').first();
  const before = await card.evaluate(a => getComputedStyle(a).backgroundColor);
  await card.hover();
  await page.waitForTimeout(300);
  const [bg, transform, surface] = await card.evaluate(a => [
    getComputedStyle(a).backgroundColor,
    getComputedStyle(a.querySelector('.arr')!).transform,
    getComputedStyle(document.documentElement).getPropertyValue('--surface').trim(),
  ]);
  expect(bg).not.toBe(before);
  expect(surface).not.toBe('');
  expect(transform).toBe('matrix(1, 0, 0, 1, 6, -6)');
  const lycee = page.locator('#parcours li', { hasText: 'Lycée' });
  await expect(lycee.locator('a')).toHaveCount(0);
});

test('each section label carries a touch of cobalt, in both themes', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const bg = await pageBg(page);
    const marks = await page.locator('section .label').evaluateAll(els => els.map(e => {
      const a = getComputedStyle(e, '::after');
      return { text: e.textContent, color: a.backgroundColor, width: a.width, height: a.height };
    }));
    expect(marks.map(m => m.text), scheme).toEqual(expect.arrayContaining(['Mes projets', 'Contact']));
    for (const m of marks) {
      expect(m.color, `${scheme} ${m.text}`).toBe('rgb(43, 80, 230)');
      expect([m.width, m.height]).toEqual(['24px', '3px']);
      expect(ratio(m.color, bg), `${scheme} ${m.text}`).toBeGreaterThanOrEqual(3);
    }
  }
});

test('key words and the email speak cobalt, readable in both themes', async ({ page }) => {
  for (const [scheme, cobalt] of [['light', 'rgb(43, 80, 230)'], ['dark', 'rgb(85, 115, 235)']] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const bg = await pageBg(page);
    const words = await page.locator('.kw, a.talk').evaluateAll(els => els.map(e => [e.textContent, getComputedStyle(e).color]));
    expect(words.map(w => w[0])).toEqual(expect.arrayContaining(['Full-Stack', 'freelance', 'Parlons-en.', 'Sérieux', 'curieux']));
    for (const [text, color] of words) {
      expect(color, `${scheme} ${text}`).toBe(cobalt);
      expect(ratio(color!, bg), `${scheme} ${text}`).toBeGreaterThanOrEqual(4.5);
    }
    const addr = await page.locator('button.copy .addr').evaluate(e => [getComputedStyle(e).color, getComputedStyle(e).fontWeight]);
    expect(addr, scheme).toEqual([cobalt, '600']);
  }
});

test('"Parlons-en." opens the mail client', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact a.talk')).toHaveAttribute('href', `mailto:${EMAIL}`);
});

test('the menu offers "Me contacter", which lands on the contact', async ({ page }) => {
  await page.goto('/projets/' + projectRoutes()[0].split('/')[2] + '/');
  await expect(page.locator('nav.top').getByRole('link', { name: 'Contact', exact: true })).toHaveCount(0);
  await page.locator('nav.top').getByRole('link', { name: 'Me contacter' }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  const nav = (await page.locator('nav.top').boundingBox())!;
  const top = await page.evaluate(() => document.getElementById('contact')!.getBoundingClientRect().top);
  expect(Math.abs(top - (nav.y + nav.height))).toBeLessThanOrEqual(1);
});

test('a project page ends on a line that leads to the contact', async ({ page }) => {
  for (const route of projectRoutes()) {
    await page.goto(route);
    await page.locator('.cta-line a').click();
    await expect(page, route).toHaveURL(/\/#contact$/);
  }
});

test('the menu divider only shows once content scrolls under it', async ({ page }) => {
  await page.goto('/');
  const border = () => page.locator('nav.top').evaluate(e => getComputedStyle(e).borderBottomColor);
  expect(await border()).toBe('rgba(0, 0, 0, 0)');
  await page.mouse.wheel(0, 600);
  await expect.poll(border).not.toBe('rgba(0, 0, 0, 0)');
});

test('rows and links answer the press, and keyboard focus is cobalt', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('a.row').first();
  await row.scrollIntoViewIfNeeded();
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(() => row.evaluate(e => getComputedStyle(e).transform)).not.toBe('none');
  await page.mouse.up();
  await page.goto('/');
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => { const s = getComputedStyle(document.activeElement!); return [s.outlineStyle, s.outlineColor]; });
  expect(outline).toEqual(['solid', 'rgb(43, 80, 230)']);
});

test('system accessibility settings: solid menu, stronger greys, in both themes', async ({ page }) => {
  // Real Chromium media emulation (CDP), not a stub: the page sees the same media features.
  const cdp = await page.context().newCDPSession(page);
  for (const scheme of ['light', 'dark'] as const) {
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
    const muted = () => page.locator('.role').evaluate(e => getComputedStyle(e).color);
    const line = () => page.locator('section').first().evaluate(e => getComputedStyle(e).borderBottomColor);
    const [mutedBefore, lineBefore] = [await muted(), await line()];
    await cdp.send('Emulation.setEmulatedMedia', { features: [
      { name: 'prefers-color-scheme', value: scheme },
      { name: 'prefers-reduced-transparency', value: 'reduce' },
      { name: 'prefers-contrast', value: 'more' },
    ] });
    await expect.poll(() => page.locator('nav.top').evaluate(e => getComputedStyle(e).backdropFilter)).toBe('none');
    // An opaque menu: rgb(), not rgba() with alpha under 1.
    expect(await page.locator('nav.top').evaluate(e => getComputedStyle(e).backgroundColor), scheme).toMatch(/^rgb\(/);
    const bg = await pageBg(page);
    expect(ratio(await muted(), bg), `${scheme} muted`).toBeGreaterThan(ratio(mutedBefore, bg));
    expect(ratio(await muted(), bg), `${scheme} muted`).toBeGreaterThanOrEqual(7);
    expect(ratio(await line(), bg), `${scheme} line`).toBeGreaterThan(ratio(lineBefore, bg));
  }
});

test('the photo is only downloaded where it is shown', async ({ browser }) => {
  // 760/761 lock the <source media> of index.astro to the container query of global.css: moving
  // one without the other shows an empty frame or downloads a hidden photo.
  for (const [width, expected] of [[390, false], [760, false], [761, true], [1440, true]] as const) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    let fetched = false;
    page.on('request', r => { if (r.url().endsWith('/photo/baptiste.webp')) fetched = true; });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(fetched, `${width}px`).toBe(expected);
    await expect(page.locator('.hero-grid .photo'), `${width}px`).toBeVisible({ visible: expected });
    if (expected) expect(await page.locator('.hero-grid .photo img').evaluate(i => (i as HTMLImageElement).naturalWidth), `${width}px`).toBeGreaterThan(1);
    await page.close();
  }
});

test('the last tab clicked wins in every open tab', async ({ context }) => {
  const [a, b] = [await context.newPage(), await context.newPage()];
  for (const p of [a, b]) { await p.emulateMedia({ colorScheme: 'light' }); await p.goto('/'); }
  await a.locator('button.theme').click();
  await expect(b.locator('html')).toHaveAttribute('data-theme', 'dark');
  await b.locator('button.theme').click();
  await expect(a.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(a.locator('button.theme')).toHaveAttribute('aria-label', 'Passer en sombre');
});

test('every pressable link answers the press', async ({ page }) => {
  const pressed = async (sel: string) => {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    const box = (await el.boundingBox())!;
    await page.mouse.move(box.x + 8, box.y + box.height / 2);
    await page.mouse.down();
    await expect.poll(() => el.evaluate(e => getComputedStyle(e).transform), { message: sel }).not.toBe('none');
    // Release away from the link: a press released on it would be a click and navigate.
    await page.mouse.move(0, 0);
    await page.mouse.up();
  };
  await page.goto('/');
  await pressed('.links > a');
  await pressed('.links > button.copy');
  // Mission cards: the real one is pressed once a client project is published. Until then
  // (97immo and Netir are drafts) an element with its class exercises the stylesheet's press rule;
  // that the real card renders as <a class="procard"> is proven by the build test on valid-pro.md.
  if (await page.locator('#pro a.procard').count()) await pressed('#pro a.procard');
  await page.locator('#projets').evaluate(s => s.insertAdjacentHTML('afterbegin', '<a class="procard stand-in" href="#">Mission</a>'));
  await pressed('a.procard.stand-in');
  await page.goto(projectRoutes()[0]);
  await pressed('.cta-line a');
  if (projectRoutes().length > 1) await pressed('.suite a');
});

test('every tool logo keeps its brand colour at 3:1 or more, in both themes', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const bg = await pageBg(page);
    const fills = await page.locator('#technos svg').evaluateAll(els => els.map(e => [e.getAttribute('aria-label'), getComputedStyle(e).fill]));
    expect(fills.length).toBe(26);
    for (const [name, fill] of fills) expect(ratio(fill!, bg), `${scheme} ${name} ${fill}`).toBeGreaterThanOrEqual(3);
    // Brand colours, not one ink for all.
    expect(new Set(fills.map(f => f[1])).size, scheme).toBeGreaterThan(10);
  }
});

test('each theme picks its own adjusted logo colour', async ({ page }) => {
  // Several brands (Rust, Angular, Java) differ per theme; give one logo distinct values to prove the switch.
  for (const [scheme, expected] of [['light', 'rgb(1, 2, 3)'], ['dark', 'rgb(4, 5, 6)']] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    const fill = await page.locator('#technos li').first().evaluate(li => {
      (li as HTMLElement).style.setProperty('--bl', 'rgb(1, 2, 3)');
      (li as HTMLElement).style.setProperty('--bd', 'rgb(4, 5, 6)');
      return getComputedStyle(li.querySelector('svg')!).fill;
    });
    expect(fill, scheme).toBe(expected);
  }
});
