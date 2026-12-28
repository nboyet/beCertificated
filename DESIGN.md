# beCertified design plan

2026-12-05. Audit and phased design plan. Phase 0 course slice and tests explicitly agreed; see accepted scope below and PRODUCT_RULES.md. Other candidate examples remain unapproved. PRODUCT_RULES.md remains authoritative.

## Brief and constraints

### Proposition de session du 2026-12-13 — accord utilisateur

L’utilisateur a approuvé les deux questions : refonte complète FR/EN, cas d’usage et tests ci-dessous. Accord consigné dans PRODUCT_RULES.md, qui reste autoritaire. Les contrats existants de téléchargement, progression, XP et maîtrise restent applicables. Cet accord ne constitue aucune preuve de livraison ni de vérification de comportement.

- **Acteur et objectif :** l’apprenant local choisit AI-200 ou Claude Certified Architect Professional en FR/EN, puis étudie le cours téléchargé hors ligne.
- **Préconditions et déclencheur :** catalogue accessible, données locales conservées ; choisir un parcours et une langue, télécharger explicitement le cours, puis ouvrir une leçon hors ligne.
- **Résultat proposé :** deux parcours immédiatement identifiables, accès lisible aux leçons et quiz dans la langue choisie, progression et XP conservés au changement de langue et au redémarrage.
- **Échecs et limites :** sans téléchargement, conserver le contrat hors ligne existant ; une mise à jour échouée garde la copie précédente lisible, avec cause connue ou inconnue et possibilité de réessayer. Aucun compte, synchronisation, nouveau gain de XP ou changement de maîtrise proposé.

**Direction éditoriale proposée :** contenu original sourcé en FR/EN, construit autour d’un cas concret, d’une décision et d’une explication justifiant le choix et les alternatives. Compléter Claude EN avec 39 leçons et 117 questions ; remplacer les 80 explications anglaises génériques AI-200. Retirer les identifiants internes visibles des libellés pédagogiques, en préservant les identités persistées, les références techniques utiles et les sources.

**Direction visuelle proposée :** cartes compactes de même importance pour les deux parcours, bleu Azure pour AI-200 et cuivre pour Claude, accompagnés de noms explicites. Hiérarchie typographique nette, texte confortable et code complet lisible ; préserver états hors ligne, erreurs, contraste, focus et agrandissement du texte. Couleur seule insuffisante pour identifier un parcours ou un état.

**Exemples de tests convenus avant implémentation :**

- Publication Claude EN : 39 leçons et 117 questions, sources présentes et contenu pédagogique anglais original ; vérification éditoriale des explications AI-200 remplacées.
- Changement FR/EN : mêmes identités de leçons et quiz, progression conservée, aucun double XP ; absence de traduction signalée explicitement selon le contrat existant.
- Téléchargement explicite puis reprise hors ligne : leçons et quiz téléchargés accessibles ; mise à jour échouée suivie d’une reprise laissant la copie précédente lisible et les données sauvegardées intactes.
- Accueil et lecteur en FR/EN à 390×844 et sur bureau : deux cours identifiables avec importance comparable, titres, actions et code lisibles, aucun débordement horizontal de page ; défilement propre au bloc de code si nécessaire.

**Avancement refonte FR/EN — 2026-12-13 :** cartes Azure cobalt et Claude cuivre de même importance, côte à côte sur bureau et empilées sur mobile ; à 390×844, les deux actions sont visibles dès l’ouverture. Lecteur, code avec défilement propre, quiz et navigation harmonisés. RED constatés avant corrections : Claude EN absent, dimensions des cartes inégales, seconde action hors viewport. Claude EN publié localement : 39 leçons et 117 questions, sept thèmes A–G accessibles ; parcours UI vérifiant téléchargement explicite, reprise hors ligne, copie conservée après mise à jour échouée et progression/XP inchangés au changement de langue. 80 explications anglaises génériques AI-200 remplacées par des justifications propres aux décisions. GREEN : 23 parcours Playwright, dont accueil/lecteur FR/EN sur mobile et bureau, en 56,4 s au total ; exécution cumulée 48,44 s, préparation/runner ≈8 s par différence. 77 tests ciblés de téléchargement réussis après remplacement de l’ancienne assertion de titre générique ; lint, TypeScript et 15 tests Vitest réussis. Captures `/tmp/becertified-redesign-{home,reader}-{fr,en}-{390,1440}.png` et thèmes Claude EN examinés. Validation finale après les derniers textes FR : 195 tests Jest réussis dans 18 suites (35,079 s), 15 Vitest, TypeScript, lint, contrôle du diff et exports Expo Android/iOS/web réussis. Les 23 Playwright précèdent le dernier affinage des seules explications françaises. Revue indépendante achevée. Aucun appareil physique ni déploiement vérifié.

