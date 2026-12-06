import type { Lesson } from '../src/domain/learning/entities/lesson';
import { router, Stack } from 'expo-router';
import { Linking, StyleSheet } from 'react-native';
import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import {
  act,
  cleanup,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';
import Account from '../src/app/account';
import { LessonReaderModal } from '../src/components/learning/lesson-reader-modal';
import { lessonProgressStore } from '../src/infrastructure/learning/lesson-progress-store';

const mockRecords = new Map<string, string>();
let mockOnline = false;
const originalOpenURL = Linking.openURL;
let mockSourceFails = false;
const mockOpenedSources: string[] = [];
let mockInvalidContent = false;
let mockWriteFails = false;
let mockWriteLimit = Infinity;
let mockContentDamage = '';
let mockVersionSix = false;
let mockProgressWriteFails = false;
let mockProgressReadFails = false;
let mockProgressWritePending: Promise<void> | undefined;
let mockDownloadReadPending: Promise<void> | undefined;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => {
      if (key.startsWith('@beCertified/course-download/v1/'))
        await mockDownloadReadPending;
      if (
        mockProgressReadFails &&
        key.startsWith('@beCertified/lesson-progress/v1/')
      )
        throw new Error('Progress unavailable');
      return mockRecords.get(key) ?? null;
    },
    removeItem: async (key: string) => {
      if (mockWriteFails) throw new Error('Storage interrupted');
      mockRecords.delete(key);
    },
    setItem: async (key: string, value: string) => {
      if (
        key.startsWith('@beCertified/course-download/v1/') &&
        [...mockRecords.keys()].filter((item) =>
          item.startsWith('@beCertified/course-download/v1/'),
        ).length >= mockWriteLimit
      )
        throw new Error('Download interrupted');
      if (mockWriteFails) throw new Error('Storage interrupted');
      if (key.startsWith('@beCertified/lesson-progress/v1/')) {
        await mockProgressWritePending;
        if (mockProgressWriteFails) throw new Error('Progress interrupted');
      }
      mockRecords.set(key, value);
    },
  },
}));

beforeEach(() => {
  mockRecords.clear();
  mockSourceFails = false;
  mockOpenedSources.length = 0;
  Linking.openURL = async (url: string) => {
    if (mockSourceFails) throw new Error('Offline');
    mockOpenedSources.push(url);
  };
  mockOnline = false;
  mockInvalidContent = false;
  mockWriteFails = false;
  mockWriteLimit = Infinity;
  mockProgressWriteFails = false;
  mockProgressReadFails = false;
  mockProgressWritePending = undefined;
  mockDownloadReadPending = undefined;
  mockContentDamage = '';
  mockVersionSix = false;
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = 'https://content.becertified.test';
  globalThis.fetch = async (url) => {
    if (url !== 'https://content.becertified.test/courses/ai-200.fr.json')
      throw new Error('Unknown content URL');
    if (!mockOnline) throw new Error('Offline');
    const publication = JSON.parse(
      JSON.stringify(require('../public/courses/ai-200.fr.json')),
    );
    if (mockVersionSix) {
      publication.lessons[0] = JSON.parse(
        JSON.stringify(require('./fixtures/ai-200.fr.v5.json').lessons[0]),
      );
      publication.lessons[0].version = '6';
      publication.lessons[0].content =
        '## Repérer les étiquettes dans le portail Azure\n\n**Une étiquette peut être réaffectée.**\n\n[[screenshot]]\n\n' +
        publication.lessons[0].content;
      publication.lessons[0].screenshot = {
        alt: 'Liste des dépôts dans Azure Container Registry, avec le dépôt hello-world',
        caption:
          'Dans Référentiels, ouvrez un dépôt pour afficher ses étiquettes. Capture : Microsoft Learn.',
        pngBase64: require('../public/courses/ai-200.fr.json').lessons[0]
          .screenshot.pngBase64,
      };
      if (mockContentDamage === 'repère dans code')
        publication.lessons[0].content =
          publication.lessons[0].content.replace('[[screenshot]]', '') +
          '\n\n```bash\n\n[[screenshot]]\n\n```';
      if (mockContentDamage === 'repère absent')
        publication.lessons[0].content = publication.lessons[0].content.replace(
          '[[screenshot]]',
          '',
        );
      if (mockContentDamage === 'repère dupliqué')
        publication.lessons[0].content += '\n\n[[screenshot]]';
      if (mockContentDamage === 'capture absente')
        delete publication.lessons[0].screenshot;
      if (mockContentDamage === 'capture corrompue')
        publication.lessons[0].screenshot.pngBase64 = 'invalid-png';
      if (mockContentDamage === 'en-tête PNG invalide')
        publication.lessons[0].screenshot.pngBase64 =
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAwQAAADCzD0TAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      if (mockContentDamage === 'PNG modifié')
        publication.lessons[0].screenshot.pngBase64 =
          publication.lessons[0].screenshot.pngBase64.slice(0, -5) + 'AAAA=';
      if (mockContentDamage === 'PNG tronqué')
        publication.lessons[0].screenshot.pngBase64 =
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8A';
      if (mockContentDamage === 'alternative absente')
        publication.lessons[0].screenshot.alt = '';
      if (mockContentDamage === 'légende absente')
        publication.lessons[0].screenshot.caption = '';
    }
    if (mockContentDamage === 'source externe')
      publication.lessons[1].sourceLinks = ['https://example.com/lesson'];
    if (mockContentDamage === 'identité dupliquée')
      publication.lessons[1] = publication.lessons[0];
    if (mockContentDamage === 'exercice absent')
      delete publication.lessons[0].practice;
    if (mockContentDamage === 'quiz absent') delete publication.lessons[0].quiz;
    if (mockContentDamage === 'réponse correcte inconnue') {
      publication.lessons[0].quiz.questions[0].correctOptionId = 'absent';
    }
    if (mockContentDamage === 'code absent')
      publication.lessons[0].content = 'Une publication incomplète.';
    if (mockContentDamage === 'fermeture bash absente')
      publication.lessons[0].content = publication.lessons[0].content.replace(
        '\n```\n\n```powershell',
        '\n\n```powershell',
      );
    if (mockContentDamage === 'code coupé')
      publication.lessons[0].content =
        publication.lessons[0].content.split('```powershell')[0] +
        '```powershell\n$registre =';
    return new Response(
      JSON.stringify(mockInvalidContent ? { lessons: [] } : publication),
    );
  };
});

afterEach(() => {
  Linking.openURL = originalOpenURL;
});

async function openRoute(path = '/') {
  await renderRouter(
    { index: Lessons, explore: Downloads, account: Account },
    { initialUrl: path },
  );
  await waitFor(() =>
    expect(
      screen.queryByText('Chargement des leçons enregistrées…'),
    ).toBeNull(),
  );
  if (path === '/') {
    await press('Voir les leçons du cours AI-200');
    await press('Conteneurs');
  }
}

async function press(name: string) {
  if (
    name === 'Voir les leçons du cours AI-200' &&
    !screen.queryByRole('button', { name })
  )
    return;
  await fireEvent.press(
    screen.queryByRole('button', { name }) ??
      screen.getByRole('button', { name: `${name}, terminée` }),
  );
}

const unsaved =
  'Images et étiquettes dans Azure Container Registry, FR, non téléchargée';
const saved =
  'Images et étiquettes dans Azure Container Registry, FR, disponible hors ligne';
const save = 'Télécharger le cours en français';

function seedRemainingDownloads() {
  const publication: {
    lessons: Lesson[];
  } = require('../public/courses/ai-200.fr.json');
  for (const lesson of publication.lessons.slice(1)) {
    mockRecords.set(
      `@beCertified/course-download/v1/${lesson.id}/fr`,
      JSON.stringify(lesson),
    );
  }
}

test('première ouverture hors ligne demande une connexion en français sans verrou ni connexion au compte', async () => {
  await openRoute();
  expect(
    screen.queryAllByRole('button', {
      name: /FR, non téléchargée/,
      disabled: true,
    }),
  ).toHaveLength(0);
  await press(unsaved);
  expect(await screen.findByText('CONNEXION NÉCESSAIRE')).toBeTruthy();
  expect(
    screen.getByText(
      'Connectez-vous à Internet puis téléchargez le cours depuis Leçons pour lire cette leçon hors ligne.',
    ),
  ).toBeTruthy();
});

