import ai200 from './ai-200-catalog.json';
import claude from './claude-architect-catalog.json';

export const claudeCourse = {
  id: 'claude-architect',
  title: 'Claude Certified Architect – Professional',
  lessons: claude,
  sections: [
    ['A', 'Architecture de solutions'],
    ['B', 'Modèles, prompts et contexte'],
    ['C', 'Intégration'],
    ['D', 'Évaluation et optimisation'],
    ['E', 'Gouvernance, sécurité et risques'],
    ['F', 'Communication et cycle de vie'],
    ['G', 'Productivité et exploitation'],
  ],
};
export const learningCourses = [{ id: 'ai-200', lessons: ai200 }, claudeCourse];
