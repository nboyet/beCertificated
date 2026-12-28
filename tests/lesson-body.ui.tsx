import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { LessonBody } from '../src/components/learning/lesson-body';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: async () => null, setItem: async () => {} },
}));

const lesson = {
  content: [
    '## Mise en pratique',
    'Que faire du dossier ?',
    '## Éléments de réponse',
    'Le laisser **en attente**.',
    '## À retenir',
    '- Première idée\n- Idée avec `acr`',
    '| Outil | Usage |\n| --- | --- |\n| KEDA | Adapter |',
    'Préparation originale · CCAR-P v1.1',
  ].join('\n\n'),
};

test('la réponse reste masquée jusqu’à la demande, puis se replie', async () => {
  await render(<LessonBody lesson={lesson} />);
  expect(screen.getByText('Que faire du dossier ?')).toBeTruthy();
  expect(screen.queryByText(/Le laisser/)).toBeNull();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les éléments de réponse' }),
  );
  expect(screen.getByText(/Le laisser/)).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Voir les éléments de réponse' }),
  );
  expect(screen.queryByText(/Le laisser/)).toBeNull();
});

test('listes et tableaux sont affichés sans syntaxe Markdown et la mention finale reste visible', async () => {
  await render(<LessonBody lesson={lesson} />);
  expect(screen.getByText('Première idée')).toBeTruthy();
  expect(screen.getByText('KEDA')).toBeTruthy();
  expect(screen.queryByText(/\| ---|^- /)).toBeNull();
  expect(screen.getByText(/CCAR-P v1.1/)).toBeTruthy();
});
