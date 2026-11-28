import { StyleSheet } from 'react-native';
import { beforeEach, expect, jest, test } from '@jest/globals';
import { cleanup, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';

const mockRecords = new Map<string, string>();
let mockOnline = false;
let mockInvalidContent = false;
let mockWriteFails = false;
let mockContentDamage = '';
let mockVersionSix = false;
let mockProgressWriteFails = false;
let mockProgressReadFails = false;
let mockQuizWriteFails = false;
let mockProgressWritePending: Promise<void> | undefined;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => {
      if (mockProgressReadFails && key.startsWith('@beCertified/lesson-progress/v1/')) throw new Error('Progress unavailable');
      return mockRecords.get(key) ?? null;
    },
    setItem: async (key: string, value: string) => {
      if (mockQuizWriteFails && key.startsWith('@beCertified/lesson-quiz/v1/')) throw new Error('Quiz interrupted');
      if (mockProgressWriteFails && key.startsWith('@beCertified/lesson-progress/v1/')) throw new Error('Progress interrupted');
      if (mockWriteFails) throw new Error('Storage interrupted');
      if (key.startsWith('@beCertified/lesson-progress/v1/')) await mockProgressWritePending;
      mockRecords.set(key, value);
    },
  },
}));

beforeEach(() => {
  mockRecords.clear();
  mockOnline = false;
  mockInvalidContent = false;
  mockWriteFails = false;
  mockProgressWriteFails = false;
  mockProgressReadFails = false;
  mockQuizWriteFails = false;
  mockProgressWritePending = undefined;
  mockContentDamage = '';
  mockVersionSix = false;
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = "https://content.becertified.test";
  globalThis.fetch = async (url) => {
    if (url !== "https://content.becertified.test/courses/ai-200.fr.json") throw new Error("Unknown content URL");
    if (!mockOnline) throw new Error('Offline');
    const publication = JSON.parse(JSON.stringify(mockVersionSix ? require('./fixtures/ai-200.fr.v5.json') : require('../public/courses/ai-200.fr.json')));
    if (mockVersionSix) {
      publication.lessons[0].version = '6';
      publication.lessons[0].content = '## Repérer les étiquettes dans le portail Azure\n\n**Une étiquette peut être réaffectée.**\n\n[[screenshot]]\n\n' + publication.lessons[0].content;
      publication.lessons[0].screenshot = {
        alt: 'Liste des dépôts dans Azure Container Registry, avec le dépôt hello-world',
        caption: 'Dans Référentiels, ouvrez un dépôt pour afficher ses étiquettes. Capture : Microsoft Learn.',
        pngBase64: require('../public/courses/ai-200.fr.json').lessons[0].screenshot.pngBase64,
      };
      if (mockContentDamage === 'repère dans code') publication.lessons[0].content = publication.lessons[0].content.replace('[[screenshot]]', '') + '\n\n```bash\n\n[[screenshot]]\n\n```';
      if (mockContentDamage === 'repère absent') publication.lessons[0].content = publication.lessons[0].content.replace('[[screenshot]]', '');
      if (mockContentDamage === 'repère dupliqué') publication.lessons[0].content += '\n\n[[screenshot]]';
      if (mockContentDamage === 'capture absente') delete publication.lessons[0].screenshot;
      if (mockContentDamage === 'capture corrompue') publication.lessons[0].screenshot.pngBase64 = 'invalid-png';
      if (mockContentDamage === 'en-tête PNG invalide') publication.lessons[0].screenshot.pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAwQAAADCzD0TAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
      if (mockContentDamage === 'PNG modifié') publication.lessons[0].screenshot.pngBase64 = publication.lessons[0].screenshot.pngBase64.slice(0, -5) + 'AAAA=';
      if (mockContentDamage === 'PNG tronqué') publication.lessons[0].screenshot.pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8A';
      if (mockContentDamage === 'alternative absente') publication.lessons[0].screenshot.alt = '';
      if (mockContentDamage === 'légende absente') publication.lessons[0].screenshot.caption = '';
    }
    if (mockContentDamage === 'exercice absent') delete publication.lessons[0].practice;
    if (mockContentDamage === 'quiz absent') delete publication.lessons[0].quiz;
    if (mockContentDamage === 'réponse correcte inconnue') {
      publication.lessons[0].quiz.questions[0].correctOptionId = 'absent';
    }
    if (mockContentDamage === 'code absent') publication.lessons[0].content = 'Une publication incomplète.';
    if (mockContentDamage === 'fermeture bash absente') publication.lessons[0].content = publication.lessons[0].content.replace('\n```\n\n```powershell', '\n\n```powershell');
    if (mockContentDamage === 'code coupé') publication.lessons[0].content = publication.lessons[0].content.split('```powershell')[0] + '```powershell\n$registre =';
    return new Response(JSON.stringify(mockInvalidContent ? { lessons: [] } : publication));
  };
});

