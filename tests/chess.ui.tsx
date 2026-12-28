import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  cleanup,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';
import { chessLessons } from '../src/application/learning/chess.use-case';

const mockRecords = new Map<string, string>();
let mockFail = false;
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockRecords.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      if (mockFail && key.includes('/chess/')) throw new Error('Disk full');
      mockRecords.set(key, value);
    },
  },
}));

const london = chessLessons('fr')[0];

beforeEach(() => {
  mockRecords.clear();
  mockFail = false;
  globalThis.fetch = async () => {
    throw new Error('Offline');
  };
});

async function openChess() {
  await renderRouter({ index: Lessons, explore: Downloads });
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Ouvrir les échecs' }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: london.title }),
  );
}
async function move(to: number) {
  await fireEvent.press(screen.getByTestId('chess-square-51'));
  await fireEvent.press(screen.getByTestId(`chess-square-${to}`));
}

test('accueil ouvre les échecs hors ligne et retour sans carte dans téléchargements', async () => {
  await openChess();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retour aux leçons' }),
  );
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retour à l’accueil' }),
  );
  expect(
    screen.getByRole('button', { name: 'Ouvrir les échecs' }),
  ).toBeTruthy();
  await cleanup();
  await renderRouter(
    { index: Lessons, explore: Downloads },
    { initialUrl: '/explore' },
  );
  expect(
    screen.queryByRole('button', { name: 'Ouvrir les échecs' }),
  ).toBeNull();
});

test('démo montre source et cible puis coup blanc et réponse noire séparément', async () => {
  await openChess();
  expect(
    screen.getByTestId('chess-square-51').props.accessibilityState.selected,
  ).toBe(true);
  expect(screen.getByText(london.steps[0].why)).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Montrer le coup' }),
  );
  expect(
    screen.getByTestId('chess-square-35').props.accessibilityLabel,
  ).toContain('pion blanc');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Montrer la réponse noire' }),
  );
  expect(
    screen.getByTestId('chess-square-27').props.accessibilityLabel,
  ).toContain('pion noir');
  expect(screen.getByText('Réponse noire', { exact: true })).toBeTruthy();
  expect(screen.getByText(london.steps[0].reply!)).toBeTruthy();
  expect(screen.queryByText(london.steps[0].why)).toBeNull();
});

test('test sans indices corrige puis persiste erreurs et réussite au premier essai après remontage', async () => {
  await openChess();
  await fireEvent.press(screen.getByRole('button', { name: 'Me tester' }));
  expect(screen.queryByText(london.steps[0].why)).toBeNull();
  expect(
    screen.getByTestId('chess-square-51').props.accessibilityState.selected,
  ).toBe(false);
  await move(43);
  expect(await screen.findByText('À revoir')).toBeTruthy();
  expect(screen.getByText(london.steps[0].why)).toBeTruthy();
  await waitFor(() =>
    expect(mockRecords.has('@beCertified/chess/v1')).toBe(true),
  );
  await cleanup();
  await openChess();
  expect(
    await screen.findByText('Erreurs : 1 · Réussites au premier essai : 0'),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Me tester' }));
  await move(35);
  expect(await screen.findByText('Bien joué')).toBeTruthy();
  await waitFor(() =>
    expect(
      JSON.parse(mockRecords.get('@beCertified/chess/v1')!)[`${london.id}:0`],
    ).toEqual({ errors: 1, firstTry: 1 }),
  );
});

test('échec sauvegarde reste visible puis réessai sans double compte ni perte des autres données', async () => {
  mockRecords.set('existing-xp', '200');
  const previous = JSON.stringify({
    [`${london.id}:0`]: { errors: 1, firstTry: 0 },
  });
  mockRecords.set('@beCertified/chess/v1', previous);
  await openChess();
  await fireEvent.press(screen.getByRole('button', { name: 'Me tester' }));
  mockFail = true;
  await move(35);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    /Résultat non sauvegardé/,
  );
  expect(mockRecords.get('@beCertified/chess/v1')).toBe(previous);
  mockFail = false;
  await fireEvent.press(
    screen.getByRole('button', { name: 'Réessayer la sauvegarde' }),
  );
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  expect(
    JSON.parse(mockRecords.get('@beCertified/chess/v1')!)[`${london.id}:0`],
  ).toEqual({ errors: 1, firstTry: 1 });
  expect(mockRecords.get('existing-xp')).toBe('200');
});