test('téléchargement explicite puis redémarrage hors ligne conserve contenu français et sources accessibles', async () => {
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(
    (await screen.findAllByText(/monregistre.azurecr.io/)).length,
  ).toBeGreaterThan(0);
  expect(
    screen.getByText(/Services → Référentiels → api → Balises → v1/),
  ).toBeTruthy();
  expect(
    screen.getByText(
      'monregistre.azurecr.io/api@sha256:ebe6fceae8fdef90a7b67baab5ae48a91de8f603bb43f8e27de5ad8cee2c3bac',
    ),
  ).toBeTruthy();
  expect(
    screen.getByText(
      /api est le dépôt et @ sépare le dépôt de son empreinte.*sha256 indique l’algorithme.*64 caractères hexadécimaux.*étiquette v1 peut être réaffectée/,
    ),
  ).toBeTruthy();
  const term = screen.getByText('container image');
  expect(StyleSheet.flatten(term.props.style)).toMatchObject({
    fontStyle: 'italic',
  });
  for (const language of ['bash', 'powershell']) {
    const block = screen.getByLabelText(`Commandes ${language}`);
    expect(block.props.selectable).toBe(true);
    expect(block.props.children).toContain('# Lister les étiquettes');
    expect(block.props.children).toContain('az acr repository list');
    expect(block.props.children).toContain('az acr login');
    expect(block.props.children).toContain('docker build');
    expect(block.props.children).toContain('docker tag');
    expect(block.props.children).toContain('docker push');
    expect(block.props.children).toContain('--query loginServer');
    expect(block.props.children).toContain(
      'az acr repository show-tags --name "$registre" --repository "$image" --output table',
    );
    expect(
      block.props.children.startsWith(
        language === 'bash' ? 'registre=' : '$registre =',
      ),
    ).toBe(true);
  }
  expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.getByText('Version 7 · Vérifié le 2026-11-28')).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'Sources', expanded: false }),
  ).toBeTruthy();
  expect(screen.queryAllByRole('link')).toHaveLength(0);
  await press('Sources');
  expect(
    screen.getByRole('button', { name: 'Sources', expanded: true }),
  ).toBeTruthy();
  const links = require('../public/courses/ai-200.fr.json').lessons[0]
    .sourceLinks;
  expect(
    screen.getAllByRole('link').map((link) => link.props.accessibilityLabel),
  ).toEqual(links.map((link: string) => `Source Microsoft : ${link}`));
  mockSourceFails = true;
  await fireEvent.press(
    screen.getByRole('link', { name: `Source Microsoft : ${links[0]}` }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Impossible d’ouvrir la source. Vérifiez votre connexion puis réessayez.',
  );
  expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
  mockSourceFails = false;
  await fireEvent.press(
    screen.getByRole('link', { name: `Source Microsoft : ${links[0]}` }),
  );
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  expect(mockOpenedSources).toEqual([links[0]]);
  await press('Sources');
  expect(screen.queryAllByRole('link')).toHaveLength(0);
  await press('Sources');
  await press('Fermer la leçon');
  await press(saved);
  expect(
    screen.getByRole('button', { name: 'Sources', expanded: false }),
  ).toBeTruthy();
  expect(screen.queryAllByRole('link')).toHaveLength(0);
});

