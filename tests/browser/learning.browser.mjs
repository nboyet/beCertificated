import { test as base, expect, chromium } from '@playwright/test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const publication = JSON.parse(
  await readFile(
    new URL('../../public/courses/ai-200.fr.json', import.meta.url),
  ),
);
const versionFive = JSON.parse(
  await readFile(new URL('../fixtures/ai-200.fr.v5.json', import.meta.url)),
);
const download = (page) =>
  page.getByRole('button', {
    name: /(?:Télécharger|Mettre à jour) le cours en français/,
  });
const lesson = (page) =>
  page.getByRole('button', {
    name: /^Images et étiquettes.*disponible hors ligne/,
  });
const updated = (page) =>
  page.getByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });

async function openCourse(page) {
  const card = page.getByRole('button', {
    name: 'Voir les leçons du cours AI-200',
  });
  if (await card.count()) await card.click();
  const topic = page.getByRole('button', { name: 'Conteneurs', exact: true });
  if ((await topic.getAttribute('aria-expanded')) === 'false')
    await topic.click();
}

const test = base.extend({
  session: async ({ baseURL }, use) => {
    const profile = await mkdtemp(join(tmpdir(), 'becertified-browser-'));
    const launch = () =>
      chromium.launchPersistentContext(profile, {
        channel: 'chrome',
        headless: true,
        baseURL,
        viewport: { width: 390, height: 844 },
        permissions: ['clipboard-read', 'clipboard-write'],
      });
    const session = {
      context: await launch(),
      async restart() {
        await this.context.close();
        this.context = await launch();
      },
    };
    try {
      await use(session);
    } finally {
      await session.context.close();
      await rm(profile, { recursive: true, force: true });
    }
  },
});

