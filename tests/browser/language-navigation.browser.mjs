import { test, expect } from '@playwright/test';

test('language menu remains usable below navigation on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const language = page.getByRole('button', { name: 'Langue', exact: true });
  const nav = page.getByRole('tab', { name: 'Téléchargements', exact: true });
  const [languageBox, navBox] = await Promise.all([
    language.boundingBox(),
    nav.boundingBox(),
  ]);
  expect(languageBox.y).toBeGreaterThanOrEqual(navBox.y + navBox.height);
  await language.click();
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Lessons', exact: true }),
  ).toBeVisible();
  await page.getByRole('tab', { name: 'Downloads', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Downloads', exact: true }),
  ).toBeVisible();
});