**Prochaine étape :** retour utilisateur sur l’incrément ; essais physiques à son initiative. Aucun appareil physique ni déploiement validé.

**Avancement contenu Claude — 2026-12-13 :** test de publication intégré à Jest, observé RED sur l’absence de publication EN avant écriture. Publication EN : 39 cas originaux et 117 questions avec explications propres à chaque décision ; catalogue anglais ajouté. Français : titres, formulations et 117 explications affinés, raisons intégrées aux leçons. Versions de contenu 2, identités persistées et révisions de quiz 1 conservées. GREEN ciblé : 7 tests Jest publication/parcours Claude, TypeScript, formatage ciblé et contrôle du diff. Ces contrôles ne constituent aucune validation globale de la refonte, de publication distante ou sur appareil ; poursuivre les vérifications d’intégration de l’interface et les régressions convenues.

Serve local technical learners preparing AI-200 in FR/EN, using concrete Azure examples and downloaded lessons during short mobile sessions. Make study easy to find, technical distinctions easy to understand and recovery trustworthy. Awwwards craft comes from composition, typography and one meaningful teaching signature. Assume occasional desktop reading.

Keep Expo, React Native, Uniwind, existing shared components and inward application boundaries. No new engine, dependency, decorative loader or remote visual asset is proposed. Preserve errors, security, accessibility and existing saved data.

Preserve these authoritative contracts:

- [Course organisation](PRODUCT_RULES.md#organisation-du-parcours--contrat-ui-convenu): home course catalogue, four initially collapsed course themes, theme validation counts, 8/40-question mock entries and access to every lesson.
- [Daily shortcut](PRODUCT_RULES.md#boucle-quotidienne-depuis-laccueil--accord-du-2026-12-01): due review in active locale first, otherwise first downloaded unfinished lesson in catalogue order. Keep generic review access. Read failure shows retry without inventing a suggestion.
- [FR/EN](PRODUCT_RULES.md#frenchenglish-selection--agreed-scope-pending-decisions): saved language, stable progress/download identities and explicit unavailable translation.
- [Offline study](PRODUCT_RULES.md#offline-study-and-synchronization), [download recovery](PRODUCT_RULES.md#save-a-course-offline--agreed-contract-and-observable-tests) and [formatted lesson updates](PRODUCT_RULES.md#accepted-formatted-lesson-and-manual-update-journey): explicit downloads and updates, prior complete copy retained on failure, recoverable retry.
- [Reader gate](PRODUCT_RULES.md#read-then-validate-the-french-acr-lesson--agreed-replacement-contract) and [mastery/colours](PRODUCT_RULES.md#maîtrise-et-cosmétiques--accord-prospectif-du-2026-11-30): preserve reading, scoring and persistence rules. Separately label lesson progress, XP and mastery.
- [Short mock](PRODUCT_RULES.md#french-offline-ai-200-mock--agreed-use-case-and-tests), [full mock](PRODUCT_RULES.md#full-french-offline-mock--implemented-automated-acceptance-passed) and [review](PRODUCT_RULES.md#targeted-offline-review--accepted-increment-2026-12-01): independent attempts and existing saved outcomes. Eight questions offer untimed or 12 minutes, 40 offer untimed or 60 minutes. Timed clocks continue while closed.

## Audit et plan du 2026-12-28

| Constat | Correction appliquée |
| --- | --- |
| Navigation web sans style après rendu serveur, onglet actif invisible | Couleurs par variables CSS, onglet actif plein |
| Cartes d’accueil trop hautes, échecs hors écran | Trois cartes compactes et comparables, avec progression |
| « Non téléchargée » répété, cadres partout | Seuls les états utiles sont affichés, séparation par l’espace |
| Retour placé sous le titre | Retour au-dessus du titre |
| Plateau amateur, coup difficile à suivre | Pièces classiques, flèche, cases d’arrivée possibles, bouton sous le plateau |
| Leçons denses, listes et tableaux en texte brut | Vraies listes et tableaux, encadrés, réponse à dévoiler |
| Quiz : résultat peu visible | Marque ✓ ou ✕, bordure et explication dans une carte |

Principes : une action principale par écran ; une bordure seulement si elle porte une information ; le texte décrit la prochaine action (« Lisez jusqu’au bout pour ouvrir le quiz »). Limite connue : la police « Spline Sans » est déclarée mais n’est pas chargée sur le web, qui utilise la police système.

## Audit from browser evidence

Evidence: local Expo production export, Chrome at 390×844, [capture archive](/tmp/becertified-design-evidence). Observations cover home, course, ACR reader, quiz, exercise, downloads and mock start. These are browser findings. No physical native acceptance, full accessibility audit or performance score is claimed. Independent screenshot-only visual estimate: 6.8/10 overall, with Design 6.8, Usability 7.2, Creativity 6.0 and Content 7.0 at 40/30/20/10 weighting. This adapted estimate has no Awwwards affiliation and assigns no native or technical score.

| Priority | Observed evidence | Design response |
| --- | --- | --- |
| P1 | Course places generic review and full goal/reminder editor before navigation, progress and themes. At initial scroll, « Retour » starts around y=811 and « Conteneurs » around y=1479 | Bring course navigation, progress and first theme into initial mobile frame. Placement of ancillary controls remains a proposal |
| P1 | Reader has about 44px combined inset per side, leaving 302px reading width. Shell context repeats. Disabled « Quiz » has no visible explanation in captured frame | Recover reading width, simplify repeated context and explain existing readiness gate without changing it |
| P1 | Quiz reference wraps awkwardly between `/api` and `:v1`. « Suivant » looks actionable while disabled. Source confirms `disabled={!answer}` with fixed teal bold styling | Give literal identifiers deliberate monospace wrapping and disabled action a clear visual state. Existing workflow gate remains intact |
| P2 | Home repeats brand/course labels, leaves about 95px after language control and uses a large image card without visible verb | Reduce repetition and clarify course entry. Saved-state capture shows clear « Reprendre » action, which should stay |
| P2 | Exercise renders two full digests like prose, each across three lines. Evidence pushes input below first frame | Keep full digests, use compact monospace evidence rows, short goal first and keyboard-safe answer action |
| P2 | Download list repeats « disponible hors ligne » across 28 rows. Removal is separated visually but uses a plain-text affordance | Compact saved rows, clearer per-item deletion and existing confirmation. Keep state badges where informative, missing/error/retry paths intact |
| Preserve | Course theme rows expose clear completion/offline states. Mock start modes and warning communicate commitment | Retain honest states, explicit exam choices and timer warning |

No document-level overflow observed at 320 or 390px. Core captures reported zero browser console/page errors. Pine, lime and apricot provide useful visual continuity. Proposed tokens below need comparison against that existing identity.

Key frames: [home](/tmp/becertified-design-evidence/01-home.png), [course](/tmp/becertified-design-evidence/02-course.png), [themes](/tmp/becertified-design-evidence/03-topic.png), [reader](/tmp/becertified-design-evidence/04-lesson.png), [quiz](/tmp/becertified-design-evidence/05-quiz.png), [practice](/tmp/becertified-design-evidence/07-exercise.png), [mock start](/tmp/becertified-design-evidence/08-mock-start.png), [downloads](/tmp/becertified-design-evidence/09-downloads.png).

## Three concepts from distinct territories

Scores 1–5. Higher originality, fit and feasibility are preferable. Lower portability means more product-specific.

| Concept / territory | Signature | Emotion / screenshot frame | Anchor | Originality / fit / feasibility / portability |
| --- | --- | --- | --- | --- |
| Learn–Apply–Explain / teaching method | Same ACR reference carries from lesson to existing practice and explanatory feedback | Competence / reference with one precise distinction | `monregistre.azurecr.io/api:v1` and local simulation | 4 / 5 / 5 / 1 |
| Registry Ledger / profession’s material | Align objective, saved version and downloaded status in a restrained index | Trust / four theme rows with readable validation counts | Explicit local publications and recoverable interrupted downloads | 4 / 4 / 5 / 2 |
| Study Atlas / formal navigation | Objective marker remains legible from theme index into reading | Orientation / C/D/I/S index beside lesson title | Four AI-200 domains and existing catalogue | 3 / 4 / 4 / 3 |

Recommend **Learn–Apply–Explain**. Existing educational material supplies a specific identity and supports native implementation.

### Concept card

- Idea: see one Azure reference, use its parts, understand why an answer works.
- Metaphor: a worked technical example carried through a study notebook.
- Signature: `monregistre.azurecr.io/api:v1` appears as a readable segmented reference in the lesson and returns where existing practice or feedback supports that distinction. Highlight only the relevant segment. A new interaction or content change needs its own agreement.
- Emotion: clear, capable and unhurried during first three seconds.
- Motion verb: settle. Quiet still screens, meaningful short press response, stable feedback after successful persistence.
- Screenshot: generous ACR title, reference in monospace and one focused explanation, with offline state and next action legible.

Genericness check: use published examples, actual counts and honest saved state in place of generic hero artwork or motivational copy. No invented credentials, readiness measure or reward.

## Visual system candidates

| Role | Hex | Use |
| --- | --- | --- |
| Ground | `#F5F2EB` | Reading background |
| Surface | `#FFFFFF` | Controls and contained work |
| Ink | `#182722` | Text and strong borders |
| Muted | `#52625B` | Secondary labels |
| Line | `#CDD5CD` | Quiet dividers |
| Accent | `#17634D` | Primary action, reference emphasis and focus |

Existing semantic errors, validation statuses and earned profile colours retain distinct roles. Test contrast in actual states. Colour never carries correctness or availability alone.

Use platform system sans for UI and reading, platform monospace for commands and raw identifiers. No remote font request. Candidate size/line-height scale: title 28/34, section 22/28, body 17/26, action 16/22, metadata 14/20. Display tracking −0.02em, body normal. Respect platform text scaling. Code remains selectable and complete, with horizontal scrolling where needed.

One mobile column, 20px outer inset, 8px spacing unit, 12px row gaps and 32px section gaps. Reader caps around 680px, course around 960px on larger screens. Align titles, content and primary actions. Rhythm alternates generous opening, compact index and open reading paragraphs. Use one 12px container radius and visible focus ring. Avoid nested card stacks.

Candidate press response 100–140ms through surface/border. Persisted feedback settles in 160–200ms through opacity or small displacement. No idle animation or moving reading content. Reduced motion removes travel and transitions while retaining immediate state and focus visibility. Native accessibility preferences govern motion.

## Compact mobile wireframes

Labels illustrate existing French UI. Placement and copy remain candidates.

```text
HOME                         COURSE
Leçons         Français ▾    ‹ Retour              AI-200
[existing daily action]      Progression … [bar]
AI-200                  →    Conteneurs                ▾
[generic review access]      Données                   ▾
                             Intégration               ▾
                             Sécurité et supervision   ▾
[existing tabs]              [8 questions] [40 questions]
                             [explicit download/update]
                             [secondary existing actions]

READER                       QUIZ
‹ Retour     [saved state]   ‹ Retour       Question …
Images et étiquettes ACR      Question + readable choices
monregistre.azurecr.io/       [existing answer action]
api:v1                       Saved correctness
Readable teaching content    Explanation near reference
[selectable commands]        [existing next/retry action]
[existing gate + reason]

PRACTICE                     DOWNLOADS
‹ Retour     S’entraîner     Téléchargements
Short existing goal          Course / lesson / locale
Compact full digest rows     Saved version + availability
[existing inputs]            [open] [existing removal]
[existing check action]      Error + Réessayer
Result + useful correction
```

Home retains course cards and later agreed daily shortcut. Course download remains explicit inside course. Tab moves, renamed destinations and additional navigation remain open. No new completion action, bypass or gate is implied.

Preserve discovery of existing study goals, reminders and profile colours through secondary course actions. Keep XP and mastery visible in a clearly secondary course area. Course placement is agreed and implemented in Phase 1 below; other relocations remain candidates. Home sketch adds no new indicators.

## Mon compte — agreed navigation and scope, 2026-12-06

This accepted increment supersedes earlier profile-control placements and the Phase 0 requirement to keep them below course themes. PRODUCT_RULES.md remains authoritative. The learner approved the journey and observable examples before implementation.

- **Journey.** Remove « ÉTUDE PERSONNELLE ». Keep Leçons / Lessons, Téléchargements / Downloads and Mon compte / My account tabs. Mon compte represents the local learner profile without authentication.
- **Content.** Move language, daily goal/reminder, XP, mastery and profile colours into Mon compte. Retain immediate XP gain feedback after a successful activity save. Keep lesson progress, XP and mastery distinct and preserve reward rules.
- **Approved examples.** Reach all three destinations in FR/EN. Find relocated controls in Mon compte and remove them from former locations. Restore saved settings and progress after offline restart. Retain immediate XP gain feedback. Agreed application/UI examples run RED before implementation.
- **Preserved contracts.** Read failures expose retry without fabricated progress. Failed writes preserve saved state. Successful retries avoid duplicate gains. Existing lesson, download, quiz and course regressions remain relevant. Refreshing stale progress on return follows those contracts.

Retain Expo, system typography and warm greens. Compose a study ledger around a prominent XP number and next milestone bar. Give AI-200 mastery a separate percentage, saved-validation ratio and bar. Place quiet settings rows below with existing 5/15/30-minute choices, reminder status/time, language and labelled profile colours. Stack on mobile and align progress alongside settings on desktop. Keep still reading surfaces and restrained press feedback.

Browser regression passed 16/16 examples in 43.152 s total, with 34.828 s summed test bodies and approximately 8.324 s setup/runner by difference. Coverage includes 320/390px FR/EN navigation, course geometry, retained Downloads reader across account/tab navigation and restored goal, stored reminder, colour and mastery with content requests blocked after browser-profile restart. Web reminder scheduling remains unavailable under the existing adapter. Its denial is checked and a valid stored reminder is seeded to verify restoration, without claiming native scheduling acceptance.

Two production visual passes checked FR/EN account views at 390×844 and 1440×844 with 200 saved XP and one saved validation. The final pass confirms contained mobile settings, distinct XP/mastery hierarchy, readable controls and visible keyboard focus under reduced motion. No horizontal overflow, page errors, contrast violations or serious/critical axe findings remained. Axe still reports a moderate region finding for the tablist outside a landmark. Captures are `/tmp/becertified-account-{fr,en}-{390,1440}.png`, with `-settings.png` and `-focus.png` variants. Detailed results are `/tmp/becertified-account-qa.json`.

Next comes learner feedback on this increment. Native reminder scheduling, physical-device behavior and deployment remain unverified. Physical-device checks remain the learner’s work.

## Phased deliverables

| Phase | Priority and deliverable | Exit evidence |
| --- | --- | --- |
| 0 | Course slice and observable examples agreed | Contract recorded below and in PRODUCT_RULES.md |
| 1 | Course hierarchy implemented using existing styles | RED then GREEN; FR/EN narrow/wide screenshots and regressions below |
| 2 | P1 reader/quiz space, reference typography and existing readiness explanation | Scaled-text, selectable-code, reading-gate and offline recovery regressions |
| 3 | P2 home density and practice evidence/feedback | Daily priority retained, honest persistence feedback, usable input/action placement |
| 4 | Downloads, review and mock visual consistency | Explicit downloads, retained copies, independent 8/40 attempts and deadlines |
| 5 | Production visual and regression review | Browser keyboard/reduced-motion screenshots, appropriate existing Jest/Vitest checks and Expo exports |

Every slice stays surgical. Agree changed behavior before implementation. Reuse tests for unchanged contracts. Add top-level behavior examples where required, without a new test framework.

## Candidate acceptance and use-case examples — unapproved

These remain collaboration inputs except the course slice explicitly agreed below. Existing contracts remain binding.

| Proposed use case | Candidate observable example / measurable check |
| --- | --- |
| Find study | Due review in active locale wins, otherwise first eligible downloaded unfinished lesson appears. Read failure shows retry. Catalogue and generic review remain reachable |
| Browse course — agreed and implemented | See Phase 0 contract and Phase 1 evidence below |
| Read FR/EN | Language switching retains progress and downloads, preserves explicit unavailable state. At 200% text scaling, headings and actions remain readable without clipping |
| Study offline | Explicit download then restart with content requests blocked retains formatted text, screenshot and selectable commands. Failed explicit update keeps prior complete copy. Retry installs valid replacement |
| Reach quiz | Reopened reader preserves existing gate. Visible reason explains disabled action. No change to score threshold. Failed save cannot present accepted feedback |
| Retry safely | Failed persistence follows each existing contract. Successful retry duplicates no XP, validation, review records or study-time credit |
| Keyboard / reduced motion | Focus visible on every target, logical order, no hidden focused controls. All states available without animated travel. Candidate minimum touch target 44×44 logical pixels |
| Understand progress | Lesson counts, XP total/next threshold and mastery evidence keep separate labels. Downloads add no validation. Mock results make no readiness claim |

Candidate browser targets: zero critical/serious automated accessibility findings in changed views, measured normal-text contrast at least 4.5:1 and large-text contrast at least 3:1, no new console errors or decorative network requests. Validate focus, targets and large text separately from automation. Measure performance baseline before agreeing numeric budgets. Report setup time separately from test bodies. Browser checks establish no physical-device acceptance.

## Next step

### Phase 0 — agreed course slice, 2026-12-05

Learner explicitly approved this use case and observable examples on 2026-12-05. Agreement recorded in PRODUCT_RULES.md. Phase 1 implemented; automated checks below.

- **Actor and goal:** local learner finds the AI-200 course structure and existing study actions quickly.
- **Preconditions:** course catalogue available online or already available offline; existing local progress remains authoritative.
- **Trigger:** open AI-200 from Leçons / Lessons.
- **Expected outcome:** at 390×844 in FR and EN, course return, overall progress and the complete first theme row are visible without scrolling. Four themes start collapsed. Both mock buttons, explicit download/update, generic reviews, study goals/reminders, profile colours and distinctly labelled XP/mastery remain directly reachable below themes by scrolling, without an extra tap to reveal them.
- **Failure and recovery:** progress read failure keeps themes usable and replaces the progress bar with retry rather than a false count. Successful retry restores saved progress.
- **Boundaries:** course layout only; preserve existing contracts and saved data. No changes to home, reader, persistence or gates.

**Agreed observable tests:** use the existing render/browser tooling to assert the complete return control, overall progress and first theme row fit within the initial 390×844 viewport in both locales; verify four collapsed themes, direct access to every listed action below them, and progress read failure followed by successful retry. Reuse existing contract regressions for navigation, downloads/updates, offline recovery, mocks, reviews, goals/reminders, colours, XP and mastery. Before code changes, execute the agreed geometry examples against the current render and demonstrate their intended RED failures. Capture narrow FR/EN and wide screenshots to assess layout; screenshots do not replace behavioral checks.

Phase 1 checks: agreed geometry examples ran RED before implementation (FR return viewport ratio 0.75; EN progress ratio 0). Both FR/EN examples then passed, including four collapsed themes and existing actions below themes without disclosure taps. Full regression: 14/14 browser tests, 42.5 s total, approximately 33.75 s test bodies and 8.75 s setup/runner by rounded reports; 178/178 Jest tests (32.735 s); 14/14 Vitest tests; oxlint, TypeScript, scoped source Prettier and diff check passed. Existing progress failure/retry and offline/persistence regressions retained. Independent sol review found raw JSX whitespace inside a View, also reported by Jest; removed, then full Jest passed.

Four FR/EN narrow/wide screenshots were inspected without fixed-navigation overlap. Captures: `/tmp/becertified-course-{fr,en}-{390,1440}.png`. Expo Android/iOS/web exports passed (`pnpm build --output-dir /tmp/becertified-phase1-s3exyX/export`, exit 0). No scaled-text, physical-device or deployment acceptance claimed.

Next: agree Phase 2 reader/quiz scope and observable tests before implementation. Physical-device checks remain user’s work.