async function openRoute(path = '/') {
  await renderRouter({ index: Lessons, explore: Downloads }, { initialUrl: path });
  await waitFor(() => expect(screen.queryByText('Chargement des leçons enregistrées…')).toBeNull());
}

async function press(name: string) {
  await fireEvent.press(screen.getByRole('button', { name }));
}

const unsaved = 'Images et étiquettes dans Azure Container Registry, FR, non téléchargée';
const saved = 'Images et étiquettes dans Azure Container Registry, FR, disponible hors ligne';
const save = 'Télécharger le cours en français';

test('première ouverture hors ligne demande une connexion en français sans verrou ni connexion au compte', async () => {
  await openRoute();
  expect(screen.queryAllByRole('button', { disabled: true })).toHaveLength(0);
  await press(unsaved);
  expect(await screen.findByText('CONNEXION NÉCESSAIRE')).toBeTruthy();
  expect(screen.getByText('Connectez-vous à Internet puis téléchargez le cours depuis Leçons pour lire cette leçon hors ligne.')).toBeTruthy();
});

test('téléchargement explicite puis redémarrage hors ligne conserve contenu français et sources accessibles', async () => {
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', { name: 'Cours disponible hors ligne. Mettre à jour le cours en français' });
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect((await screen.findAllByText(/monregistre.azurecr.io/)).length).toBeGreaterThan(0);
  expect(screen.getByText(/Services → Référentiels → api → Balises → v1/)).toBeTruthy();
  const term = screen.getByText('container image');
  expect(StyleSheet.flatten(term.props.style)).toMatchObject({ fontStyle: 'italic' });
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
    expect(block.props.children).toContain('az acr repository show-tags --name "$registre" --repository "$image" --output table');
    expect(block.props.children.startsWith(language === 'bash' ? 'registre=' : '$registre =')).toBe(true);
  }
  expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.getByText('Version 6 · Vérifié le 2026-11-28')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: /Source Microsoft/ })).toHaveLength(5);
});

