import { expect, jest, test } from '@jest/globals';
import { renderRouter, screen } from 'expo-router/testing-library';
import Lessons from '../src/app/index';
import Downloads from '../src/app/explore';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: async () => null, setItem: async () => {} },
}));

test('accueil sans slogans conserve accès au cours', async () => {
  await renderRouter({ index: Lessons, explore: Downloads });
  expect(screen.queryByText('Préparez AI-200, une idée à la fois.')).toBeNull();
  expect(screen.queryByText('Comprendre Azure AI, une idée à la fois.')).toBeNull();
  expect(screen.getByRole('button', { name: 'Voir les leçons du cours AI-200' })).toBeTruthy();
});

test('téléchargements conserve sous-titre utile', async () => {
  await renderRouter({ index: Lessons, explore: Downloads }, { initialUrl: '/explore' });
  expect(screen.getByText('Leçons disponibles hors ligne sur cet appareil.')).toBeTruthy();
});
