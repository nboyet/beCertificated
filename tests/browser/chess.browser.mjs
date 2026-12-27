import { test, expect } from '@playwright/test';

for (const [locale, width] of [
  ['fr', 320],
  ['en', 390],
  ['fr', 1440],
]) {
  test(`chess local board, focused return and replay ${locale} ${width}px`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    if (width === 320) {
      await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
      await page.getByRole('button', { name: 'Sombre', exact: true }).click();
      await page.getByRole('tab', { name: 'Leçons', exact: true }).click();
    }
    if (locale === 'en') {
      await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
      await page.getByRole('button', { name: /^Langue/ }).click();
      await page.getByRole('button', { name: 'English', exact: true }).click();
      await page.getByRole('tab', { name: 'Lessons', exact: true }).click();
    }
    const fr = locale === 'fr';
    const open = page.getByRole('button', {
      name: fr ? 'Ouvrir les échecs' : 'Open chess',
      exact: true,
    });
    await open.click();
    const lesson = page.getByRole('button', {
      name: fr
        ? 'Londres : sortir le fou avant les pions'
        : 'London: bishop before pawns',
      exact: true,
    });
    await lesson.click();
    const demo = page.getByRole('button', {
      name: fr ? 'Démonstration' : 'Demonstration',
      exact: true,
    });
    const testing = page.getByRole('button', {
      name: fr ? 'Me tester' : 'Test myself',
      exact: true,
    });
    await expect(demo).toHaveAttribute('aria-pressed', 'true');
    await expect(testing).toHaveAttribute('aria-pressed', 'false');
    const squares = page.locator('[data-testid^="chess-square-"]');
    await expect(squares).toHaveCount(64);
    await expect
      .poll(() =>
        page
          .getByTestId('chess-square-51')
          .locator('img')
          .evaluate((image) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);
    await expect
      .poll(() =>
        squares
          .locator('img')
          .evaluateAll(
            (images) =>
              images.length === 32 &&
              images.every((image) => image.complete && image.naturalWidth > 0),
          ),
      )
      .toBe(true);
    const first = await page.getByTestId('chess-square-0').boundingBox();
    const last = await page.getByTestId('chess-square-63').boundingBox();
    expect(last.x + last.width - first.x).toBeLessThanOrEqual(441);
    expect(Math.abs(first.width - first.height)).toBeLessThan(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `/tmp/becertified-chess-demo-${locale}-${width}.png`,
      fullPage: true,
    });
    await context.setOffline(true);
    await testing.click();
    await expect(testing).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('chess-square-35')).not.toHaveAttribute(
      'aria-label',
      /case du coup|move square/,
    );
    await page.getByTestId('chess-square-51').click();
    await page.getByTestId('chess-square-19').click();
    await expect(page.getByRole('alert')).toContainText(
      fr ? 'Coup impossible' : 'Impossible move',
    );
    await expect(page.getByTestId('chess-square-51')).toHaveAttribute(
      'aria-label',
      /pion blanc|white pawn/,
    );
    await page.getByTestId('chess-square-51').click();
    await page.getByTestId('chess-square-35').click();
    await expect(
      page.getByText(fr ? 'Bien joué' : 'Well played', { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(
        fr
          ? 'Erreurs : 0 · Réussites au premier essai : 1'
          : 'Errors: 0 · First-try successes: 1',
        { exact: true },
      ),
    ).toBeVisible();
    await page
      .getByRole('button', {
        name: fr ? 'Montrer la réponse noire' : 'Show Black’s reply',
        exact: true,
      })
      .click();
    await expect(page.getByTestId('chess-square-27')).toHaveAttribute(
      'aria-label',
      /pion noir|black pawn/,
    );
    await context.setOffline(false);
    await page
      .getByRole('tab', {
        name: fr ? 'Téléchargements' : 'Downloads',
        exact: true,
      })
      .click();
    await expect(
      page.getByRole('heading', {
        name: fr ? 'Téléchargements' : 'Downloads',
        exact: true,
      }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await page
      .getByRole('tab', { name: fr ? 'Leçons' : 'Lessons', exact: true })
      .click();
    await expect(
      page.getByRole('heading', {
        name: fr
          ? 'Londres : sortir le fou avant les pions'
          : 'London: bishop before pawns',
        exact: true,
      }),
    ).toBeVisible();
    await context.setOffline(true);
    await page.keyboard.press('Escape');
    await expect(
      page.getByRole('heading', { name: fr ? 'Échecs' : 'Chess', exact: true }),
    ).toBeVisible();
    await lesson.click();
    await expect(
      page.getByText(
        fr
          ? 'Erreurs : 0 · Réussites au premier essai : 1'
          : 'Errors: 0 · First-try successes: 1',
        { exact: true },
      ),
    ).toBeVisible();
    await expect
      .poll(() =>
        squares
          .locator('img')
          .evaluateAll(
            (images) =>
              images.length === 32 &&
              images.every((image) => image.complete && image.naturalWidth > 0),
          ),
      )
      .toBe(true);
    await page.screenshot({
      path: `/tmp/becertified-chess-offline-${locale}-${width}.png`,
      fullPage: true,
    });
  });
}