test.each(['réseau', 'contenu', 'stockage'])('échec %s permet de réessayer sans faux succès', async (failure) => {
  mockOnline = failure !== 'réseau';
  mockInvalidContent = failure === 'contenu';
  mockWriteFails = failure === 'stockage';
  await openRoute();
  await press(save);
  expect(await screen.findByText('Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Cours disponible/ })).toBeNull();
  await press(unsaved);
  expect(await screen.findByText('CONNEXION NÉCESSAIRE')).toBeTruthy();
  await press('Fermer la leçon');
  mockOnline = true;
  mockInvalidContent = false;
  mockWriteFails = false;
  await press(save);
  await screen.findByRole('button', { name: 'Cours disponible hors ligne. Mettre à jour le cours en français' });
});


test.each([
  ...['réseau', 'contenu', 'stockage', 'code absent', 'code coupé', 'fermeture bash absente', 'quiz absent', 'réponse correcte inconnue', 'exercice absent'].map(failure => [failure, '1']),
  ['réseau', '4'],
])('mise à jour après échec %s conserve version %s puis remplace au nouvel essai', async (failure, version) => {
  const previous = version === '4' ? require('./fixtures/ai-200.fr.v4.json').lessons[0] : { ...require('./fixtures/ai-200.fr.v4.json').lessons[0], content: 'Ancienne leçon en texte brut.', version: '1', verifiedOn: '2026-11-22', sourceLinks: ['https://learn.microsoft.com/en-us/azure/container-registry/container-registry-concepts'] };
  mockRecords.set('@beCertified/course-download/v1/acr-images-tags/fr', JSON.stringify(previous));
  await openRoute();
  mockOnline = failure !== 'réseau';
  mockInvalidContent = failure === 'contenu';
  mockWriteFails = failure === 'stockage';
  mockContentDamage = failure;
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await screen.findByText('Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.');
  expect(screen.getByRole('button', { name: 'Cours disponible hors ligne. Mettre à jour le cours en français' })).toBeTruthy();
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(await screen.findByText(`Version ${previous.version} · Vérifié le ${previous.verifiedOn}`)).toBeTruthy();
  if (version === '4') expect(screen.getByLabelText('Commandes bash').props.children).toContain('az acr repository show-tags');
  else expect(screen.getByText(previous.content)).toBeTruthy();
  expect(JSON.parse(mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!)).toEqual(previous);
  await cleanup();
  mockOnline = true;
  mockInvalidContent = false;
  mockWriteFails = false;
  mockContentDamage = '';
  await openRoute();
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await waitFor(() => expect(JSON.parse([...mockRecords.values()][0]).version).toBe('6'));
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(await screen.findByText('Version 6 · Vérifié le 2026-11-28')).toBeTruthy();
  expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: /Source Microsoft/ })).toHaveLength(5);
  expect(screen.getByLabelText('Commandes bash').props.children).toContain('registre=');
  expect(screen.getByLabelText('Commandes powershell').props.children).toContain('$registre =');
  if (version === '4') {
    expect(screen.getByText(/Services → Référentiels → api → Balises → v1/)).toBeTruthy();
    for (const language of ['bash', 'powershell']) {
      const block = screen.getByLabelText(`Commandes ${language}`);
      expect(block.props.selectable).toBe(true);
      expect(block.props.children).toContain('docker build');
      expect(block.props.children).toContain('docker tag');
      expect(block.props.children).toContain('docker push');
    }
  }
});

test.each(['réseau', 'stockage', 'capture absente', 'capture corrompue', 'PNG tronqué', 'PNG modifié', 'en-tête PNG invalide', 'repère absent', 'repère dupliqué', 'repère dans code', 'alternative absente', 'légende absente'])('mise à jour v6 après échec %s conserve v5 lisible hors ligne puis accepte nouvel essai', async (failure) => {
  const previous = require('./fixtures/ai-200.fr.v5.json').lessons[0];
  const key = '@beCertified/course-download/v1/acr-images-tags/fr';
  mockRecords.set(key, JSON.stringify(previous));
  mockVersionSix = true;
  mockOnline = failure !== 'réseau';
  mockWriteFails = failure === 'stockage';
  mockContentDamage = failure;
  await openRoute();
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await screen.findByText('Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.');
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(await screen.findByText(`Version 5 · Vérifié le ${previous.verifiedOn}`)).toBeTruthy();
  expect(screen.getByLabelText('Commandes bash').props.children).toContain('docker push');
  expect(JSON.parse(mockRecords.get(key)!)).toEqual(previous);
  await cleanup();
  mockOnline = true;
  mockWriteFails = false;
  mockContentDamage = '';
  await openRoute();
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await waitFor(() => expect(JSON.parse(mockRecords.get(key)!).version).toBe('6'));
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(await screen.findByText(`Version 6 · Vérifié le ${previous.verifiedOn}`)).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Repérer les étiquettes dans le portail Azure' })).toBeTruthy();
  expect(StyleSheet.flatten(screen.getByText('Une étiquette peut être réaffectée.').props.style).fontWeight).toMatch(/bold|[6-9]00/);
  expect(screen.getByRole('image', { name: 'Liste des dépôts dans Azure Container Registry, avec le dépôt hello-world' })).toBeTruthy();
  expect(screen.getByText('Dans Référentiels, ouvrez un dépôt pour afficher ses étiquettes. Capture : Microsoft Learn.')).toBeTruthy();
  for (const language of ['bash', 'powershell']) expect(screen.getByLabelText(`Commandes ${language}`).props.selectable).toBe(true);
});