test.each(['réseau', 'contenu', 'stockage'])(
  'échec %s permet de réessayer sans faux succès',
  async (failure) => {
    mockOnline = failure !== 'réseau';
    mockInvalidContent = failure === 'contenu';
    mockWriteFails = failure === 'stockage';
    await openRoute();
    await fireEvent.press(
      screen.getByRole('button', {
        name: /(?:Télécharger|Mettre à jour) le cours en français/,
      }),
    );
    expect(
      await screen.findByText(
        'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /^Cours disponible/ }),
    ).toBeNull();
    expect(
      screen.queryByRole('progressbar', { name: 'Téléchargement du cours' }),
    ).toBeNull();
    await press(unsaved);
    if (failure === 'stockage') {
      expect(
        await screen.findByText('Identifiant : acr-images-tags'),
      ).toBeTruthy();
      expect(screen.queryByText('CONNEXION NÉCESSAIRE')).toBeNull();
    } else {
      expect(await screen.findByText('CONNEXION NÉCESSAIRE')).toBeTruthy();
    }
    await press('Fermer la leçon');
    mockOnline = true;
    mockInvalidContent = false;
    mockWriteFails = false;
    await press(save);
    await screen.findByRole('button', {
      name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
    });
  },
);

test.each([
  ...[
    'réseau',
    'contenu',
    'stockage',
    'code absent',
    'code coupé',
    'fermeture bash absente',
    'quiz absent',
    'réponse correcte inconnue',
    'exercice absent',
  ].map((failure) => [failure, '1']),
  ['réseau', '4'],
])(
  'mise à jour après échec %s conserve version %s puis remplace au nouvel essai',
  async (failure, version) => {
    seedRemainingDownloads();
    const previous =
      version === '4'
        ? require('./fixtures/ai-200.fr.v4.json').lessons[0]
        : {
            ...require('./fixtures/ai-200.fr.v4.json').lessons[0],
            content: 'Ancienne leçon en texte brut.',
            version: '1',
            verifiedOn: '2026-11-22',
            sourceLinks: [
              'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-concepts',
            ],
          };
    mockRecords.set(
      '@beCertified/course-download/v1/acr-images-tags/fr',
      JSON.stringify(previous),
    );
    await openRoute();
    mockOnline = failure !== 'réseau';
    mockInvalidContent = failure === 'contenu';
    mockWriteFails = failure === 'stockage';
    mockContentDamage = failure;
    await press(
      'Cours disponible hors ligne. Mettre à jour le cours en français',
    );
    await screen.findByText(
      'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
    );
    expect(
      screen.getByRole('button', {
        name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
      }),
    ).toBeTruthy();
    await cleanup();
    mockOnline = false;
    await openRoute('/explore');
    await press(saved);
    expect(
      await screen.findByText(
        `Version ${previous.version} · Vérifié le ${previous.verifiedOn}`,
      ),
    ).toBeTruthy();
    await press('Sources');
    expect(
      screen.getAllByRole('link').map((link) => link.props.accessibilityLabel),
    ).toEqual(
      previous.sourceLinks.map((link: string) => `Source Microsoft : ${link}`),
    );
    if (version === '4')
      expect(screen.getByLabelText('Commandes bash').props.children).toContain(
        'az acr repository show-tags',
      );
    else expect(screen.getByText(previous.content)).toBeTruthy();
    expect(
      JSON.parse(
        mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!,
      ),
    ).toEqual(previous);
    await cleanup();
    mockOnline = true;
    mockInvalidContent = false;
    mockWriteFails = false;
    mockContentDamage = '';
    await openRoute();
    await press(
      'Cours disponible hors ligne. Mettre à jour le cours en français',
    );
    await waitFor(() =>
      expect(
        JSON.parse(
          mockRecords.get(
            '@beCertified/course-download/v1/acr-images-tags/fr',
          )!,
        ).version,
      ).toBe('7'),
    );
    await cleanup();
    mockOnline = false;
    await openRoute('/explore');
    await press(saved);
    expect(
      await screen.findByText('Version 7 · Vérifié le 2026-11-28'),
    ).toBeTruthy();
    expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
    await press('Sources');
    expect(
      screen.getAllByRole('link', { name: /Source Microsoft/ }),
    ).toHaveLength(5);
    expect(screen.getByLabelText('Commandes bash').props.children).toContain(
      'registre=',
    );
    expect(
      screen.getByLabelText('Commandes powershell').props.children,
    ).toContain('$registre =');
    if (version === '4') {
      expect(
        screen.getByText(/Services → Référentiels → api → Balises → v1/),
      ).toBeTruthy();
      for (const language of ['bash', 'powershell']) {
        const block = screen.getByLabelText(`Commandes ${language}`);
        expect(block.props.selectable).toBe(true);
        expect(block.props.children).toContain('docker build');
        expect(block.props.children).toContain('docker tag');
        expect(block.props.children).toContain('docker push');
      }
    }
  },
);

test.each([
  'réseau',
  'stockage',
  'capture absente',
  'capture corrompue',
  'PNG tronqué',
  'PNG modifié',
  'en-tête PNG invalide',
  'repère absent',
  'repère dupliqué',
  'repère dans code',
  'alternative absente',
  'légende absente',
])(
  'mise à jour v6 après échec %s conserve v5 lisible hors ligne puis accepte nouvel essai',
  async (failure) => {
    seedRemainingDownloads();
    const previous = require('./fixtures/ai-200.fr.v5.json').lessons[0];
    const key = '@beCertified/course-download/v1/acr-images-tags/fr';
    mockRecords.set(key, JSON.stringify(previous));
    mockVersionSix = true;
    mockOnline = failure !== 'réseau';
    mockWriteFails = failure === 'stockage';
    mockContentDamage = failure;
    await openRoute();
    await press(
      'Cours disponible hors ligne. Mettre à jour le cours en français',
    );
    await screen.findByText(
      'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
    );
    await cleanup();
    mockOnline = false;
    await openRoute('/explore');
    await press(saved);
    expect(
      await screen.findByText(`Version 5 · Vérifié le ${previous.verifiedOn}`),
    ).toBeTruthy();
    expect(screen.getByLabelText('Commandes bash').props.children).toContain(
      'docker push',
    );
    expect(JSON.parse(mockRecords.get(key)!)).toEqual(previous);
    await cleanup();
    mockOnline = true;
    mockWriteFails = false;
    mockContentDamage = '';
    await openRoute();
    await press(
      'Cours disponible hors ligne. Mettre à jour le cours en français',
    );
    await waitFor(() =>
      expect(JSON.parse(mockRecords.get(key)!).version).toBe('6'),
    );
    await cleanup();
    mockOnline = false;
    await openRoute('/explore');
    await press(saved);
    expect(
      await screen.findByText(`Version 6 · Vérifié le ${previous.verifiedOn}`),
    ).toBeTruthy();
    expect(
      screen.getByRole('header', {
        name: 'Repérer les étiquettes dans le portail Azure',
      }),
    ).toBeTruthy();
    expect(
      StyleSheet.flatten(
        screen.getByText('Une étiquette peut être réaffectée.').props.style,
      ).fontWeight,
    ).toMatch(/bold|[6-9]00/);
    expect(
      screen.getByRole('image', {
        name: 'Liste des dépôts dans Azure Container Registry, avec le dépôt hello-world',
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Dans Référentiels, ouvrez un dépôt pour afficher ses étiquettes. Capture : Microsoft Learn.',
      ),
    ).toBeTruthy();
    for (const language of ['bash', 'powershell'])
      expect(
        screen.getByLabelText(`Commandes ${language}`).props.selectable,
      ).toBe(true);
  },
);

const progressKey = '@beCertified/lesson-progress/v1/acr-images-tags';
const complete = 'Marquer comme terminée';

async function downloadAndOpen() {
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  mockOnline = false;
  await press(saved);
  await screen.findByText('Identifiant : acr-images-tags');
}

const correctOptions = [
  'Registre : monregistre.azurecr.io, dépôt : api, étiquette : v1',
  'L’empreinte (digest)',
  'Lister les étiquettes du dépôt api',
];
const incorrectOptions = [
  'Registre : api, dépôt : monregistre.azurecr.io, étiquette : v1',
  'L’étiquette latest',
  'Construire une image du dépôt api',
];

async function reachLessonEnd() {
  await fireEvent(screen.getByLabelText('Contenu de la leçon'), 'layout', {
    nativeEvent: { layout: { height: 600, width: 350 } },
  });
  await fireEvent(
    screen.getByLabelText('Contenu de la leçon'),
    'contentSizeChange',
    350,
    1200,
  );
  await fireEvent.scroll(screen.getByLabelText('Contenu de la leçon'), {
    nativeEvent: {
      contentOffset: { y: 600 },
      layoutMeasurement: { height: 600 },
      contentSize: { height: 1200 },
    },
  });
}

async function openQuiz() {
  await reachLessonEnd();
  await press('Quiz');
  await screen.findByRole('radio', { name: correctOptions[0] });
}

async function answer(question: number, correct = true) {
  await fireEvent.press(
    screen.getByRole('radio', {
      name: (correct ? correctOptions : incorrectOptions)[question - 1],
    }),
  );
  await screen.findByText(correct ? 'Bonne réponse' : 'Réponse incorrecte', {
    exact: true,
  });
}

async function finishQuiz(answers: boolean[]) {
  for (const [index, correct] of answers.entries()) {
    await answer(index + 1, correct);
    await press('Suivant');
  }
}

test('premier quiz échoué hors ligne affiche XP après sauvegarde puis reprise garde total', async () => {
  await downloadAndOpen();
  await openQuiz();
  mockProgressWriteFails = true;
  await finishQuiz([false, false, false]);
  await screen.findByText(
    'Impossible d’enregistrer la progression. Réessayez.',
  );
  expect(screen.queryByText('+10 XP')).toBeNull();
  mockProgressWriteFails = false;
  await press('Réessayer l’enregistrement du résultat');
  expect(await screen.findByText('+10 XP')).toBeTruthy();
  expect(screen.queryByLabelText('Total : 10 XP')).toBeNull();
  expect(screen.queryByText('Prochain palier : 100 XP')).toBeNull();
  await cleanup();
  await openRoute('/account');
  expect(await screen.findByLabelText('Total : 10 XP')).toBeTruthy();
  expect(screen.getByText('Prochain palier : 100 XP')).toBeTruthy();
  await act(async () => router.navigate('/'));
  await press('Voir les leçons du cours AI-200');
  await press('Conteneurs');
  await press(saved);
  await openQuiz();
  await finishQuiz([false, false, false]);
  expect(await screen.findByText('Score : 0/3')).toBeTruthy();
  expect(screen.queryByText('+10 XP')).toBeNull();
  await press('Fermer la leçon');
  await act(async () => router.navigate('/account'));
  expect(await screen.findByLabelText('Total : 10 XP')).toBeTruthy();
});

test('dernière leçon validée affiche gain quiz et cours, progression existante préservée', async () => {
  const publication: {
    lessons: Lesson[];
  } = require('../public/courses/ai-200.fr.json');
  for (const lesson of publication.lessons.slice(1))
    mockRecords.set(
      `@beCertified/lesson-progress/v1/${lesson.id}`,
      'completed',
    );
  await downloadAndOpen();
  await openQuiz();
  await finishQuiz([true, true, true]);
  expect(await screen.findByText('+60 XP')).toBeTruthy();
  expect(screen.queryByLabelText('Total : 60 XP')).toBeNull();
  await press('Fermer la leçon');
  await press('Voir les leçons du cours AI-200');
  expect(
    await screen.findByText('Progression : 28/28 leçons terminées'),
  ).toBeTruthy();
  await act(async () => router.navigate('/account'));
  expect(
    await screen.findByText('Maîtrise : 1/28 quiz validés (4 %)'),
  ).toBeTruthy();
  expect(screen.getByLabelText('Total : 60 XP')).toBeTruthy();
});

test('lecture ACR exige une nouvelle fin de contenu à chaque ouverture sans complétion manuelle', async () => {
  await downloadAndOpen();
  expect(screen.queryByRole('button', { name: complete })).toBeNull();
  expect(
    screen.getByRole('button', { name: 'Quiz', disabled: true }),
  ).toBeTruthy();
  await reachLessonEnd();
  expect(
    screen.getByRole('button', { name: 'Quiz', disabled: false }),
  ).toBeTruthy();
  await press('Fermer la leçon');
  await press(saved);
  expect(
    screen.getByRole('button', { name: 'Quiz', disabled: true }),
  ).toBeTruthy();
  expect(mockRecords.has(progressKey)).toBe(false);
});

test('contenu tenant entièrement dans le lecteur permet immédiatement le quiz', async () => {
  const lesson = {
    ...require('../public/courses/ai-200.fr.json').lessons[0],
    version: '1',
    content: 'Une courte leçon.',
  };
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(lesson),
  );
  await openRoute();
  await press(saved);
  await fireEvent(screen.getByLabelText('Contenu de la leçon'), 'layout', {
    nativeEvent: { layout: { height: 600, width: 350 } },
  });
  await fireEvent(
    screen.getByLabelText('Contenu de la leçon'),
    'contentSizeChange',
    350,
    200,
  );
  expect(
    screen.getByRole('button', { name: 'Quiz', disabled: false }),
  ).toBeTruthy();
});

test('une question modale sélectionne verrouille et explique immédiatement puis Suivant avance', async () => {
  await downloadAndOpen();
  await openQuiz();
  expect(screen.queryByRole('radio', { name: correctOptions[1] })).toBeNull();
  expect(
    screen.queryByRole('button', { name: 'Suivant', disabled: false }),
  ).toBeNull();
  await answer(1);
  expect(
    screen.getByText(/Le registre est monregistre\.azurecr\.io/),
  ).toBeTruthy();
  expect(
    screen.getByRole('radio', {
      name: correctOptions[0],
      checked: true,
      disabled: true,
    }),
  ).toBeTruthy();
  expect(
    screen.getByRole('radio', { name: incorrectOptions[0], disabled: true }),
  ).toBeTruthy();
  await press('Suivant');
  expect(screen.queryByRole('radio', { name: correctOptions[0] })).toBeNull();
  expect(
    screen.getByRole('radio', { name: correctOptions[1], checked: false }),
  ).toBeTruthy();
  expect(mockRecords.has(progressKey)).toBe(false);
});

test.each([
  [true, 2, 'completed'],
  [false, 1, 'incomplete'],
] as const)(
  'résultat %s donne %s sur trois et recalcule progression %s',
  async (passes, score, state) => {
    if (!passes) mockRecords.set(progressKey, 'completed');
    await downloadAndOpen();
    await openQuiz();
    await finishQuiz([true, passes, false]);
    await screen.findByText(`Score : ${score}/3`);
    if (!passes) expect(await screen.findByText(/relire/i)).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Recommencer le quiz' }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'J’ai relu la leçon' }),
    ).toBeNull();
    await press('Fermer la leçon');
    await press('Voir les leçons du cours AI-200');
    expect(
      await screen.findByText(
        `Progression : ${passes ? 1 : 0}/28 leçons terminées`,
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole('progressbar', { name: 'Progression : Conteneurs' }),
    ).toHaveAccessibilityValue({ min: 0, max: 8, now: passes ? 1 : 0 });
    if (passes) {
      const row = screen.getByRole('button', { name: `${saved}, terminée` });
      expect(StyleSheet.flatten(row.props.style).borderColor).toBe('#087A61');
      expect(screen.getByText('✓  Terminée')).toBeTruthy();
    } else
      expect(
        screen.queryByRole('button', { name: `${saved}, terminée` }),
      ).toBeNull();
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(
      state === 'completed',
    );
  },
);

test('tentative interrompue préserve validation et réouverture hors ligne repart vide à question un', async () => {
  mockRecords.set(progressKey, 'completed');
  await downloadAndOpen();
  await openQuiz();
  await answer(1, false);
  await press('Suivant');
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  expect(
    screen.getByRole('button', { name: 'Quiz', disabled: true }),
  ).toBeTruthy();
  await openQuiz();
  expect(
    screen.getByRole('radio', { name: correctOptions[0], checked: false }),
  ).toBeTruthy();
  expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0);
  expect(screen.queryByText('Réponse incorrecte', { exact: true })).toBeNull();
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
});

