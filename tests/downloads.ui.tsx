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

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      if (mockWriteFails) throw new Error('Storage interrupted');
      mockRecords.set(key, value);
    },
  },
}));

beforeEach(() => {
  mockRecords.clear();
  mockOnline = false;
  mockInvalidContent = false;
  mockWriteFails = false;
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
