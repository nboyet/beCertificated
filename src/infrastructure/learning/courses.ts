import ai200 from './ai-200-catalog.json';
import claude from './claude-architect-catalog.json';

export const claudeCourse = {
  id: 'claude-architect',
  title: 'Claude Certified Architect – Professional',
  lessons: claude,
  sectionsEn: [
    ['A', 'Solution design and architecture'],
    ['B', 'Claude models, prompting, and context engineering'],
    ['C', 'Integration'],
    ['D', 'Evaluation, testing, and optimization'],
    ['E', 'Governance, safety, and risk management'],
    ['F', 'Stakeholder communication and lifecycle management'],
    ['G', 'Developer productivity and operational enablement'],
  ],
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