test.each([true, false])(
  'échec de résultat %s conserve progression précédente puis réessaie même résultat',
  async (passes) => {
    if (!passes) mockRecords.set(progressKey, 'completed');
    await downloadAndOpen();
    await openQuiz();
    mockProgressWriteFails = true;
    await finishQuiz([true, passes, false]);
    await screen.findByText(
      'Impossible d’enregistrer la progression. Réessayez.',
    );
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(!passes);
    mockProgressWriteFails = false;
    await press('Réessayer l’enregistrement du résultat');
    await act(async () => {
      expect(await lessonProgressStore.read('acr-images-tags')).toBe(passes);
    });
    expect(
      screen.queryByText('Impossible d’enregistrer la progression. Réessayez.'),
    ).toBeNull();
    await cleanup();
    await openRoute();
    await press('Voir les leçons du cours AI-200');
    expect(
      await screen.findByText(
        `Progression : ${passes ? 1 : 0}/28 leçons terminées`,
      ),
    ).toBeTruthy();
  },
);

test('ancienne version sans quiz reste lisible après mise à jour échouée puis obtient quiz par action explicite réussie', async () => {
  seedRemainingDownloads();
  const legacy = {
    ...require('../public/courses/ai-200.fr.json').lessons[0],
    version: '2',
  };
  delete legacy.quiz;
  delete legacy.practice;
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(legacy),
  );
  await openRoute();
  await press(saved);
  await screen.findByText('Version 2 · Vérifié le 2026-11-28');
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  expect(
    screen.getByText(
      'Mettez à jour le cours dans Leçons pour télécharger le quiz.',
    ),
  ).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Quiz de la leçon' })).toBeNull();
  await press('Fermer la leçon');
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await screen.findByText(
    'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
  );
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Version 2 · Vérifié le 2026-11-28');
  expect(
    screen.getByText(
      'Mettez à jour le cours dans Leçons pour télécharger le quiz.',
    ),
  ).toBeTruthy();
  await cleanup();
  mockOnline = true;
  await openRoute();
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await waitFor(() =>
    expect(
      JSON.parse(
        mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!,
      ).version,
    ).toBe('7'),
  );
  mockOnline = false;
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await openQuiz();
});

const practiceTag = 'Une étiquette est un nom déplaçable';
const practiceMoved = 'v1 désigne un autre contenu';

async function openPractice() {
  await press('S’entraîner');
  await screen.findByLabelText('Référence de l’image');
}

test('simulation ACR hors ligne explique référence et deux choix corrects sans modifier quiz ni progression', async () => {
  await downloadAndOpen();
  await openQuiz();
  await answer(1);
  await press('Retour à la leçon');
  await openPractice();
  await fireEvent.changeText(
    screen.getByLabelText('Référence de l’image'),
    'monregistre.azurecr.io/api:v2',
  );
  await fireEvent.press(screen.getByRole('radio', { name: practiceTag }));
  await fireEvent.press(screen.getByRole('radio', { name: practiceMoved }));
  await press('Valider mes réponses');
  expect(screen.getAllByText('Bonne réponse', { exact: true })).toHaveLength(3);
  expect(
    screen.queryAllByText('Réponse incorrecte', { exact: true }),
  ).toHaveLength(0);
  expect(
    screen.getByText(/La référence.*monregistre\.azurecr\.io\/api:v2/),
  ).toBeTruthy();
  expect(
    screen.getByText(/Une étiquette peut être (déplacée|réaffectée)/),
  ).toBeTruthy();
  expect(screen.getByText(/^Si v1.*(autre|différent).*contenu/)).toBeTruthy();
  await press('Retour à la leçon');
  expect(screen.queryByRole('button', { name: complete })).toBeNull();
  expect(mockRecords.has(progressKey)).toBe(false);
});

test('simulation ACR corrige référence et choix erronés puis réessai gratuit efface réponses et explications', async () => {
  await downloadAndOpen();
  await openPractice();
  await fireEvent.changeText(
    screen.getByLabelText('Référence de l’image'),
    'monregistre.azurecr.io/v2:api',
  );
  await fireEvent.press(
    screen.getByRole('radio', {
      name: 'Une étiquette identifie toujours le même contenu',
    }),
  );
  await fireEvent.press(screen.getByRole('radio', { name: practiceMoved }));
  await press('Valider mes réponses');
  expect(screen.getAllByText('Bonne réponse', { exact: true })).toHaveLength(1);
  expect(
    screen.getAllByText('Réponse incorrecte', { exact: true }),
  ).toHaveLength(2);
  expect(
    screen.getByText(/La référence.*monregistre\.azurecr\.io\/api:v2/),
  ).toBeTruthy();
  expect(
    screen.getByText(/Une étiquette peut être (déplacée|réaffectée)/),
  ).toBeTruthy();
  await press('Recommencer l’exercice');
  expect(screen.getByLabelText('Référence de l’image').props.value).toBe('');
  expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0);
  expect(
    screen.queryByText(/La référence.*monregistre\.azurecr\.io\/api:v2/),
  ).toBeNull();
  expect(
    screen.queryByText(/Une étiquette peut être (déplacée|réaffectée)/),
  ).toBeNull();
  await press('Retour à la leçon');
  expect(screen.queryByRole('button', { name: complete })).toBeNull();
  await openQuiz();
});

test('ancienne version sans exercice reste lisible après mise à jour échouée puis obtient simulation hors ligne', async () => {
  seedRemainingDownloads();
  const legacy = {
    ...require('../public/courses/ai-200.fr.json').lessons[0],
    version: '3',
  };
  delete legacy.practice;
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(legacy),
  );
  await openRoute();
  await press(saved);
  await screen.findByText('Version 3 · Vérifié le 2026-11-28');
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  expect(
    screen.getByText(
      'Mettez à jour le cours dans Leçons pour télécharger l’exercice.',
    ),
  ).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'S’entraîner' })).toBeNull();
  await press('Fermer la leçon');
  mockOnline = true;
  mockContentDamage = 'exercice absent';
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await screen.findByText(
    'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
  );
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Version 3 · Vérifié le 2026-11-28');
  expect(
    screen.getByText(
      'Mettez à jour le cours dans Leçons pour télécharger l’exercice.',
    ),
  ).toBeTruthy();
  await cleanup();
  mockOnline = true;
  mockContentDamage = '';
  await openRoute();
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  mockOnline = false;
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await openPractice();
});

test('parcours garde les leçons accessibles quand la progression échoue puis réessaie sans faux compte', async () => {
  mockProgressReadFails = true;
  await openRoute();
  await press('Voir les leçons du cours AI-200');
  expect(
    await screen.findByText('Impossible de lire la progression. Réessayez.'),
  ).toBeTruthy();
  expect(screen.getByRole('button', { name: unsaved })).toBeTruthy();
  expect(screen.queryByText('Progression : 0/28 leçons terminées')).toBeNull();
  expect(
    screen.queryByRole('progressbar', { name: 'Progression : Conteneurs' }),
  ).toBeNull();
  mockProgressReadFails = false;
  await press('Réessayer la lecture de la progression');
  expect(
    await screen.findByText('Progression : 0/28 leçons terminées'),
  ).toBeTruthy();
});

test('parcours signale la leçon terminée avec bordure verte coche et statut accessible', async () => {
  mockRecords.set(
    '@beCertified/lesson-progress/v1/acr-images-tags',
    'completed',
  );
  await openRoute();
  await press('Voir les leçons du cours AI-200');
  expect(
    await screen.findByText('Progression : 1/28 leçons terminées'),
  ).toBeTruthy();
  const row = screen.getByRole('button', { name: `${unsaved}, terminée` });
  expect(StyleSheet.flatten(row.props.style)).toMatchObject({
    borderColor: '#087A61',
    borderWidth: 2,
  });
  expect(screen.getByText('✓  Terminée')).toBeTruthy();
});

