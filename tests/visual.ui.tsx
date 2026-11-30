import { expect, jest, test } from '@jest/globals';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: async () => null, setItem: async () => {} },
}));

test('accueil sans slogans conserve accès au cours', async () => {
  await renderRouter({ index: Lessons, explore: Downloads });
  expect(screen.queryByText('Préparez AI-200, une idée à la fois.')).toBeNull();
  expect(
    screen.queryByText('Comprendre Azure AI, une idée à la fois.'),
  ).toBeNull();
  expect(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  ).toBeTruthy();
});

test('téléchargements conserve sous-titre utile', async () => {
  await renderRouter(
    { index: Lessons, explore: Downloads },
    { initialUrl: '/explore' },
  );
  expect(
    screen.getByText('Leçons disponibles hors ligne sur cet appareil.'),
  ).toBeTruthy();
});

test('accueil présente seulement cours puis thèmes repliés', async () => {
  await renderRouter({ index: Lessons });
  expect(screen.queryByText('Leçons du cours')).toBeNull();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' }),
  );
  expect(
    await screen.findByRole('progressbar', { name: 'Progression du cours' }),
  ).toHaveAccessibilityValue({ min: 0, max: 28, now: 0 });
  for (const [name, total] of [
    ['Conteneurs', 8],
    ['Données', 12],
    ['Intégration', 4],
    ['Sécurité et supervision', 4],
  ] as const) {
    expect(
      screen.getByRole('button', { name }).props.accessibilityState,
    ).toEqual({ expanded: false });
    expect(
      screen.getByRole('progressbar', { name: `Progression : ${name}` }),
    ).toHaveAccessibilityValue({ min: 0, max: total, now: 0 });
  }
  expect(
    screen.queryByRole('button', { name: /Images et étiquettes/ }),
  ).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Conteneurs' }));
  expect(screen.getAllByRole('button', { name: /, FR,/ })).toHaveLength(8);
  await fireEvent.press(screen.getByRole('button', { name: 'Conteneurs' }));
  expect(
    screen.queryByRole('button', { name: /Images et étiquettes/ }),
  ).toBeNull();
});