const progressKey = '@beCertified/lesson-progress/v1/acr-images-tags';
const complete = 'Marquer comme terminée';
const completed = 'Leçon terminée';

async function downloadAndOpen() {
  mockOnline = true;
  await openRoute();
  await press(save);
  await screen.findByRole('button', { name: 'Cours disponible hors ligne. Mettre à jour le cours en français' });
  mockOnline = false;
  await press(saved);
  await screen.findByText('Identifiant : acr-images-tags');
}

test('ouvrir une leçon téléchargée ne la termine pas et seule une action explicite conserve une progression unique', async () => {
  await downloadAndOpen();
  expect(screen.queryByText(completed)).toBeNull();
  expect(mockRecords.has(progressKey)).toBe(false);
  expect(await screen.findByRole('button', { name: complete })).toBeTruthy();
  await press('Fermer la leçon');
  await press(saved);
  expect(screen.queryByText(completed)).toBeNull();
  await screen.findByRole('button', { name: complete });
  await press(complete);
  await screen.findByText(completed);
  expect(mockRecords.get(progressKey)).toBe('completed');
  await press('Fermer la leçon');
  expect(screen.getByRole('button', { name: saved })).toBeTruthy();
  await press(saved);
  await screen.findByText(completed);
  expect(screen.queryByRole('button', { name: complete })).toBeNull();
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText(completed);
  expect([...mockRecords.entries()].filter(([key]) => key.startsWith('@beCertified/lesson-progress/v1/'))).toEqual([[progressKey, 'completed']]);
});

test('échec de progression préserve la lecture puis la même action réessaie et persiste sans doublon', async () => {
  await downloadAndOpen();
  mockProgressWriteFails = true;
  await screen.findByRole('button', { name: complete });
  await press(complete);
  await screen.findByText('Impossible d’enregistrer la progression. Réessayez.');
  expect(screen.queryByText(completed)).toBeNull();
  expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  expect(mockRecords.has(progressKey)).toBe(false);
  mockProgressWriteFails = false;
  await screen.findByRole('button', { name: complete });
  await press(complete);
  await screen.findByText(completed);
  expect(screen.queryByText('Impossible d’enregistrer la progression. Réessayez.')).toBeNull();
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText(completed);
  expect(mockRecords.get(progressKey)).toBe('completed');
});

test('mise à jour de même identité conserve la progression sans terminer une autre identité', async () => {
  const previous = { ...mockVersionSix ? require('./fixtures/ai-200.fr.v5.json') : require('../public/courses/ai-200.fr.json').lessons[0], content: 'Ancienne leçon en texte brut.', version: '1' };
  delete previous.practice;
  mockRecords.set('@beCertified/course-download/v1/acr-images-tags/fr', JSON.stringify(previous));
  mockRecords.set('@beCertified/lesson-progress/v1/autre-lecon', 'completed');
  await openRoute();
  await press(saved);
  expect(screen.queryByText(completed)).toBeNull();
  await screen.findByRole('button', { name: complete });
  await press(complete);
  await screen.findByText(completed);
  await press('Fermer la leçon');
  mockOnline = true;
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await waitFor(() => expect(JSON.parse(mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!).version).toBe('6'));
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Version 6 · Vérifié le 2026-11-28');
  expect(await screen.findByText(completed)).toBeTruthy();
  expect(mockRecords.get(progressKey)).toBe('completed');
  expect(mockRecords.get('@beCertified/lesson-progress/v1/autre-lecon')).toBe('completed');
});

test('progression en attente dans Leçons termine la leçon déjà ouverte dans Téléchargements après son enregistrement', async () => {
  await downloadAndOpen();
  let releaseWrite = () => {};
  mockProgressWritePending = new Promise<void>(resolve => { releaseWrite = resolve; });
  await screen.findByRole('button', { name: complete });
  await press(complete);
  await screen.findByText('Enregistrement de la progression…');
  await press('Fermer la leçon');
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Identifiant : acr-images-tags');
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  expect(screen.queryByText(completed)).toBeNull();
  releaseWrite();
  await waitFor(() => expect(mockRecords.get(progressKey)).toBe('completed'));
  expect(await screen.findByText(completed)).toBeTruthy();
  expect(screen.queryByRole('button', { name: complete })).toBeNull();
  expect([...mockRecords.entries()].filter(([key]) => key.startsWith('@beCertified/lesson-progress/v1/'))).toEqual([[progressKey, 'completed']]);
});