for (const locale of ['fr', 'en']) {
  test(`course hierarchy initial viewport ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    if (locale === 'en') {
      await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
      await page.getByRole('button', { name: /^Langue\b/ }).click();
      await page.getByRole('button', { name: 'English', exact: true }).click();
      await page.getByRole('tab', { name: 'Lessons', exact: true }).click();
    }
    await page
      .getByRole('button', {
        name:
          locale === 'fr'
            ? 'Voir les leçons du cours AI-200'
            : 'View AI-200 course lessons',
      })
      .click();
    await expect(
      page.getByRole('button', {
        name: locale === 'fr' ? 'Retour' : 'Back',
        exact: true,
      }),
    ).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByRole('progressbar', {
        name: locale === 'fr' ? 'Progression du cours' : 'Course progress',
        exact: true,
      }),
    ).toBeInViewport({ ratio: 1 });
    const first = page.getByRole('button', {
      name: locale === 'fr' ? 'Conteneurs' : 'Containers',
      exact: true,
    });
    await expect(first.locator('..')).toBeInViewport({ ratio: 1 });
    const topics =
      locale === 'fr'
        ? ['Conteneurs', 'Données', 'Intégration', 'Sécurité et supervision']
        : ['Containers', 'Data', 'Integration', 'Security and monitoring'];
    for (const name of topics) {
      await expect(
        page.getByRole('button', { name, exact: true }),
      ).toHaveAttribute('aria-expanded', 'false');
    }
    const last = page.getByRole('button', { name: topics[3], exact: true });
    const lastBottom = await last.evaluate(
      (element) => element.getBoundingClientRect().bottom,
    );
    const actions = [
      page.getByRole('button', {
        name: locale === 'fr' ? 'Examen blanc' : 'Mock exam',
        exact: true,
      }),
      page.getByRole('button', {
        name: locale === 'fr' ? 'Examen blanc complet' : 'Full mock exam',
        exact: true,
      }),
      page.getByRole('button', {
        name: locale === 'fr' ? 'Révisions' : 'Reviews',
        exact: true,
      }),
      page.getByRole('button', {
        name:
          locale === 'fr'
            ? 'Télécharger le cours en français'
            : 'Download the course in English',
        exact: true,
      }),
    ];
    for (const action of actions) {
      await expect(action).toBeVisible();
      expect(
        await action.evaluate((element) => element.getBoundingClientRect().top),
      ).toBeGreaterThan(lastBottom);
    }
  });
}

test('carte ouvre page parcours et retour dans même onglet', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Leçons', exact: true }),
  ).not.toBeFocused();
  const url = page.url();
  const pages = context.pages();
  await expect(
    page.getByRole('button', { name: /Images et étiquettes/ }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Voir les leçons du cours AI-200' })
    .click();
  const heading = page.getByRole('heading', {
    name: 'Votre parcours AI-200',
    exact: true,
  });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByText('Progression : 0/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('progressbar', {
      name: 'Progression du cours',
      exact: true,
    }),
  ).toHaveAttribute('aria-valuenow', '0');
  await expect(
    page.getByRole('progressbar', {
      name: 'Progression : Conteneurs',
      exact: true,
    }),
  ).toHaveAttribute('aria-valuemax', '8');
  await expect(
    page.getByRole('button', { name: 'Conteneurs', exact: true }),
  ).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Retour', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Leçons', exact: true }),
  ).toBeFocused();
  expect(page.url()).toBe(url);
  expect(context.pages()).toEqual(pages);
});

test('téléchargement et progression persistent après redémarrage sans contenu réseau et permettent copier-coller intégral', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await expect(download(page)).toBeEnabled();
  await openCourse(page);
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.fulfill({
      json: {
        ...publication,
        lessons: [versionFive.lessons[0], ...publication.lessons.slice(1)],
      },
    }),
  );
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await session.context.unroute('**/courses/ai-200.fr.json');
  await updated(page).click();
  await expect(updated(page)).toBeEnabled();
  await expect(
    page.getByText('Progression : 0/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  await lesson(page).click();
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await answerQuiz(page);
  await expect(page.getByText('Score : 2/3', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Fermer la leçon', exact: true })
    .click();
  await expect(
    page.getByText('Progression : 1/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await expect(updated(page)).toBeEnabled();
  await openCourse(page);
  await expect(
    page.getByText('Progression : 1/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await session.context.route('**/*', (route) => {
    if (
      route.request().resourceType() === 'image' &&
      new URL(route.request().url()).origin !== new URL(page.url()).origin
    )
      return route.abort('internetdisconnected');
    return route.fallback();
  });
  await lesson(page).click();
  await expect(
    page.getByRole('heading', {
      name: 'Repérer les étiquettes dans le portail Azure',
      exact: true,
      level: 2,
    }),
  ).toBeVisible();
  const screenshot = page.getByRole('img', {
    name: 'Liste des dépôts dans Azure Container Registry, avec le dépôt hello-world',
    exact: true,
  });
  await screenshot.scrollIntoViewIfNeeded();
  await expect(screenshot).toBeVisible();
  await expect(screenshot).toHaveAttribute('src', /^data:image\/png;base64,/);
  expect(
    await screenshot.evaluate(async (image) => {
      await image.decode();
      return image.naturalWidth > 1 && image.naturalHeight > 1;
    }),
  ).toBe(true);
  await expect(
    page.getByText(
      'Dans Référentiels, ouvrez un dépôt pour afficher ses étiquettes. Capture : Microsoft Learn.',
      { exact: true },
    ),
  ).toBeVisible();
  for (const language of ['bash', 'powershell']) {
    const expected = publication.lessons[0].content.match(
      new RegExp('```' + language + '\\n([\\s\\S]*?)\\n```'),
    )[1];
    const block = page.getByLabel(`Commandes ${language}`, { exact: true });
    expect(await block.textContent()).toBe(expected);
    await block.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    });
    await page.keyboard.press('ControlOrMeta+c');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      expected,
    );
    await block.evaluate((element) => {
      const textarea = document.createElement('textarea');
      textarea.id = 'browser-test-paste';
      element.parentElement.appendChild(textarea);
      textarea.focus();
    });
    await page.keyboard.press('ControlOrMeta+v');
    await expect(page.locator('#browser-test-paste')).toHaveValue(expected);
    await page
      .locator('#browser-test-paste')
      .evaluate((element) => element.remove());
  }
});

async function reachEnd(page) {
  const content = page.getByLabel('Contenu de la leçon', { exact: true });
  await content.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(
    page.getByRole('button', { name: 'Quiz', exact: true }),
  ).toBeEnabled();
}

async function answerQuiz(page, correct = [true, true, false]) {
  const answers = [
    [
      'Registre : monregistre.azurecr.io, dépôt : api, étiquette : v1',
      'Registre : api, dépôt : monregistre.azurecr.io, étiquette : v1',
    ],
    ['L’empreinte (digest)', 'L’étiquette latest'],
    ['Lister les étiquettes du dépôt api', 'Construire une image du dépôt api'],
  ];
  for (const [index, right] of correct.entries()) {
    await page
      .getByRole('radio', { name: answers[index][right ? 0 : 1], exact: true })
      .check();
    await page.getByRole('button', { name: 'Suivant', exact: true }).click();
  }
}

test('quiz fixe lecture complète et redémarrage hors ligne repart à première question vide', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  await lesson(page).click();
  const quiz = page.getByRole('button', { name: 'Quiz', exact: true });
  await expect(quiz).toBeInViewport({ ratio: 1 });
  await expect(quiz).toBeDisabled();
  await page
    .getByRole('button', { name: 'S’entraîner', exact: true })
    .dispatchEvent('click');
  await page
    .getByRole('button', { name: 'Retour à la leçon', exact: true })
    .click();
  await expect(quiz).toBeDisabled();
  const before = await quiz.boundingBox();
  await reachEnd(page);
  const after = await quiz.boundingBox();
  expect(Math.abs(before.y - after.y)).toBeLessThan(2);
  await quiz.click();
  await expect(
    page.getByRole('heading', {
      name: publication.lessons[0].quiz.questions[0].prompt,
      exact: true,
    }),
  ).toBeFocused();
  const reference = page.getByRole('radio', {
    name: 'Registre : monregistre.azurecr.io, dépôt : api, étiquette : v1',
    exact: true,
  });
  await reference.focus();
  await page.keyboard.press('Tab');
  const alternate = page.getByRole('radio', {
    name: 'Registre : api, dépôt : monregistre.azurecr.io, étiquette : v1',
    exact: true,
  });
  await expect(alternate).toBeFocused();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await page.keyboard.press('Space');
  await expect(alternate).toBeChecked();
  await expect(alternate).toBeDisabled();
  await expect(
    page.getByText('Réponse incorrecte', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('radio', { name: 'L’empreinte (digest)', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Suivant', exact: true }).click();
  await expect(
    page.getByRole('heading', {
      name: publication.lessons[0].quiz.questions[1].prompt,
      exact: true,
    }),
  ).toBeFocused();
  const digest = page.getByRole('radio', {
    name: 'L’empreinte (digest)',
    exact: true,
  });
  await digest.focus();
  await page.keyboard.press('Enter');
  await expect(digest).toBeChecked();
  await expect(digest).toBeDisabled();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/explore');
  await lesson(page).click();
  await expect(
    page.getByRole('button', { name: 'Quiz', exact: true }),
  ).toBeDisabled();
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await expect(
    page.getByRole('radio', {
      name: 'Registre : monregistre.azurecr.io, dépôt : api, étiquette : v1',
      exact: true,
    }),
  ).not.toBeChecked();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(page.getByText('Bonne réponse', { exact: true })).toHaveCount(0);
});

test('quiz réussi puis échoué recalcule parcours et nouvelle ouverture exige lecture', async ({
  page,
}) => {
  await page.goto('/');
  await openCourse(page);
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await lesson(page).click();
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await answerQuiz(page);
  await expect(page.getByText('Score : 2/3', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Recommencer le quiz', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Fermer la leçon', exact: true })
    .click();
  await expect(
    page.getByText('Progression : 1/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  const completed = page.getByRole('button', {
    name: /^Images et étiquettes.*terminée$/,
  });
  await expect(completed).toHaveCSS('border-top-width', '0px');
  await expect(completed.getByText('✓', { exact: true })).toBeVisible();
  await expect(completed.getByText('01', { exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await completed.evaluate((element) =>
    element.scrollIntoView({ block: 'center' }),
  );
  await page.screenshot({ path: '/tmp/becertified-completed-list-390.png' });
  await expect(page.getByText('Terminée', { exact: true })).toBeVisible();
  await completed.click();
  await expect(
    page.getByRole('button', { name: 'Quiz', exact: true }),
  ).toBeDisabled();
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await answerQuiz(page, [true, false, false]);
  await expect(page.getByText('Score : 1/3', { exact: true })).toBeVisible();
  await expect(page.getByText(/relire/i)).toBeVisible();
  await page
    .getByRole('button', { name: 'Fermer la leçon', exact: true })
    .click();
  await expect(
    page.getByText('Progression : 0/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Images et étiquettes.*terminée$/ }),
  ).toHaveCount(0);
});

test('simulation téléchargée redémarre hors ligne avec mêmes données et réponses vierges', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  await lesson(page).click();
  await expect(
    page.getByRole('button', { name: 'S’entraîner', exact: true }),
  ).toBeVisible({ timeout: 5000 });
  await page.getByRole('button', { name: 'S’entraîner', exact: true }).click();
  const data = await page
    .getByLabel('Étiquettes et empreintes simulées', { exact: true })
    .textContent();
  expect(data).toContain('v1');
  expect(data).toContain('v2');
  expect(data).toContain('sha256:');
  await page
    .getByLabel('Référence de l’image', { exact: true })
    .fill('monregistre.azurecr.io/api:v2');
  await page
    .getByRole('radio', {
      name: 'Une étiquette est un nom déplaçable',
      exact: true,
    })
    .check();
  await page
    .getByRole('radio', { name: 'v1 désigne un autre contenu', exact: true })
    .check();
  await page
    .getByRole('button', { name: 'Valider mes réponses', exact: true })
    .click();
  await expect(
    page.getByText(/La référence.*monregistre\.azurecr\.io\/api:v2/),
  ).toBeVisible();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/explore');
  await lesson(page).click();
  await expect(
    page.getByRole('button', { name: 'S’entraîner', exact: true }),
  ).toBeVisible({ timeout: 5000 });
  await page.getByRole('button', { name: 'S’entraîner', exact: true }).click();
  await expect(
    page.getByLabel('Étiquettes et empreintes simulées', { exact: true }),
  ).toHaveText(data);
  await expect(
    page.getByLabel('Référence de l’image', { exact: true }),
  ).toHaveValue('');
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(
    page.getByText(/La référence.*monregistre\.azurecr\.io\/api:v2/),
  ).toHaveCount(0);
  await expect(
    page.getByText(/Une étiquette peut être (déplacée|réaffectée)/),
  ).toHaveCount(0);
});

test('sources clavier et redémarrage hors ligne conservent liens et quiz accessible sans déplier', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await lesson(page).click();
  const sources = () =>
    page.getByRole('button', { name: 'Sources', exact: true });
  await expect(sources()).toHaveAttribute('aria-expanded', 'false');
  await reachEnd(page);
  await sources().focus();
  await page.keyboard.press('Enter');
  await expect(sources()).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Space');
  await expect(sources()).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Space');
  await expect(sources()).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Enter');
  await expect(sources()).toHaveAttribute('aria-expanded', 'false');
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await lesson(page).click();
  await expect(sources()).toHaveAttribute('aria-expanded', 'false');
  await reachEnd(page);
  await sources().click();
  await expect(
    page.getByRole('link', { name: /^Source Microsoft/ }),
  ).toHaveCount(publication.lessons[0].sourceLinks.length);
  for (const link of publication.lessons[0].sourceLinks)
    await expect(
      page.getByRole('link', {
        name: `Source Microsoft : ${link}`,
        exact: true,
      }),
    ).toHaveText(`${link} ↗`);
});

test('nouvelle leçon code hors Bash quiz et total publié persistent après redémarrage hors ligne', async ({
  session,
}) => {
  expect(publication.lessons).toHaveLength(28);
  const item = publication.lessons
    .slice(1)
    .find((lesson) => /```(?:yaml|python|sql|kql)\n/.test(lesson.content));
  expect(item).toBeTruthy();
  const catalog = JSON.parse(
    await readFile(
      new URL(
        '../../src/infrastructure/learning/ai-200-catalog.json',
        import.meta.url,
      ),
    ),
  );
  const title = catalog.find((lesson) => lesson.id === item.id).title;
  const [, language, code] = item.content.match(
    /```(yaml|python|sql|kql)\n([\s\S]*?)\n```/,
  );
  let page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await expect(updated(page)).toBeEnabled();
  await openCourse(page);
  await expect(
    page.getByText('Progression : 0/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', {
      name: `${title}, FR, disponible hors ligne`,
      exact: true,
    })
    .click();
  expect(
    await page
      .getByLabel(`Commandes ${language}`, { exact: true })
      .textContent(),
  ).toBe(code);
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  for (const question of item.quiz.questions) {
    await page
      .getByRole('radio', {
        name: question.options.find(
          (option) => option.id === question.correctOptionId,
        ).label,
        exact: true,
      })
      .click();
    await expect(
      page.getByText(question.explanation, { exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Suivant', exact: true }).click();
  }
  await expect(page.getByText('Score : 3/3', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Fermer la leçon', exact: true })
    .click();
  await expect(
    page.getByText('Progression : 1/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await expect(updated(page)).toBeEnabled();
  await openCourse(page);
  await expect(
    page.getByText('Progression : 1/28 leçons terminées', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', {
      name: `${title}, FR, disponible hors ligne, terminée`,
      exact: true,
    })
    .click();
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await expect(page.getByText('Question 1/3', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: item.quiz.questions[0].prompt,
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
});

test('examen hors ligne conserve réponses et échéance après redémarrage puis termine à échéance', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.clock.install({ time: new Date('2026-11-29T09:59:00Z') });
  await page.clock.pauseAt(new Date('2026-11-29T10:00:00Z'));
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  await page.goto('/');
  await openCourse(page);
  await expect(download(page)).toBeEnabled();
  await openCourse(page);
  await page.getByRole('button', { name: 'Examen blanc', exact: true }).click();
  await page
    .getByRole('button', { name: 'Commencer avec chrono', exact: true })
    .click();
  await expect(
    page.getByText('Temps restant : 12:00', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('radiogroup', { name: /^Question 1\b/ })
    .getByRole('radio')
    .nth(1)
    .check();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.clock.install({ time: new Date('2026-11-29T10:04:00Z') });
  await page.clock.pauseAt(new Date('2026-11-29T10:05:00Z'));
  await page.goto('/');
  await openCourse(page);
  await expect(download(page)).toBeEnabled();
  await openCourse(page);
  await page.getByRole('button', { name: 'Examen blanc', exact: true }).click();
  await expect(
    page.getByText('Temps restant : 07:00', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('radiogroup', { name: /^Question 1\b/ })
      .getByRole('radio')
      .nth(1),
  ).toBeChecked();
  await page.clock.fastForward(8 * 60 * 1000);
  await expect(page.getByText('Score : 1/8', { exact: true })).toBeVisible();
});

test('examen complet hors ligne reprend réponses et échéance après redémarrage puis termine à échéance', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.clock.install({ time: new Date('2026-11-29T09:59:00Z') });
  await page.clock.pauseAt(new Date('2026-11-29T10:00:00Z'));
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  await page.goto('/');
  await openCourse(page);
  await expect(download(page)).toBeEnabled();
  await openCourse(page);
  await expect(
    page.getByRole('button', { name: 'Examen blanc complet', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Examen blanc complet', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Commencer avec chrono', exact: true })
    .click();
  await expect(
    page.getByText('Temps restant : 60:00', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('radiogroup', { name: /^Question 1\b/ })
    .getByRole('radio')
    .first()
    .check();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.clock.install({ time: new Date('2026-11-29T10:14:00Z') });
  await page.clock.pauseAt(new Date('2026-11-29T10:15:00Z'));
  await page.goto('/');
  await openCourse(page);
  await expect(download(page)).toBeEnabled();
  await openCourse(page);
  await page
    .getByRole('button', { name: 'Examen blanc complet', exact: true })
    .click();
  await expect(
    page.getByText('Temps restant : 45:00', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('radiogroup', { name: /^Question 1\b/ })
      .getByRole('radio')
      .first(),
  ).toBeChecked();
  await page.clock.fastForward(45 * 60 * 1000);
  await expect(
    page.getByRole('heading', { name: 'Corrections', exact: true }),
  ).toBeVisible();
});

test('lecteur des téléchargements reste dans son onglet après Mon compte', async ({
  page,
}) => {
  await page.goto('/');
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await page.getByRole('tab', { name: 'Téléchargements', exact: true }).click();
  await lesson(page).click();
  await expect(
    page.getByRole('button', { name: 'Fermer la leçon', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Mon compte', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Mon compte', exact: true }),
  ).toBeVisible();
  await page.getByRole('tab', { name: 'Leçons', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Fermer la leçon', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('tab', { name: 'Téléchargements', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Fermer la leçon', exact: true }),
  ).toBeVisible();
});

test('couleur équipée et preuve de maîtrise persistent après redémarrage sans contenu réseau', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.goto('/');
  await page.evaluate(
    (id) =>
      localStorage.setItem(
        '@beCertified/lesson-progress/v1/xp-snapshot',
        JSON.stringify({
          completed: {},
          finalizedQuizzes: [],
          completedCourses: ['a', 'b', 'c', 'd'],
          validatedQuizzes: [id],
        }),
      ),
    publication.lessons[0].id,
  );
  await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
  await page.getByRole('button', { name: '15 min', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Heure du rappel HH:MM', exact: true })
    .fill('18:30');
  await page
    .getByRole('button', { name: 'Sauvegarder le rappel', exact: true })
    .click();
  await expect(page.getByRole('alert')).toHaveText(
    'Notifications indisponibles ou refusées. Vous pouvez continuer à étudier.',
  );
  await page.evaluate(() =>
    localStorage.setItem(
      '@beCertified/study-reminder/v1',
      JSON.stringify('18:30'),
    ),
  );
  await page.getByRole('button', { name: 'Équiper Doré', exact: true }).click();
  await expect(
    page.getByText('Couleur équipée : Doré', { exact: true }),
  ).toBeVisible();
  await session.restart();
  await session.context.route('**/courses/ai-200.fr.json', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/');
  await page.getByRole('tab', { name: 'Mon compte', exact: true }).click();
  await expect(
    page.getByText('Couleur équipée : Doré', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: '15 min ✓', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: 'Heure du rappel HH:MM', exact: true }),
  ).toHaveValue('18:30');
  await expect(
    page.getByText('Maîtrise : 1/28 quiz validés (4 %)', { exact: true }),
  ).toBeVisible();
});

test('accueil révise puis reprend leçon après redémarrage sans contenu réseau', async ({
  session,
}) => {
  let page = await session.context.newPage();
  await page.goto('/');
  await openCourse(page);
  await download(page).click();
  await expect(updated(page)).toBeEnabled();
  await lesson(page).click();
  await reachEnd(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await answerQuiz(page);
  await expect(page.getByText('Score : 2/3', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Fermer la leçon', exact: true })
    .click();
  await page.getByRole('button', { name: 'Retour', exact: true }).click();
  await page
    .getByRole('button', { name: 'Réviser une question', exact: true })
    .click();
  await page
    .getByRole('button', {
      name: 'Lister les étiquettes du dépôt api',
      exact: true,
    })
    .click();
  await page
    .getByRole('button', { name: 'Retour aux leçons', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Reprendre : Construire et conserver/ }),
  ).toBeVisible();
  await session.restart();
  await session.context.route('**/courses/**', (route) =>
    route.abort('internetdisconnected'),
  );
  page = await session.context.newPage();
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: 'Réviser une question', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: /^Reprendre : Construire et conserver/ })
    .click();
  await expect(
    page.getByRole('button', { name: 'Fermer la leçon', exact: true }),
  ).toBeVisible();
});