test('révision ciblée retrouve position faible sans indices et rejouer reste possible', async () => {
  mockRecords.set(
    '@beCertified/chess/v1',
    JSON.stringify({ [`${london.id}:1`]: { errors: 2, firstTry: 0 } }),
  );
  await openChess();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Retour aux leçons' }),
  );
  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Revoir mes positions faibles (1)',
    }),
  );
  expect(screen.getByText(`Position 2 / ${london.steps.length}`)).toBeTruthy();
  expect(screen.queryByText(london.steps[1].why)).toBeNull();
  await fireEvent.press(
    screen.getByTestId(`chess-square-${london.steps[1].from}`),
  );
  await fireEvent.press(
    screen.getByTestId(`chess-square-${london.steps[1].to}`),
  );
  expect(await screen.findByText('Bien joué')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Rejouer' }));
  expect(screen.queryByText('Bien joué')).toBeNull();
});

test('suivi illisible préserve les données et bloque le test sans empêcher la démo', async () => {
  mockRecords.set('@beCertified/chess/v1', '{broken');
  await openChess();
  expect(await screen.findByRole('alert')).toHaveTextContent(
    /Suivi local indisponible/,
  );
  expect(screen.getByRole('button', { name: 'Me tester' })).toBeDisabled();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Montrer le coup' }),
  );
  expect(mockRecords.get('@beCertified/chess/v1')).toBe('{broken');
  mockRecords.set('@beCertified/chess/v1', '{}');
  await fireEvent.press(
    screen.getByRole('button', { name: 'Réessayer le chargement' }),
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Me tester' })).toBeEnabled(),
  );
});

test('coup impossible laisse plateau et bilan intacts puis première réponse légale et rejeu comptent chacun', async () => {
  await openChess();
  await fireEvent.press(screen.getByRole('button', { name: 'Me tester' }));
  await move(19);
  expect(await screen.findByRole('alert')).toHaveTextContent(/Coup impossible/);
  expect(
    screen.getByTestId('chess-square-51').props.accessibilityLabel,
  ).toContain('pion blanc');
  expect(
    screen.getByTestId('chess-square-35').props.accessibilityLabel,
  ).toContain('vide');
  expect(mockRecords.has('@beCertified/chess/v1')).toBe(false);
  expect(screen.queryByText(london.steps[0].why)).toBeNull();
  await move(35);
  expect(
    await screen.findByText('Erreurs : 0 · Réussites au premier essai : 1'),
  ).toBeTruthy();
  expect(screen.getByText(/Chaque passage, même rejoué/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Rejouer' }));
  await move(35);
  expect(
    await screen.findByText('Erreurs : 0 · Réussites au premier essai : 2'),
  ).toBeTruthy();
});

test('pions sans capture diagonale et pièces bloquées ou hors déplacement sont refusés sans bilan', async () => {
  await openChess();
  await fireEvent.press(screen.getByRole('button', { name: 'Me tester' }));
  for (const [from, to] of [
    [51, 42],
    [58, 30],
    [56, 32],
    [57, 33],
    [59, 31],
    [60, 44],
  ]) {
    await fireEvent.press(screen.getByTestId(`chess-square-${from}`));
    const piece = screen.getByTestId(`chess-square-${from}`).props
      .accessibilityLabel;
    await fireEvent.press(screen.getByTestId(`chess-square-${to}`));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Coup impossible/,
    );
    expect(
      screen.getByTestId(`chess-square-${from}`).props.accessibilityLabel,
    ).toBe(piece);
    expect(mockRecords.has('@beCertified/chess/v1')).toBe(false);
  }
});

test.each(chessLessons('fr'))(
  'parcours complet sans réseau : $title',
  async (lesson) => {
    await renderRouter({ index: Lessons });
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Ouvrir les échecs' }),
    );
    await fireEvent.press(
      await screen.findByRole('button', { name: lesson.title }),
    );
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Me tester' }),
    );
    for (const [index, step] of lesson.steps.entries()) {
      await fireEvent.press(screen.getByTestId(`chess-square-${step.from}`));
      await fireEvent.press(screen.getByTestId(`chess-square-${step.to}`));
      expect(await screen.findByText('Bien joué')).toBeTruthy();
      await waitFor(() =>
        expect(
          JSON.parse(mockRecords.get('@beCertified/chess/v1')!)[
            `${lesson.id}:${index}`
          ],
        ).toEqual({ errors: 0, firstTry: 1 }),
      );
      if (index + 1 < lesson.steps.length) {
        await fireEvent.press(
          screen.getByRole('button', { name: 'Montrer la réponse noire' }),
        );
        await fireEvent.press(
          screen.getByRole('button', { name: 'Position suivante' }),
        );
      }
    }
    for (const idea of lesson.recap)
      expect(screen.getByText(idea)).toBeTruthy();
  },
);

test('anglais ouvre écran local, test et correction dans la langue active', async () => {
  mockRecords.set('@beCertified/language/v1', 'en');
  await renderRouter({ index: Lessons });
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Open chess' }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: chessLessons('en')[0].title }),
  );
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Test myself' }),
  );
  await move(35);
  expect(await screen.findByText('Well played')).toBeTruthy();
  expect(
    await screen.findByText('Errors: 0 · First-try successes: 1'),
  ).toBeTruthy();
});