test('seuil inclus valide exactement une réponse correcte sur deux sans changer la publication', async () => {
  const published = require('../public/courses/ai-200.fr.json').lessons[0];
  const lesson = {
    ...published,
    quiz: {
      ...published.quiz,
      questions: published.quiz.questions.slice(0, 2),
    },
  };
  await renderRouter({
    index: () => (
      <LessonReaderModal
        result={{ status: 'opened', lesson }}
        closeReader={() => {}}
        openSource={async () => {}}
        sourceError={null}
        progressStore={lessonProgressStore}
      />
    ),
  });
  await openQuiz();
  await finishQuiz([true, false]);
  await screen.findByText('Score : 1/2');
  await act(async () => {
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  });
});

test.each([false, true])(
  'résultat en attente protège sa sauvegarde avec échec %s puis permet retour et reprise sûre',
  async (fails) => {
    await downloadAndOpen();
    await openQuiz();
    let releaseWrite = () => {};
    mockProgressWritePending = new Promise<void>((resolve) => {
      releaseWrite = resolve;
    });
    mockProgressWriteFails = fails;
    await finishQuiz([true, true, false]);
    await screen.findByText('Enregistrement de la progression…');
    expect(
      screen.getByRole('button', { name: 'Fermer la leçon', disabled: true }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Retour à la leçon', disabled: true }),
    ).toBeTruthy();
    await press('Fermer la leçon');
    expect(screen.getByText('Enregistrement de la progression…')).toBeTruthy();
    releaseWrite();
    if (fails) {
      await screen.findByText(
        'Impossible d’enregistrer la progression. Réessayez.',
      );
      expect(mockRecords.has(progressKey)).toBe(false);
      mockProgressWriteFails = false;
      await press('Réessayer l’enregistrement du résultat');
    }
    await act(async () => {
      expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
    });
    await screen.findByRole('button', {
      name: 'Fermer la leçon',
      disabled: false,
    });
    await press('Fermer la leçon');
    await cleanup();
    await openRoute('/explore');
    await press(saved);
    expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
    await press('Fermer la leçon');
    await cleanup();
    await openRoute();
    await press('Voir les leçons du cours AI-200');
    expect(
      await screen.findByText('Progression : 1/28 leçons terminées'),
    ).toBeTruthy();
  },
);

test.each(['réseau', 'stockage'])(
  'mise à jour empreinte v7 après échec %s conserve v6 et validation puis ouvre exemple hors ligne',
  async (failure) => {
    seedRemainingDownloads();
    const previous = {
      ...require('./fixtures/ai-200.fr.v6.json').lessons[0],
      screenshot: require('../public/courses/ai-200.fr.json').lessons[0]
        .screenshot,
    };
    const key = '@beCertified/course-download/v1/acr-images-tags/fr';
    mockRecords.set(key, JSON.stringify(previous));
    mockRecords.set(progressKey, 'completed');
    mockOnline = failure !== 'réseau';
    mockWriteFails = failure === 'stockage';
    await openRoute();
    await press(
      'Cours disponible hors ligne. Mettre à jour le cours en français',
    );
    await screen.findByText(
      'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
    );
    await cleanup();
    mockOnline = false;
    await openRoute('/explore');
    await press(saved);
    expect(
      await screen.findByText(`Version 6 · Vérifié le ${previous.verifiedOn}`),
    ).toBeTruthy();
    expect(screen.getByLabelText('Commandes bash').props.children).toContain(
      'docker push',
    );
    expect(JSON.parse(mockRecords.get(key)!)).toEqual(previous);
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
    await cleanup();
    mockOnline = true;
    mockWriteFails = false;
    await openRoute();
    await press(
      'Cours disponible hors ligne. Mettre à jour le cours en français',
    );
    await waitFor(() =>
      expect(JSON.parse(mockRecords.get(key)!).version).toBe('7'),
    );
    await cleanup();
    mockOnline = false;
    await openRoute('/explore');
    await press(saved);
    expect(
      await screen.findByText(`Version 7 · Vérifié le ${previous.verifiedOn}`),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'monregistre.azurecr.io/api@sha256:ebe6fceae8fdef90a7b67baab5ae48a91de8f603bb43f8e27de5ad8cee2c3bac',
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        /api est le dépôt et @ sépare le dépôt de son empreinte.*sha256 indique l’algorithme.*64 caractères hexadécimaux.*étiquette v1 peut être réaffectée/,
      ),
    ).toBeTruthy();
    expect(JSON.parse(mockRecords.get(key)!).quiz).toEqual(previous.quiz);
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  },
);

test('mise à jour de même identité préserve validation existante et autre leçon', async () => {
  seedRemainingDownloads();
  const previous = {
    ...require('../public/courses/ai-200.fr.json').lessons[0],
    content: 'Ancienne leçon en texte brut.',
    version: '1',
  };
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(previous),
  );
  mockRecords.set(progressKey, 'completed');
  mockRecords.set('@beCertified/lesson-progress/v1/autre-lecon', 'completed');
  await openRoute();
  mockOnline = true;
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await waitFor(() =>
    expect(
      JSON.parse(
        mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!,
      ).version,
    ).toBe('7'),
  );
  await cleanup();
  mockOnline = false;
  await openRoute();
  await press('Voir les leçons du cours AI-200');
  expect(
    await screen.findByText('Progression : 1/28 leçons terminées'),
  ).toBeTruthy();
  await press(`${saved}, terminée`);
  expect(screen.getByText('Version 7 · Vérifié le 2026-11-28')).toBeTruthy();
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  expect(mockRecords.get('@beCertified/lesson-progress/v1/autre-lecon')).toBe(
    'completed',
  );
});

test('parcours complet publie 28 leçons françaises et 27 objectifs avec quiz expliqués', () => {
  const publication: {
    lessons: Lesson[];
  } = require('../public/courses/ai-200.fr.json');
  expect(publication.lessons).toHaveLength(28);
  expect(new Set(publication.lessons.map((lesson) => lesson.id)).size).toBe(28);
  expect(publication.lessons[0].id).toBe('acr-images-tags');
  expect(publication.lessons[1].id).toBe('acr-cycle-publication');
  expect(publication.lessons[27].id).toBe('kql-latence-erreurs');
  const catalog: {
    id: string;
    title: string;
    objective: string;
  }[] = require('../src/infrastructure/learning/ai-200-catalog.json');
  expect(publication.lessons.map((lesson) => lesson.id)).toEqual(
    catalog.map((lesson) => lesson.id),
  );
  expect(catalog.map((lesson) => lesson.objective)).toEqual([
    'C1',
    'C1',
    ...Array.from({ length: 6 }, (_, i) => `C${i + 2}`),
    ...Array.from({ length: 12 }, (_, i) => `D${i + 1}`),
    ...Array.from({ length: 4 }, (_, i) => `I${i + 1}`),
    ...Array.from({ length: 4 }, (_, i) => `S${i + 1}`),
  ]);
  for (const lesson of publication.lessons.slice(1)) {
    expect(lesson.locale).toBe('fr');
    expect(lesson.content.trim().length).toBeGreaterThan(100);
    expect(lesson.practice).toBeUndefined();
    expect(lesson.quiz!.questions).toHaveLength(3);
    expect(new Set(lesson.quiz!.questions.map((q) => q.id)).size).toBe(3);
    for (const question of lesson.quiz!.questions) {
      expect(question.prompt.trim()).not.toBe('');
      expect(question.explanation.trim()).not.toBe('');
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(
        question.options.filter(
          (option) => option.id === question.correctOptionId,
        ),
      ).toHaveLength(1);
    }
  }
});

test('28 publications téléchargées restent toutes lisibles avec provenance après redémarrage hors ligne sans fausse complétion', async () => {
  const publication: {
    lessons: Lesson[];
  } = require('../public/courses/ai-200.fr.json');
  expect(publication.lessons).toHaveLength(28);
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  for (const lesson of publication.lessons) {
    const catalog: {
      id: string;
      title: string;
    }[] = require('../src/infrastructure/learning/ai-200-catalog.json');
    await press(
      `${catalog.find((entry) => entry.id === lesson.id)!.title}, FR, disponible hors ligne`,
    );
    expect(await screen.findByText(`Identifiant : ${lesson.id}`)).toBeTruthy();
    expect(
      screen.getByText(
        `Version ${lesson.version} · Vérifié le ${lesson.verifiedOn}`,
      ),
    ).toBeTruthy();
    for (const block of lesson.content.matchAll(
      /```([^\n]+)\n([\s\S]*?)\n```/g,
    )) {
      expect(
        screen
          .getAllByLabelText(`Commandes ${block[1]}`)
          .some((node) => node.props.children === block[2]),
      ).toBe(true);
    }
    await press('Sources');
    expect(
      screen.getAllByRole('link').map((link) => link.props.accessibilityLabel),
    ).toEqual(
      lesson.sourceLinks.map((link: string) => `Source Microsoft : ${link}`),
    );
    await reachLessonEnd();
    await press('Quiz');
    expect(screen.getByText(lesson.quiz!.questions[0].prompt)).toBeTruthy();
    await press('Retour à la leçon');
    await press('Fermer la leçon');
    expect(
      JSON.parse(
        mockRecords.get(`@beCertified/course-download/v1/${lesson.id}/fr`)!,
      ),
    ).toEqual(lesson);
  }
  expect(
    [...mockRecords.keys()].filter((key) =>
      key.startsWith('@beCertified/lesson-progress/'),
    ),
  ).toHaveLength(0);
});

