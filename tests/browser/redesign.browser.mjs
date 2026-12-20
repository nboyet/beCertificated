import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`equal course covers and readable home at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const azure = page.getByRole('button', {
      name: 'Voir les leçons du cours AI-200',
      exact: true,
    });
    const claude = page.getByRole('button', {
      name: 'Voir les leçons du cours Claude Certified Architect – Professional',
      exact: true,
    });
    await expect(azure).toBeVisible();
    await expect(claude).toBeVisible();
    if (width === 390) {
      await expect(
        azure.getByText('Explorer le cours', { exact: true }),
      ).toBeInViewport({ ratio: 1 });
      await expect(
        claude.getByText('Explorer le cours', { exact: true }),
      ).toBeInViewport({ ratio: 1 });
    }
    const a = await azure.boundingBox();
    const c = await claude.boundingBox();
    expect(Math.abs(a.width - c.width)).toBeLessThan(2);
    expect(Math.abs(a.height - c.height)).toBeLessThan(2);
    if (width > 740) expect(Math.abs(a.y - c.y)).toBeLessThan(2);
    else expect(c.y).toBeGreaterThan(a.y + a.height);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `/tmp/becertified-redesign-home-${width}.png`,
      fullPage: true,
    });
  });
}

for (const locale of ['fr', 'en']) {
  for (const width of [390, 1440]) {
    test(`home and complete code reader ${locale} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      if (locale === 'en') {
        await page
          .getByRole('tab', { name: 'Mon compte', exact: true })
          .click();
        await page.getByRole('button', { name: /^Langue/ }).click();
        await page
          .getByRole('button', { name: 'English', exact: true })
          .click();
        await page.getByRole('tab', { name: 'Lessons', exact: true }).click();
      }
      await expect(
        page.getByRole('button', {
          name:
            locale === 'fr'
              ? 'Voir les leçons du cours Claude Certified Architect – Professional'
              : 'View lessons for Claude Certified Architect – Professional',
          exact: true,
        }),
      ).toBeVisible();
      await page.screenshot({
        path: `/tmp/becertified-redesign-home-${locale}-${width}.png`,
        fullPage: true,
      });
      await page
        .getByRole('button', {
          name:
            locale === 'fr'
              ? 'Voir les leçons du cours AI-200'
              : 'View AI-200 course lessons',
          exact: true,
        })
        .click();
      await page
        .getByRole('button', {
          name: locale === 'fr' ? 'Conteneurs' : 'Containers',
          exact: true,
        })
        .click();
      const selectedLesson = page.getByRole('button', {
        name: locale === 'fr' ? /^Images et étiquettes/ : /^Images and tags/,
      });
      await selectedLesson.scrollIntoViewIfNeeded();
      const listOffset = await selectedLesson.evaluate((element) => {
        let parent = element.parentElement;
        while (parent && getComputedStyle(parent).overflowY !== 'auto')
          parent = parent.parentElement;
        if (!parent) throw new Error('Course list scroll container missing');
        parent.scrollTop += element.getBoundingClientRect().top - 180;
        return parent.scrollTop;
      });
      expect(listOffset).toBeGreaterThan(0);
      const originalTop = (await selectedLesson.boundingBox()).y;
      await selectedLesson.click();
      const reader = page.getByLabel(
        locale === 'fr' ? 'Contenu de la leçon' : 'Lesson content',
        { exact: true },
      );
      await expect(reader).toBeVisible();
      await expect(page.getByRole('tablist')).toBeHidden();
      await expect(page.locator('[aria-modal="true"]')).toHaveCount(0);
      const readerTop = await reader.boundingBox();
      expect(readerTop.y).toBeLessThan(160);
      expect(readerTop.height).toBeGreaterThan(600);
      await page.screenshot({
        path: `/tmp/becertified-reader-top-${locale}-${width}.png`,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const box = await reader.boundingBox();
      expect(box.width).toBeGreaterThan(width === 390 ? 310 : 700);
      const code = page.getByLabel(
        locale === 'fr' ? 'Commandes bash' : 'bash commands',
        { exact: true },
      );
      await code.scrollIntoViewIfNeeded();
      await expect(code).toContainText('docker push');
      const codeBox = await code.evaluate((element) => {
        let parent = element.parentElement;
        while (parent && getComputedStyle(parent).overflowX !== 'auto')
          parent = parent.parentElement;
        if (!parent)
          throw new Error('Code must have its own horizontal scroll container');
        const rect = parent.getBoundingClientRect();
        return { x: rect.x, width: rect.width };
      });
      expect(codeBox.x).toBeGreaterThanOrEqual(box.x);
      expect(codeBox.x + codeBox.width).toBeLessThanOrEqual(
        box.x + box.width + 1,
      );
      await page.screenshot({
        path: `/tmp/becertified-redesign-reader-${locale}-${width}.png`,
        animations: 'disabled',
      });
      await page
        .getByRole('button', {
          name: locale === 'fr' ? 'Mon compte' : 'My account',
          exact: true,
        })
        .click();
      await expect(page.getByRole('tablist')).toBeVisible();
      await page
        .getByRole('tab', {
          name: locale === 'fr' ? 'Leçons' : 'Lessons',
          exact: true,
        })
        .click();
      await expect(reader).toBeVisible();
      await expect(page.getByRole('tablist')).toBeHidden();
      await page
        .getByRole('button', {
          name: locale === 'fr' ? 'Fermer la leçon' : 'Close lesson',
          exact: true,
        })
        .click();
      await expect(
        page.getByRole('button', {
          name: locale === 'fr' ? 'Conteneurs' : 'Containers',
          exact: true,
        }),
      ).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('tablist')).toBeVisible();
      expect(
        Math.abs((await selectedLesson.boundingBox()).y - originalTop),
      ).toBeLessThan(2);
    });
  }
}

test('all seven English Claude sections fit mobile and final section opens published lesson', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
  await page.getByRole('button', { name: /^Langue/ }).click();
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.getByRole('tab', { name: 'Lessons', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'View lessons for Claude Certified Architect – Professional',
      exact: true,
    })
    .click();
  const sections = [
    'Solution design and architecture',
    'Claude models, prompting, and context engineering',
    'Integration',
    'Evaluation, testing, and optimization',
    'Governance, safety, and risk management',
    'Stakeholder communication and lifecycle management',
    'Developer productivity and operational enablement',
  ];
  for (const name of sections) {
    const section = page.getByRole('button', { name, exact: true });
    await section.scrollIntoViewIfNeeded();
    expect(
      await section.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return (
          element.scrollWidth <= element.clientWidth + 1 &&
          [...element.children].every((child) => {
            const box = child.getBoundingClientRect();
            return box.left >= bounds.left - 1 && box.right <= bounds.right + 1;
          })
        );
      }),
    ).toBe(true);
  }
  await page.screenshot({
    path: '/tmp/becertified-redesign-claude-sections-en-390.png',
    animations: 'disabled',
  });
  await page.getByRole('button', { name: sections[6], exact: true }).click();
  await page
    .getByRole('button', { name: /^Distribute Claude Code workflows safely,/ })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'Distribute Claude Code workflows safely',
      exact: true,
      level: 1,
    }),
  ).toBeVisible();
  await expect(
    page.getByLabel('Lesson content', { exact: true }),
  ).toContainText('Claude Code');
  await page.screenshot({
    path: '/tmp/becertified-redesign-claude-en-390.png',
    animations: 'disabled',
  });
});