const quizError = 'Impossible d’enregistrer le quiz. Réessayez.';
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

async function openQuiz() {
  await press('Quiz de la leçon');
  await screen.findByText('Score : 0/3');
}

async function answer(question: number, correct = true) {
  await fireEvent.press(screen.getByRole('radio', { name: (correct ? correctOptions : incorrectOptions)[question - 1] }));
  await press(`Valider la réponse ${question}`);
}

async function restartQuiz() {
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Identifiant : acr-images-tags');
  await press('Quiz de la leçon');
}

test('quiz hors ligne ouvre trois questions sans terminer la leçon et conserve une seule réponse avec explication', async () => {
  await downloadAndOpen();
  await openQuiz();
  for (const name of correctOptions) expect(screen.getByRole('radio', { name })).toBeTruthy();
  for (const question of [1, 2, 3]) expect(screen.getByRole('button', { name: `Valider la réponse ${question}` })).toBeTruthy();
  await answer(1);
  await screen.findByText('Score : 1/3');
  expect(screen.getByText(/Le registre est monregistre\.azurecr\.io/)).toBeTruthy();
  const submit = screen.queryByRole('button', { name: 'Valider la réponse 1' });
  expect(submit === null || submit.props.accessibilityState?.disabled === true).toBe(true);
  expect(screen.getByText('Score : 1/3')).toBeTruthy();
  expect(mockRecords.has(progressKey)).toBe(false);
  await restartQuiz();
  await screen.findByText('Score : 1/3');
  expect(screen.getByText(/Le registre est monregistre\.azurecr\.io/)).toBeTruthy();
  expect(mockRecords.has(progressKey)).toBe(false);
});

test.each([
  [true, true, false, 2],
  [false, false, true, 1],
  [true, true, true, 3],
])('réponses %s %s %s donnent %s sur trois puis nouvel essai gratuit et indépendant', async (first, second, third, score) => {
  await downloadAndOpen();
  await openQuiz();
  for (const [index, correct] of [first, second, third].entries()) await answer(index + 1, Boolean(correct));
  await screen.findByText(`Score : ${score}/3`);
  expect(screen.getByText(/Une étiquette peut être réaffectée/)).toBeTruthy();
  expect(screen.getByText(/La commande affiche les étiquettes/)).toBeTruthy();
  await press('Recommencer le quiz');
  await screen.findByText('Score : 0/3');
  expect(screen.queryByText(/Le registre est monregistre\.azurecr\.io/)).toBeNull();
  for (const question of [1, 2, 3]) expect(screen.getByRole('button', { name: `Valider la réponse ${question}`, disabled: true })).toBeTruthy();
  expect(mockRecords.has(progressKey)).toBe(false);
});

test('deux réponses dont une correcte reprennent hors ligne avec une question encore disponible', async () => {
  await downloadAndOpen();
  await openQuiz();
  await answer(1);
  await answer(2, false);
  await restartQuiz();
  await screen.findByText('Score : 1/3');
  expect(screen.getByText(/Le registre est monregistre\.azurecr\.io/)).toBeTruthy();
  expect(screen.getByText(/Une étiquette peut être réaffectée/)).toBeTruthy();
  await answer(3);
  await screen.findByText('Score : 2/3');
});

