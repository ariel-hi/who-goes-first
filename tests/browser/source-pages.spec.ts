import { test, expect } from '@playwright/test';
import { ruleArticle } from './rule-urls';

test('printed page numbers remain distinct from PDF positions', async ({ page }) => {
  await page.goto(ruleArticle('sherlock-thames-murders-space-cowboys-en'));
  const source = page.locator('.source-list > li').first();
  await expect(source.getByText('Printed page references: 6', { exact: true })).toBeVisible();
  await expect(source.getByRole('link', { name: 'PDF page 8', exact: true })).toHaveAttribute('href', /#page=8$/);
  await expect(source.getByRole('link', { name: 'PDF page 6', exact: true })).toHaveCount(0);
});

test('Wingspan identifies its online source and later-round rule without inventing a tie-break', async ({ page }) => {
  await page.goto(ruleArticle('wingspan-online-en'));
  await expect(page).toHaveTitle(/Official rule & source/);
  await expect(page.getByRole('navigation', { name: 'Rule sources', exact: true }).getByRole('link', { name: 'Read Wingspan Rules: Setup, Player', exact: true })).toHaveAttribute('href', 'https://wingspan.rulepop.com/#setup');
  await expect(page.locator('.source-document')).toHaveCount(2);
  await expect(page.locator('.source-cited-pages')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Official tie-break or fallback', exact: true })).toHaveCount(0);
  await expect(page.locator('.source-document').filter({ hasText: 'Round Structure' })).toHaveAttribute('href', 'https://wingspan.rulepop.com/#rounds');
  await expect(page.locator('.rule-section').filter({ hasText: 'Rule details' })).toContainText('After rounds 1, 2 and 3');
});

test('simultaneous card games omit starter tie and picker advice while preserving actual card ties', async ({ page }) => {
  for (const game of ['kemps', 'nerts', 'war']) {
    await page.goto(ruleArticle(`${game}-bicycle-en`));
    const article = page.locator('.game-article');
    await expect(article.locator('.rule-answer')).toContainText('Nobody goes first:');
    await expect(article.getByRole('heading', { name: 'If there’s a tie', exact: true })).toHaveCount(0);
    await expect(article.getByText('If your rules call for a random choice', { exact: false })).toHaveCount(0);
    await expect(article.locator('.source-document')).toHaveAttribute('href', `https://bicyclecards.com/how-to-play/${game}`);
    if (game === 'war') {
      await expect(article.locator('.rule-section').filter({ hasText: 'Rule details' })).toContainText('If the turned-up cards match in rank, it is War: each player adds one card face down and one face up.');
    }
  }
  // A genuinely random starting instruction retains the relevant picker suggestion.
  await page.goto(ruleArticle('wingspan-online-en'));
  await expect(page.locator('.game-article').getByText('If your rules call for a random choice', { exact: false })).toBeVisible();
});

test('Brass exposes its setup and round pages without changing the query or top shortcut', async ({ page }) => {
  await page.goto(ruleArticle('brass-birmingham-roxley-en'));
  const source = page.locator('.source-list > li').first();
  const documentHref = await source.locator('.source-document').getAttribute('href');
  expect(new URL(documentHref!).search).toBe('?v=1758826281');
  await expect(source.locator('.source-cited-pages a')).toHaveText(['PDF page 1', 'PDF page 3', 'PDF page 4']);
  for (const number of [1, 3, 4]) {
    await expect(source.getByRole('link', { name: `PDF page ${number}`, exact: true })).toHaveAttribute('href', `${documentHref}#page=${number}`);
  }
  await expect(page.getByRole('link', { name: 'View cited page (PDF page 1)', exact: true })).toHaveAttribute('href', `${documentHref}#page=1`);
  await expect(page.getByRole('link', { name: 'Read the publisher’s rulebook', exact: true })).toHaveAttribute('href', documentHref!);
});

test('Uprising exposes all cited pages in their source order', async ({ page }) => {
  await page.goto(ruleArticle('dune-imperium-uprising-dire-wolf-en-2023'));
  const source = page.locator('.source-list > li').first();
  const documentHref = await source.locator('.source-document').getAttribute('href');
  await expect(source.locator('.source-cited-pages a')).toHaveText(['PDF page 5', 'PDF page 8', 'PDF page 15', 'PDF page 19', 'PDF page 1']);
  for (const number of [8, 15]) {
    await expect(source.getByRole('link', { name: `PDF page ${number}`, exact: true })).toHaveAttribute('href', `${documentHref}#page=${number}`);
  }
  await expect(page.getByRole('link', { name: 'View cited page (PDF page 5)', exact: true })).toHaveAttribute('href', `${documentHref}#page=5`);
});

test('a second PDF source gets its own pages while a hosted viewer keeps its original URL', async ({ page }) => {
  await page.goto(ruleArticle('icecool-brain-games-en'));
  const sources = page.locator('.source-list > li');
  await expect(sources).toHaveCount(2);
  await expect(sources.first().locator('.source-document')).toHaveAttribute('href', 'https://drive.google.com/file/d/1OqHjZSI14QHhd8Kao6-bNImQnZyW7BK4/view?usp=sharing');
  await expect(sources.first().locator('.source-cited-pages')).toHaveCount(0);
  const second = sources.nth(1);
  const documentHref = await second.locator('.source-document').getAttribute('href');
  await expect(second.locator('.source-cited-pages a')).toHaveText(['PDF page 3', 'PDF page 5', 'PDF page 11']);
  for (const number of [3, 5, 11]) {
    await expect(second.getByRole('link', { name: `PDF page ${number}`, exact: true })).toHaveAttribute('href', `${documentHref}#page=${number}`);
  }
});

test('a reviewed Google download retains its complete URL and gains cited page links', async ({ page }) => {
  await page.goto(ruleArticle('copper-country-cmx-en'));
  const source = page.locator('.source-list > li').first();
  const documentHref = 'https://drive.google.com/uc?export=download&id=1ujQziJLbT6wjLUUrwtOk-G6VWaGsT0Cl';
  await expect(source.locator('.source-document')).toHaveAttribute('href', documentHref);
  await expect(source.locator('.source-cited-pages a')).toHaveText(['PDF page 5', 'PDF page 6']);
  for (const number of [5, 6]) {
    await expect(source.getByRole('link', { name: `PDF page ${number}`, exact: true })).toHaveAttribute('href', `${documentHref}#page=${number}`);
  }
  await expect(page.getByRole('link', { name: 'Read the publisher’s rulebook', exact: true })).toHaveAttribute('href', documentHref);
});

test('Stonesaga preserves both suffixless PDF URLs and their exact cited page order', async ({ page }) => {
  await page.goto(ruleArticle('stonesaga-open-owl-en-rulebook-1-1'));
  const documents = [
    {
      title: 'Stonesaga: Rulebook v1.1',
      href: 'https://drive.usercontent.google.com/download?id=14EfqsIbeFudnJltnWzlNq3hKV3uuoxwW&export=download&confirm=t',
      pages: [24, 6, 7, 8, 9, 10, 11, 98, 100, 101, 107],
    },
    {
      title: 'Stonesaga: publisher FAQ and errata, cover v1.3.1 updated 5.22.2026',
      href: 'https://docs.google.com/document/d/17SKgAs0-sOVsJ03L0mYUAiabDA3JsLKqkCtT7zXqsj8/export?format=pdf',
      pages: [2, 4, 5, 6, 7, 8, 9, 10, 11],
    },
  ];
  const sources = page.locator('.source-list > li');
  await expect(sources).toHaveCount(documents.length);
  const shortcuts = page.getByRole('navigation', { name: 'Rulebook sources', exact: true });
  await expect(shortcuts.getByRole('link')).toHaveCount(documents.length + 1);
  for (const [index, document] of documents.entries()) {
    const source = sources.nth(index);
    await expect(shortcuts.getByRole('link', { name: `Read ${document.title} (PDF)`, exact: true })).toHaveAttribute('href', document.href);
    await expect(source.locator('.source-document')).toHaveAttribute('href', document.href);
    await expect(source.locator('.source-cited-pages a')).toHaveText(document.pages.map(number => `PDF page ${number}`));
    for (const number of document.pages) {
      await expect(source.getByRole('link', { name: `PDF page ${number}`, exact: true })).toHaveAttribute('href', `${document.href}#page=${number}`);
    }
  }
  await expect(page.getByRole('link', { name: 'View cited page (PDF page 24)', exact: true })).toHaveAttribute('href', `${documents[0]!.href}#page=24`);
});

test('source pages are ordinary touch-sized links without JavaScript, and HTML sources get no PDF shortcuts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 750 } });
  try {
    const page = await context.newPage();
    for (const slug of ['brass-birmingham-roxley-en', 'dune-imperium-uprising-dire-wolf-en-2023', 'stonesaga-open-owl-en-rulebook-1-1']) {
      await page.goto(ruleArticle(slug));
      const links = page.locator('.source-list a');
      expect(await links.count()).toBeGreaterThan(2);
      for (const link of await links.all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAttribute('href', /^https:\/\//);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.goto(ruleArticle('backgammon-usbgf-basics-standard-en'));
    await expect(page.locator('.source-cited-pages')).toHaveCount(0);
    await expect(page.locator('.source-document')).toHaveAttribute('href', 'https://usbgf.org/backgammon-basics-how-to-play/');
    await expect(page.getByRole('link', { name: 'Read the source rules', exact: true })).toHaveAttribute('href', 'https://usbgf.org/backgammon-basics-how-to-play/');
  } finally {
    await context.close();
  }
});