test('interruption après sauvegardes partielles préserve ancienne ACR et validation puis reprend les 28 leçons', async () => {
  const previous = require('./fixtures/ai-200.fr.v4.json').lessons[0];
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(previous),
  );
  await lessonProgressStore.complete('acr-images-tags');
  const progress = mockRecords.get(progressKey);
  mockOnline = true;
  mockWriteLimit = 3;
  await openRoute();
  await fireEvent.press(
    screen.getByRole('button', {
      name: /(?:Télécharger|Mettre à jour) le cours en français/,
    }),
  );
  expect(
    await screen.findByText(
      'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
    ),
  ).toBeTruthy();
  const preserved = [...mockRecords.entries()].filter(([key]) =>
    key.startsWith('@beCertified/course-download/v1/'),
  );
  expect(preserved).toHaveLength(3);
  expect(mockRecords.get(progressKey)).toBe(progress);
  expect(
    JSON.parse(
      mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!,
    ),
  ).toEqual(previous);
  await cleanup();
  mockOnline = false;
  await openRoute();
  await press(saved);
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(
    screen.getByText(`Version 4 · Vérifié le ${previous.verifiedOn}`),
  ).toBeTruthy();
  await press('Fermer la leçon');
  mockOnline = true;
  mockWriteLimit = Infinity;
  await press(save);
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  expect(
    [...mockRecords.keys()].filter((key) =>
      key.startsWith('@beCertified/course-download/v1/'),
    ),
  ).toHaveLength(28);
  expect(mockRecords.get(progressKey)).toBe(progress);
  expect(
    JSON.parse(
      mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!,
    ),
  ).toEqual(previous);
});

test.each(['source externe', 'identité dupliquée'])(
  'publication invalide %s conserve ancienne ACR et progression puis permet réessai',
  async (damage) => {
    expect(require('../public/courses/ai-200.fr.json').lessons).toHaveLength(
      28,
    );
    const previous = require('./fixtures/ai-200.fr.v4.json').lessons[0];
    const key = '@beCertified/course-download/v1/acr-images-tags/fr';
    mockRecords.set(key, JSON.stringify(previous));
    await lessonProgressStore.complete('acr-images-tags');
    mockOnline = true;
    mockContentDamage = damage;
    await openRoute();
    await fireEvent.press(
      screen.getByRole('button', {
        name: /(?:Télécharger|Mettre à jour) le cours en français/,
      }),
    );
    expect(
      await screen.findByText(
        'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
      ),
    ).toBeTruthy();
    expect(JSON.parse(mockRecords.get(key)!)).toEqual(previous);
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
    await press(saved);
    expect(
      await screen.findByText('Identifiant : acr-images-tags'),
    ).toBeTruthy();
    await press('Fermer la leçon');
    mockContentDamage = '';
    await press(save);
    await screen.findByRole('button', {
      name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
    });
    expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  },
);

const removeDownload =
  'Supprimer le téléchargement : Images et étiquettes dans Azure Container Registry';
const downloadKey = '@beCertified/course-download/v1/acr-images-tags/fr';

function seedDownloadsForRemoval() {
  seedRemainingDownloads();
  mockRecords.set(
    downloadKey,
    JSON.stringify(require('../public/courses/ai-200.fr.json').lessons[0]),
  );
  mockRecords.set(progressKey, 'completed');
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/en',
    'other-language',
  );
}

test('annuler la suppression conserve la copie téléchargée', async () => {
  seedDownloadsForRemoval();
  const before = new Map(mockRecords);
  await openRoute('/explore');
  await press(removeDownload);
  await press('Annuler la suppression');
  expect(mockRecords).toEqual(before);
  await press(saved);
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
});

test('supprimer hors ligne retire une seule copie après redémarrage et conserve la progression', async () => {
  seedDownloadsForRemoval();
  const remaining = new Map(mockRecords);
  remaining.delete(downloadKey);
  await openRoute('/explore');
  await press(removeDownload);
  await press('Confirmer la suppression');
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: saved })).toBeNull(),
  );
  expect(mockRecords).toEqual(remaining);
  await cleanup();
  await openRoute('/explore');
  expect(screen.queryByRole('button', { name: saved })).toBeNull();
  expect(
    screen.getAllByRole('button', { name: /disponible hors ligne/ }).length,
  ).toBeGreaterThan(0);
});

test('échec de suppression conserve la copie lisible et permet un nouvel essai', async () => {
  seedDownloadsForRemoval();
  const before = new Map(mockRecords);
  mockWriteFails = true;
  await openRoute('/explore');
  await press(removeDownload);
  await press('Confirmer la suppression');
  expect(
    await screen.findByText('Impossible de supprimer cette leçon. Réessayez.'),
  ).toBeTruthy();
  expect(mockRecords).toEqual(before);
  await press(saved);
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
  await press('Fermer la leçon');
  mockWriteFails = false;
  await press(removeDownload);
  await press('Confirmer la suppression');
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: saved })).toBeNull(),
  );
});

test('retélécharger explicitement restaure la copie supprimée sans changer la progression', async () => {
  seedDownloadsForRemoval();
  await openRoute('/explore');
  await press(removeDownload);
  await press('Confirmer la suppression');
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: saved })).toBeNull(),
  );
  await cleanup();
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  expect(await lessonProgressStore.read('acr-images-tags')).toBe(true);
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
});

test('supprimer pendant une actualisation différée termine le chargement sans restaurer la copie', async () => {
  seedDownloadsForRemoval();
  await renderRouter(
    { _layout: () => <Stack />, index: Lessons, explore: Downloads },
    { initialUrl: '/explore' },
  );
  await screen.findByRole('button', { name: removeDownload });
  await act(() => router.push('/'));
  let finishRead!: () => void;
  mockDownloadReadPending = new Promise<void>((resolve) => {
    finishRead = resolve;
  });
  await act(() => router.back());
  await screen.findByText('Chargement des leçons enregistrées…');
  await press(removeDownload);
  await press('Confirmer la suppression');
  await act(async () => {
    mockDownloadReadPending = undefined;
    finishRead();
  });
  await waitFor(() =>
    expect(
      screen.queryByText('Chargement des leçons enregistrées…'),
    ).toBeNull(),
  );
  expect(screen.queryByRole('button', { name: saved })).toBeNull();
});

test('supprimer pendant une actualisation conserve les autres copies nouvellement enregistrées', async () => {
  mockRecords.set(
    downloadKey,
    JSON.stringify(require('../public/courses/ai-200.fr.json').lessons[0]),
  );
  await renderRouter(
    { _layout: () => <Stack />, index: Lessons, explore: Downloads },
    { initialUrl: '/explore' },
  );
  await screen.findByRole('button', { name: removeDownload });
  await act(() => router.push('/'));
  seedRemainingDownloads();
  let finishRead!: () => void;
  mockDownloadReadPending = new Promise<void>((resolve) => {
    finishRead = resolve;
  });
  await act(() => router.back());
  await screen.findByText('Chargement des leçons enregistrées…');
  await press(removeDownload);
  await press('Confirmer la suppression');
  await act(async () => {
    mockDownloadReadPending = undefined;
    finishRead();
  });
  await waitFor(() =>
    expect(
      screen.queryByText('Chargement des leçons enregistrées…'),
    ).toBeNull(),
  );
  expect(screen.queryByRole('button', { name: saved })).toBeNull();
  expect(
    screen.getAllByRole('button', { name: /disponible hors ligne/ }),
  ).toHaveLength(27);
});

const appConfigurationSaved =
  'Centraliser les paramètres d’une application d’IA, FR, disponible hors ligne';
const appConfigurationKey =
  '@beCertified/course-download/v1/app-configuration-parametres/fr';
const appConfigurationProgress =
  '@beCertified/lesson-progress/v1/app-configuration-parametres';
const appConfigurationAnswer =
  'Le nombre de résultats dans App Configuration ; la clé API dans Key Vault';

async function openAppConfiguration() {
  await openRoute('/explore');
  await press(appConfigurationSaved);
  await screen.findByText('Identifiant : app-configuration-parametres');
}