test('trois erreurs imposent même leçon et confirmation persistante avant nouvel essai', async () => {
  await downloadAndOpen();
  await openQuiz();
  for (const question of [1, 2, 3]) await answer(question, false);
  expect(screen.queryByRole('button', { name: 'Recommencer le quiz', disabled: false })).toBeNull();
  await restartQuiz();
  await screen.findByText('Score : 0/3');
  expect(screen.queryByRole('button', { name: 'Recommencer le quiz', disabled: false })).toBeNull();
  await press('Relire la leçon');
  expect(await screen.findByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  await press('Quiz de la leçon');
  expect(screen.queryByRole('button', { name: 'Recommencer le quiz', disabled: false })).toBeNull();
  await press('Relire la leçon');
  await press('J’ai relu la leçon');
  await restartQuiz();
  await press('Recommencer le quiz');
  await screen.findByText('Score : 0/3');
  await answer(1);
  await screen.findByText('Score : 1/3');
});

test('échec de réponse conserve question et score puis réessai persiste une seule réponse', async () => {
  await downloadAndOpen();
  await openQuiz();
  mockQuizWriteFails = true;
  await answer(1);
  await screen.findByText(quizError);
  expect(screen.getByText('Score : 0/3')).toBeTruthy();
  expect(screen.queryByText(/Le registre est monregistre\.azurecr\.io/)).toBeNull();
  mockQuizWriteFails = false;
  await press('Valider la réponse 1');
  await screen.findByText('Score : 1/3');
  expect(screen.queryByText(quizError)).toBeNull();
  await restartQuiz();
  await screen.findByText('Score : 1/3');
  await answer(2);
  await screen.findByText('Score : 2/3');
});

test('échecs de confirmation puis nouvel essai conservent verrou et tentative après redémarrage', async () => {
  await downloadAndOpen();
  await openQuiz();
  for (const question of [1, 2, 3]) await answer(question, false);
  await press('Relire la leçon');
  mockQuizWriteFails = true;
  await press('J’ai relu la leçon');
  await screen.findByText(quizError);
  await restartQuiz();
  expect(screen.queryByRole('button', { name: 'Recommencer le quiz', disabled: false })).toBeNull();
  mockQuizWriteFails = false;
  await press('Relire la leçon');
  await press('J’ai relu la leçon');
  await restartQuiz();
  mockQuizWriteFails = true;
  await press('Recommencer le quiz');
  await screen.findByText(quizError);
  await restartQuiz();
  expect(screen.getByText(/La commande affiche les étiquettes/)).toBeTruthy();
  mockQuizWriteFails = false;
  await press('Recommencer le quiz');
  await screen.findByText('Score : 0/3');
  expect(screen.queryByText(/La commande affiche les étiquettes/)).toBeNull();
});

test('ancienne version sans quiz reste lisible après mise à jour échouée puis obtient quiz par action explicite réussie', async () => {
  const legacy = { ...mockVersionSix ? require('./fixtures/ai-200.fr.v5.json') : require('../public/courses/ai-200.fr.json').lessons[0], version: '2' };
  delete legacy.quiz;
  delete legacy.practice;
  mockRecords.set('@beCertified/course-download/v1/acr-images-tags/fr', JSON.stringify(legacy));
  await openRoute();
  await press(saved);
  await screen.findByText('Version 2 · Vérifié le 2026-11-28');
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  expect(screen.getByText('Mettez à jour le cours dans Leçons pour télécharger le quiz.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Quiz de la leçon' })).toBeNull();
  await press('Fermer la leçon');
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await screen.findByText('Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.');
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Version 2 · Vérifié le 2026-11-28');
  expect(screen.getByText('Mettez à jour le cours dans Leçons pour télécharger le quiz.')).toBeTruthy();
  await cleanup();
  mockOnline = true;
  await openRoute();
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await waitFor(() => expect(JSON.parse(mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!).version).toBe('6'));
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
  await fireEvent.changeText(screen.getByLabelText('Référence de l’image'), 'monregistre.azurecr.io/api:v2');
  await fireEvent.press(screen.getByRole('radio', { name: practiceTag }));
  await fireEvent.press(screen.getByRole('radio', { name: practiceMoved }));
  await press('Valider mes réponses');
  expect(screen.getAllByText('Bonne réponse', { exact: true })).toHaveLength(3);
  expect(screen.queryAllByText('Réponse incorrecte', { exact: true })).toHaveLength(0);
  expect(screen.getByText(/La référence.*monregistre\.azurecr\.io\/api:v2/)).toBeTruthy();
  expect(screen.getByText(/Une étiquette peut être (déplacée|réaffectée)/)).toBeTruthy();
  expect(screen.getByText(/^Si v1.*(autre|différent).*contenu/)).toBeTruthy();
  await press('Retour à la leçon');
  expect(screen.getByRole('button', { name: complete })).toBeTruthy();
  await press('Quiz de la leçon');
  expect(screen.getByText('Score : 1/3')).toBeTruthy();
});

