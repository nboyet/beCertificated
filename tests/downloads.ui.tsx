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
let mockProgressWriteFails = false;
let mockProgressWritePending: Promise<void> | undefined;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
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
  mockProgressWritePending = undefined;
  mockContentDamage = '';
  process.env.EXPO_PUBLIC_CONTENT_ORIGIN = "https://content.becertified.test";
  globalThis.fetch = async (url) => {
    if (url !== "https://content.becertified.test/courses/ai-200.fr.json") throw new Error("Unknown content URL");
    if (!mockOnline) throw new Error('Offline');
    const publication = JSON.parse(JSON.stringify(require('../public/courses/ai-200.fr.json')));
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
  expect(await screen.findByText(/monregistre.azurecr.io/)).toBeTruthy();
  const term = screen.getByText('container image');
  expect(StyleSheet.flatten(term.props.style)).toMatchObject({ fontStyle: 'italic' });
  for (const language of ['bash', 'powershell']) {
    const block = screen.getByLabelText(`Commandes ${language}`);
    expect(block.props.selectable).toBe(true);
    expect(block.props.children).toContain('# Lister les étiquettes');
    expect(block.props.children).toContain('az acr repository show-tags --name "$registre" --repository api --output table');
    expect(block.props.children.startsWith(language === 'bash' ? 'registre=' : '$registre =')).toBe(true);
  }
  expect(screen.getByText('Identifiant : acr-images-tags')).toBeTruthy();
  expect(screen.getByText('Version 2 · Vérifié le 2026-11-28')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: /Source Microsoft/ })).toHaveLength(3);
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


test.each(['réseau', 'contenu', 'stockage', 'code absent', 'code coupé', 'fermeture bash absente'])('mise à jour après échec %s conserve ancienne publication puis remplace au nouvel essai', async (failure) => {
  const previous = { ...require('../public/courses/ai-200.fr.json').lessons[0], content: 'Ancienne leçon en texte brut.', version: '1', verifiedOn: '2026-11-22', sourceLinks: ['https://learn.microsoft.com/en-us/azure/container-registry/container-registry-concepts'] };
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
  expect(await screen.findByText(previous.content)).toBeTruthy();
  expect(screen.getByText('Version 1 · Vérifié le 2026-11-22')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: /Source Microsoft/ })).toHaveLength(1);
  await cleanup();
  mockOnline = true;
  mockInvalidContent = false;
  mockWriteFails = false;
  mockContentDamage = '';
  await openRoute();
  await press('Cours disponible hors ligne. Mettre à jour le cours en français');
  await waitFor(() => expect(JSON.parse([...mockRecords.values()][0]).version).toBe('2'));
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  expect(await screen.findByText('Version 2 · Vérifié le 2026-11-28')).toBeTruthy();
  expect(screen.queryByText(previous.content)).toBeNull();
  expect(screen.getAllByRole('link', { name: /Source Microsoft/ })).toHaveLength(3);
  expect(screen.getByLabelText('Commandes bash').props.children).toContain('registre=');
  expect(screen.getByLabelText('Commandes powershell').props.children).toContain('$registre =');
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
  const previous = { ...require('../public/courses/ai-200.fr.json').lessons[0], content: 'Ancienne leçon en texte brut.', version: '1' };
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
  await waitFor(() => expect(JSON.parse(mockRecords.get('@beCertified/course-download/v1/acr-images-tags/fr')!).version).toBe('2'));
  await cleanup();
  mockOnline = false;
  await openRoute('/explore');
  await press(saved);
  await screen.findByText('Version 2 · Vérifié le 2026-11-28');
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