async function expectAppConfigurationScenario() {
  expect(
    screen.getByRole('button', { name: 'Quiz', disabled: true }),
  ).toBeTruthy();
  await reachLessonEnd();
  await press('Quiz');
  expect(
    await screen.findByText(
      'Votre application d’IA utilise un nombre maximal de résultats de recherche non secret et une clé API. Où conserver ces deux valeurs ?',
    ),
  ).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('radio', { name: appConfigurationAnswer }),
  );
  expect(
    await screen.findByText('Bonne réponse', { exact: true }),
  ).toBeTruthy();
  expect(
    screen.getByText(
      'Le nombre de résultats est un paramètre de configuration non secret : App Configuration le centralise. La clé API est un identifiant confidentiel : elle reste dans Key Vault, pas dans les paramètres ordinaires.',
    ),
  ).toBeTruthy();
  await press('Suivant');
  expect(
    screen.getByText('Que faire de beaucoup comme nombre de résultats ?'),
  ).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('radio', { name: 'Rejeter la valeur par validation' }),
  );
  await press('Suivant');
  expect(
    screen.getByText(
      'Un changement du magasin met-il tous les processus à jour ensemble ?',
    ),
  ).toBeTruthy();
}

test('App Configuration téléchargé explicitement propose le scénario expliqué après réouverture hors ligne', async () => {
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', {
    name: 'Cours disponible hors ligne. Mettre à jour le cours en français',
  });
  await cleanup();
  mockOnline = false;
  await openAppConfiguration();
  expect(screen.getByText(/Une chaîne/)).toBeTruthy();
  await expectAppConfigurationScenario();
});

test('App Configuration conserve ancienne copie et validation après échec puis publie scénario sur mise à jour explicite', async () => {
  seedRemainingDownloads();
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(require('../public/courses/ai-200.fr.json').lessons[0]),
  );
  const legacy = {
    ...require('../public/courses/ai-200.fr.json').lessons.find(
      (lesson: Lesson) => lesson.id === 'app-configuration-parametres',
    ),
    version: '1',
  };
  legacy.quiz = {
    ...legacy.quiz,
    revision: '1',
    questions: [
      {
        id: 'question-1',
        prompt: 'Où conserver les secrets ?',
        options: [
          { id: 'option-1', label: 'Dans Key Vault' },
          { id: 'option-2', label: 'Dans des titres de clés publics' },
          { id: 'option-3', label: 'Dans un tag Docker' },
        ],
        correctOptionId: 'option-1',
        explanation:
          'Dans Key Vault. Ce choix correspond au fonctionnement décrit dans la leçon.',
      },
      ...legacy.quiz.questions.slice(1),
    ],
  };
  mockRecords.set(appConfigurationKey, JSON.stringify(legacy));
  mockRecords.set(appConfigurationProgress, 'completed');
  await openAppConfiguration();
  await reachLessonEnd();
  await press('Quiz');
  expect(await screen.findByText('Où conserver les secrets ?')).toBeTruthy();
  expect(
    screen.getByRole('radio', { name: 'Dans des titres de clés publics' }),
  ).toBeTruthy();
  expect(
    screen.getByRole('radio', { name: 'Dans un tag Docker' }),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: 'Dans Key Vault' }));
  expect(
    screen.getByText(
      'Dans Key Vault. Ce choix correspond au fonctionnement décrit dans la leçon.',
    ),
  ).toBeTruthy();
  await cleanup();
  await openRoute();
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await screen.findByText(
    'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
  );
  expect(JSON.parse(mockRecords.get(appConfigurationKey)!).version).toBe('1');
  expect(mockRecords.get(appConfigurationProgress)).toBe('completed');
  await cleanup();
  await openAppConfiguration();
  await reachLessonEnd();
  await press('Quiz');
  expect(await screen.findByText('Où conserver les secrets ?')).toBeTruthy();
  expect(
    screen.getByRole('radio', { name: 'Dans des titres de clés publics' }),
  ).toBeTruthy();
  expect(
    screen.getByRole('radio', { name: 'Dans un tag Docker' }),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: 'Dans Key Vault' }));
  expect(
    screen.getByText(
      'Dans Key Vault. Ce choix correspond au fonctionnement décrit dans la leçon.',
    ),
  ).toBeTruthy();
  await cleanup();
  mockOnline = true;
  await openRoute();
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await waitFor(() =>
    expect(JSON.parse(mockRecords.get(appConfigurationKey)!).version).toBe('3'),
  );
  expect(JSON.parse(mockRecords.get(appConfigurationKey)!).quiz.revision).toBe(
    '2',
  );
  expect(mockRecords.get(appConfigurationProgress)).toBe('completed');
  await cleanup();
  mockOnline = false;
  await openAppConfiguration();
  await expectAppConfigurationScenario();
  expect(mockRecords.get(appConfigurationProgress)).toBe('completed');
});

test('maîtrise et profil hors ligne affichent preuves et conservent couleur choisie après redémarrage', async () => {
  const publication = require('../public/courses/ai-200.fr.json');
  const total = publication.lessons.length;
  mockRecords.set(
    '@beCertified/lesson-progress/v1/xp-snapshot',
    JSON.stringify({
      completed: {},
      finalizedQuizzes: [],
      completedCourses: ['a', 'b', 'c', 'd'],
      validatedQuizzes: [publication.lessons[0].id],
    }),
  );
  await openRoute('/account');
  expect(
    await screen.findByText(
      `Maîtrise : 1/${total} quiz validés (${Math.round(100 / total)} %)`,
    ),
  ).toBeTruthy();
  expect(
    screen.getByText('Indication de maîtrise, sans valeur de certification.'),
  ).toBeTruthy();
  expect(screen.getByText('Couleur équipée : Neutre')).toBeTruthy();
  await press('Équiper Bleu');
  expect(await screen.findByText('Couleur équipée : Bleu')).toBeTruthy();
  await cleanup();
  await openRoute('/account');
  expect(await screen.findByText('Couleur équipée : Bleu')).toBeTruthy();
  expect(screen.getByLabelText('Total : 200 XP')).toBeTruthy();
});

test('échec équipement conserve couleur et permet réessai sans dépenser XP', async () => {
  mockRecords.set(
    '@beCertified/lesson-progress/v1/xp-snapshot',
    JSON.stringify({
      completed: {},
      finalizedQuizzes: [],
      completedCourses: ['a', 'b'],
    }),
  );
  await openRoute('/account');
  await screen.findByText('Couleur équipée : Neutre');
  expect(
    screen.getByRole('button', { name: 'Équiper Doré' }).props
      .accessibilityState.disabled,
  ).toBe(true);
  mockProgressWriteFails = true;
  await press('Équiper Bleu');
  expect(
    await screen.findByText('Impossible d’enregistrer la couleur. Réessayez.'),
  ).toBeTruthy();
  expect(screen.getByText('Couleur équipée : Neutre')).toBeTruthy();
  mockProgressWriteFails = false;
  await press('Équiper Bleu');
  expect(await screen.findByText('Couleur équipée : Bleu')).toBeTruthy();
  expect(screen.getByLabelText('Total : 100 XP')).toBeTruthy();
});

test('KQL téléchargé hors ligne calcule les comptes puis corrige le filtre sans toucher progression', async () => {
  const {
    createPreviewSource,
    previewDownloads,
  } = require('../src/components/learning/lesson-preview');
  mockOnline = true;
  const lesson = await createPreviewSource().fetch('kql-latence-erreurs', 'fr');
  expect(lesson).toBeDefined();
  expect(await previewDownloads.save(lesson!)).toBe(true);
  mockOnline = false;
  const saved = await previewDownloads.read('kql-latence-erreurs', 'fr');
  if (saved.status !== 'complete') throw new Error('Missing saved lesson');
  const before = [...mockRecords];
  await renderRouter({
    index: () => (
      <LessonReaderModal
        result={{ status: 'opened', lesson: saved.lesson }}
        closeReader={() => {}}
        openSource={async () => {}}
        sourceError={null}
        progressStore={lessonProgressStore}
      />
    ),
  });
  await press('S’entraîner');
  await fireEvent.press(
    screen.getByRole('radio', { name: 'StatusCode == 200' }),
  );
  await fireEvent.press(
    screen.getByRole('radio', {
      name: 'summarize count() by bin(TimeGenerated, 1h)',
    }),
  );
  await press('Valider mes réponses');
  expect(screen.getByText('2026-12-01T10:00:00Z : 1')).toBeTruthy();
  expect(screen.getByText('2026-12-01T11:00:00Z : 2')).toBeTruthy();
  expect(screen.getByText('Réponse incorrecte', { exact: true })).toBeTruthy();
  await press('Recommencer l’exercice');
  await fireEvent.press(
    screen.getByRole('radio', {
      name: 'StatusCode >= 500 and StatusCode < 600',
    }),
  );
  await fireEvent.press(
    screen.getByRole('radio', {
      name: 'summarize count() by bin(TimeGenerated, 1h)',
    }),
  );
  await press('Valider mes réponses');
  expect(screen.getByText('2026-12-01T10:00:00Z : 2')).toBeTruthy();
  expect(screen.getByText('2026-12-01T11:00:00Z : 1')).toBeTruthy();
  expect(screen.getByText('Bonne réponse', { exact: true })).toBeTruthy();
  expect([...mockRecords]).toEqual(before);
});