test('simulation ACR corrige référence et choix erronés puis réessai gratuit efface réponses et explications', async () => {
  await downloadAndOpen();
  await openPractice();
  await fireEvent.changeText(screen.getByLabelText('Référence de l’image'), 'monregistre.azurecr.io/v2:api');
  await fireEvent.press(screen.getByRole('radio', { name: 'Une étiquette identifie toujours le même contenu' }));
  await fireEvent.press(screen.getByRole('radio', { name: practiceMoved }));
  await press('Valider mes réponses');
  expect(screen.getAllByText('Bonne réponse', { exact: true })).toHaveLength(1);
  expect(screen.getAllByText('Réponse incorrecte', { exact: true })).toHaveLength(2);
  expect(screen.getByText(/La référence.*monregistre\.azurecr\.io\/api:v2/)).toBeTruthy();
  expect(screen.getByText(/Une étiquette peut être (déplacée|réaffectée)/)).toBeTruthy();
  await press('Recommencer l’exercice');
  expect(screen.getByLabelText('Référence de l’image').props.value).toBe('');
  expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0);
  expect(screen.queryByText(/La référence.*monregistre\.azurecr\.io\/api:v2/)).toBeNull();
  expect(screen.queryByText(/Une étiquette peut être (déplacée|réaffectée)/)).toBeNull();
  await press('Retour à la leçon');
  expect(screen.getByRole('button', { name: complete })).toBeTruthy();
  await openQuiz();
});

test('ancienne version sans exercice reste lisible après mise à jour échouée puis obtient simulation hors ligne', async () => {
  const legacy = { ...mockVersionSix ? require('./fixtures/ai-200.fr.v5.json') : require('../public/courses/ai-200.fr.json').lessons[0], version: '3' };
  delete legacy.practice;
  mockRecords.set('@beCertified/course-download/v1/acr-images-tags/fr', JSON.stringify(legacy));
  await openRoute();
  await press(saved);
  await screen.findByText('Version 3 · Vérifié le 2026-11-28');
  expect(screen.getByLabelText('Commandes bash')).toBeTruthy();
  expect(screen.getByText('Mettez à jour le cours dans Leçons pour télécharger l’exercice.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'S’entraîner' })).toBeNull();
  await press('Fermer la leçon');
  mockOnline = true;
  mockContentDamage = 'exercice absent';
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await screen.findByText('Téléchargement interrompu. Les leçons enregistrées sont conservées. Réessayez pour terminer.');
  await cleanup();
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Version 3 · Vérifié le 2026-11-28');
  expect(screen.getByText('Mettez à jour le cours dans Leçons pour télécharger l’exercice.')).toBeTruthy();
  await cleanup();
  mockOnline = true;
  mockContentDamage = '';
  await openRoute();
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await screen.findByRole('button', { name: 'Cours disponible hors ligne. Mettre à jour le cours en français' });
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
  expect(await screen.findByText('Impossible de lire la progression. Réessayez.')).toBeTruthy();
  expect(screen.getByRole('button', { name: unsaved })).toBeTruthy();
  expect(screen.queryByText('Progression : 0/1 leçon terminée')).toBeNull();
  mockProgressReadFails = false;
  await press('Réessayer la lecture de la progression');
  expect(await screen.findByText('Progression : 0/1 leçon terminée')).toBeTruthy();
});

test('parcours signale la leçon terminée avec bordure verte coche et statut accessible', async () => {
  mockRecords.set('@beCertified/lesson-progress/v1/acr-images-tags', 'completed');
  await openRoute();
  await press('Voir les leçons du cours AI-200');
  expect(await screen.findByText('Progression : 1/1 leçon terminée')).toBeTruthy();
  const row = screen.getByRole('button', { name: `${unsaved}, terminée` });
  expect(StyleSheet.flatten(row.props.style)).toMatchObject({ borderColor: '#087A61', borderWidth: 2 });
  expect(screen.getByText('✓  Terminée')).toBeTruthy();
});
