import { expect, test } from '@jest/globals';
import type { Lesson } from '../src/domain/learning/entities/lesson';

const load = (name: string): Lesson[] =>
  require(`../public/courses/${name}.json`).lessons;

test.each([
  ['ai-200.fr', '## À retenir'],
  ['ai-200.en', '## Key takeaways'],
])('%s : chaque leçon se termine par trois idées propres', (name, heading) => {
  const recaps = load(name).map((lesson) => {
    const [, recap, ...others] = lesson.content.split(`\n\n${heading}\n\n`);
    expect(others).toHaveLength(0);
    const ideas = recap.trim().split('\n');
    expect(ideas).toHaveLength(3);
    for (const idea of ideas) {
      expect(idea).toMatch(/^- .+\.$/u);
      expect(idea.length).toBeLessThan(170);
    }
    return recap;
  });
  expect(new Set(recaps).size).toBe(28);
});

test.each([
  ['claude-architect.fr', '## Mise en pratique', '## Éléments de réponse'],
  ['claude-architect.en', '## Apply the decision', '## Sample answer'],
])(
  '%s : chaque mise en pratique est suivie de son propre corrigé',
  (name, practice, answer) => {
    const answers = load(name).map(({ content }) => {
      expect(content.indexOf(answer)).toBeGreaterThan(
        content.indexOf(practice),
      );
      const text = content.split(`${answer}\n\n`)[1].split('\n\n')[0];
      expect(text.length).toBeGreaterThan(100);
      return text;
    });
    expect(new Set(answers).size).toBe(39);
  },
);
