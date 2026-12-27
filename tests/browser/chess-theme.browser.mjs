import { test, expect, chromium } from '@playwright/test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

async function expectDarkContrast(page) {
  const heading = page.getByRole('heading', { name: 'Leçons', exact: true });
  await expect(heading).toBeVisible();
  const background = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--color-background)';
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          return [4, innerWidth - 4].flatMap((x) =>
            [0, 14, 40, 77].map((y) => {
              for (
                let node = document.elementFromPoint(x, y);
                node;
                node = node.parentElement
              ) {
                const color = getComputedStyle(node).backgroundColor;
                if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent')
                  return color;
              }
              return 'rgb(255, 255, 255)';
            }),
          );
        }),
      { message: 'Bande de 78 px autour des onglets sur fond du thème' },
    )
    .toEqual(Array(8).fill(background));

  await expect
    .poll(
      () =>
        heading.evaluate((element) => {
          const rgb = (color) => color.match(/[\d.]+/g).map(Number);
          const luminance = (channels) =>
            channels
              .slice(0, 3)
              .map((value) => {
                const channel = value / 255;
                return channel <= 0.04045
                  ? channel / 12.92
                  : ((channel + 0.055) / 1.055) ** 2.4;
              })
              .reduce(
                (sum, value, index) =>
                  sum + value * [0.2126, 0.7152, 0.0722][index],
                0,
              );
          let background = [255, 255, 255];
          const ancestors = [];
          for (let node = element; node; node = node.parentElement)
            ancestors.push(node);
          for (const node of ancestors.reverse()) {
            const color = rgb(getComputedStyle(node).backgroundColor);
            const alpha = color[3] ?? 1;
            background = background.map(
              (value, index) => color[index] * alpha + value * (1 - alpha),
            );
          }
          const foreground = rgb(getComputedStyle(element).color);
          const alpha = foreground[3] ?? 1;
          const text = foreground
            .slice(0, 3)
            .map(
              (value, index) => value * alpha + background[index] * (1 - alpha),
            );
          const bg = luminance(background);
          const fg = luminance(text);
          return bg < 0.1 && fg > bg ? (fg + 0.05) / (bg + 0.05) : 0;
        }),
      { message: 'Texte lisible sur fond réellement sombre' },
    )
    .toBeGreaterThanOrEqual(4.5);
}

async function openFirstLesson(page) {
  await page
    .getByRole('button', { name: 'Ouvrir les échecs', exact: true })
    .click();
  await page
    .getByRole('button', { name: /^Londres/ })
    .first()
    .click();
  await expect(page.getByTestId('chess-square-51')).toHaveAccessibleName(
    /pion blanc/,
  );
}

async function move(page, target) {
  await page.getByTestId('chess-square-51').click();
  await page.getByTestId(`chess-square-${target}`).click();
}

test('sombre et erreur Londres persistent au redémarrage puis reprise réussie', async ({
  baseURL,
}) => {
  const profile = await mkdtemp(join(tmpdir(), 'becertified-chess-browser-'));
  const launch = () =>
    chromium.launchPersistentContext(profile, {
      channel: 'chrome',
      headless: true,
      baseURL,
      viewport: { width: 390, height: 844 },
    });
  let context;
  try {
    context = await launch();
    let page = await context.newPage();
    await page.goto('/');
    await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
    const dark = page.getByRole('button', { name: 'Sombre', exact: true });
    await dark.click();
    await expect(dark).toHaveText('Sombre ✓');
    await page.getByRole('tab', { name: 'Leçons', exact: true }).click();
    await expectDarkContrast(page);
    await openFirstLesson(page);
    await page.getByRole('button', { name: 'Me tester', exact: true }).click();
    await move(page, 43);
    await expect(page.getByText('À revoir', { exact: true })).toBeVisible();
    await expect(
      page.getByText('Erreurs : 1 · Réussites au premier essai : 0', {
        exact: true,
      }),
    ).toBeVisible();
    await context.close();
    context = await launch();
    page = await context.newPage();
    await page.goto('/');
    await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Sombre', exact: true }),
    ).toHaveText('Sombre ✓');
    await page.getByRole('tab', { name: 'Leçons', exact: true }).click();
    await expectDarkContrast(page);
    await openFirstLesson(page);
    await expect(
      page.getByText('Erreurs : 1 · Réussites au premier essai : 0', {
        exact: true,
      }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Me tester', exact: true }).click();
    await move(page, 35);
    await expect(page.getByText('Bien joué', { exact: true })).toBeVisible();
    await expect(page.getByTestId('chess-square-35')).toHaveAccessibleName(
      /pion blanc/,
    );
    await page
      .getByRole('button', { name: 'Retour aux leçons', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Retour à l’accueil', exact: true })
      .click();
    await expect(
      page.getByRole('button', { name: 'Ouvrir les échecs', exact: true }),
    ).toBeVisible();
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
  }
});