test('KQL ancien téléchargement reste lisible après mise à jour refusée puis reçoit exercice explicitement', async () => {
  const {
    createPreviewSource,
    previewDownloads,
  } = require('../src/components/learning/lesson-preview');
  const legacy = {
    ...require('../public/courses/ai-200.fr.json').lessons.find(
      (item: Lesson) => item.id === 'kql-latence-erreurs',
    ),
    version: '2',
  };
  delete legacy.kqlPractice;
  expect(await previewDownloads.save(legacy)).toBe(true);
  mockOnline = true;
  const updated = await createPreviewSource().fetch(legacy.id, 'fr');
  const invalid = { ...updated };
  delete invalid.kqlPractice;
  expect(await previewDownloads.save(invalid)).toBe(false);
  mockWriteFails = true;
  expect(await previewDownloads.save(updated)).toBe(false);
  expect(await previewDownloads.read(legacy.id, 'fr')).toMatchObject({
    status: 'complete',
    lesson: { version: '2' },
  });
  mockWriteFails = false;
  expect(await previewDownloads.save(updated)).toBe(true);
  mockOnline = false;
  expect(await previewDownloads.read(legacy.id, 'fr')).toMatchObject({
    status: 'complete',
    lesson: { version: '3', kqlPractice: { records: expect.any(Array) } },
  });
});

test.each(['fr', 'en'] as const)(
  'pgvector %s classe les vecteurs téléchargés hors ligne avec et sans catégorie sans progression',
  async (locale) => {
    const {
      previewDownloads,
    } = require('../src/components/learning/lesson-preview');
    const lesson = require(
      `../public/courses/ai-200.${locale}.json`,
    ).lessons.find(
      (item: Lesson) => item.id === 'postgresql-rag-recherche-filtree',
    );
    expect(await previewDownloads.save(lesson)).toBe(true);
    mockRecords.set('@beCertified/language/v1', locale);
    const saved = await previewDownloads.read(lesson.id, locale);
    if (saved.status !== 'complete') throw new Error('Missing saved lesson');
    mockOnline = false;
    const before = [...mockRecords];
    await renderRouter({
      index: () => (
        <LessonReaderModal
          result={{ status: 'opened', lesson: saved.lesson }}
          closeReader={() => {}}
          openSource={async () => {}}
          sourceError={null}
          progressStore={lessonProgressStore}
        />
      ),
    });
    await press(locale === 'fr' ? 'S’entraîner' : 'Practice');
    await fireEvent.press(
      screen.getByRole('radio', {
        name: locale === 'fr' ? 'Sans filtre' : 'Without filter',
      }),
    );
    expect(
      screen.getByText(
        `1. other — ${locale === 'fr' ? 'autre' : 'other'} — 0${locale === 'fr' ? ',' : '.'}000`,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        `2. eligible — support — 0${locale === 'fr' ? ',' : '.'}200`,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        `3. distant — support — 1${locale === 'fr' ? ',' : '.'}000`,
      ),
    ).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('radio', {
        name: locale === 'fr' ? 'Catégorie : support' : 'Category: support',
      }),
    );
    expect(
      screen.getByText(
        `1. eligible — support — 0${locale === 'fr' ? ',' : '.'}200`,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        `2. distant — support — 1${locale === 'fr' ? ',' : '.'}000`,
      ),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        `1. other — ${locale === 'fr' ? 'autre' : 'other'} — 0${locale === 'fr' ? ',' : '.'}000`,
      ),
    ).toBeNull();
    expect([...mockRecords]).toEqual(before);
  },
);

test.each([
  undefined,
  { query: [1e-200, 0] },
  { query: [1e200, 0] },
  { query: [0, 0] },
  {
    records: [
      { id: 'same', category: 'other', vector: [1, 0] },
      { id: 'same', category: 'support', vector: [0, 1] },
    ],
  },
  { records: [{ id: 'other', category: 'other', vector: [1, 0] }] },
])(
  'pgvector refuse exercice invalide sans remplacer copie sauvegardée %j',
  async (damage) => {
    const {
      previewDownloads,
    } = require('../src/components/learning/lesson-preview');
    const lesson = require('../public/courses/ai-200.fr.json').lessons.find(
      (item: Lesson) => item.id === 'postgresql-rag-recherche-filtree',
    );
    expect(await previewDownloads.save(lesson)).toBe(true);
    expect(
      await previewDownloads.save({
        ...lesson,
        pgvectorPractice:
          damage === undefined
            ? undefined
            : { ...lesson.pgvectorPractice, ...damage },
      }),
    ).toBe(false);
    expect(await previewDownloads.read(lesson.id, 'fr')).toMatchObject({
      status: 'complete',
      lesson,
    });
  },
);

test('pgvector mise à jour du cours refusée conserve ancienne copie puis réessai fournit exercice hors ligne', async () => {
  seedRemainingDownloads();
  const publication = require('../public/courses/ai-200.fr.json');
  const lesson = publication.lessons.find(
    (item: Lesson) => item.id === 'postgresql-rag-recherche-filtree',
  );
  const previous = { ...lesson, version: '2' };
  delete previous.pgvectorPractice;
  const key = `@beCertified/course-download/v1/${lesson.id}/fr`;
  mockRecords.set(key, JSON.stringify(previous));
  mockRecords.set(
    '@beCertified/course-download/v1/acr-images-tags/fr',
    JSON.stringify(publication.lessons[0]),
  );
  const label =
    'Construire une récupération RAG filtrée avec PostgreSQL, FR, disponible hors ligne';
  mockOnline = true;
  mockWriteFails = true;
  await openRoute();
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await screen.findByText(
    'Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.',
  );
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(label);
  expect(
    await screen.findByText(`Version 2 · Vérifié le ${previous.verifiedOn}`),
  ).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'S’entraîner' })).toBeNull();
  expect(JSON.parse(mockRecords.get(key)!)).toEqual(previous);
  await cleanup();
  mockOnline = true;
  mockWriteFails = false;
  await openRoute();
  await press(
    'Cours disponible hors ligne. Mettre à jour le cours en français',
  );
  await waitFor(() =>
    expect(JSON.parse(mockRecords.get(key)!).version).toBe('3'),
  );
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(label);
  expect(
    await screen.findByText(`Version 3 · Vérifié le ${lesson.verifiedOn}`),
  ).toBeTruthy();
  await press('S’entraîner');
  await fireEvent.press(
    screen.getByRole('radio', { name: 'Catégorie : support' }),
  );
  expect(screen.getByText('1. eligible — support — 0,200')).toBeTruthy();
});

test.each(['fr', 'en'] as const)(
  'pgvector %s ancienne application garde copie courante sans champ inconnu lisible hors ligne',
  async (locale) => {
    const {
      previewDownloads,
    } = require('../src/components/learning/lesson-preview');
    const legacy = {
      ...require(`../public/courses/ai-200.${locale}.json`).lessons.find(
        (item: Lesson) => item.id === 'postgresql-rag-recherche-filtree',
      ),
    };
    delete legacy.pgvectorPractice;
    mockRecords.set(
      `@beCertified/course-download/v1/${legacy.id}/${locale}`,
      JSON.stringify(legacy),
    );
    mockRecords.set('@beCertified/language/v1', locale);
    mockRecords.set(
      `@beCertified/lesson-progress/v1/${legacy.id}`,
      'completed',
    );
    mockOnline = false;
    const saved = await previewDownloads.read(legacy.id, locale);
    expect(saved).toMatchObject({
      status: 'complete',
      lesson: { version: locale === 'fr' ? '3' : '2' },
    });
    if (saved.status !== 'complete') throw new Error('Missing saved lesson');
    const before = [...mockRecords];
    await renderRouter({
      index: () => (
        <LessonReaderModal
          result={{ status: 'opened', lesson: saved.lesson }}
          closeReader={() => {}}
          openSource={async () => {}}
          sourceError={null}
          progressStore={lessonProgressStore}
        />
      ),
    });
    expect(
      screen.queryByRole('button', {
        name: locale === 'fr' ? 'S’entraîner' : 'Practice',
      }),
    ).toBeNull();
    expect(
      screen.getByText(
        locale === 'fr' ? 'Comprendre' : /An Azure assistant answers employees/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        locale === 'fr'
          ? 'Mettez à jour le cours dans Leçons pour télécharger l’exercice.'
          : 'Update the course in Lessons to download the practice exercise.',
      ),
    ).toBeTruthy();
    expect(await lessonProgressStore.read(legacy.id)).toBe(true);
    expect([...mockRecords]).toEqual(before);
  },
);
