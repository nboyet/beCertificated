import { test, expect } from '@playwright/test';

for (const width of [320, 390]) {
  test(`account language and tabs remain usable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expect(
      page.getByText('ÉTUDE PERSONNELLE', { exact: true }),
    ).toHaveCount(0);
    await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Mon compte', exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: /^Langue\b/ }).click();
    await page.getByRole('button', { name: 'English', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'My account', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'Downloads', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Downloads', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'Lessons', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Lessons', exact: true }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'My account', exact: true }).click();
    await expect(
      page.getByRole('textbox', { name: 'Reminder time HH:MM', exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(3);
    for (const tab of await tabs.all())
      await expect(tab).toBeInViewport({ ratio: 1 });
  });
}
