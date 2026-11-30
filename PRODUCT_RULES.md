# Product rules

## Status and authority

This is the authoritative product specification. [AGENTS.md](AGENTS.md) defines the mandatory workflow. Requirements below are settled unless explicitly labelled proposed or unresolved. Open questions must remain open until agreed with the user; they must not become implicit implementation defaults.

The user has selected Expo and explicitly authorized its default project scaffold and setup checks. Settled requirements and roadmap features do not authorize product implementation. Collaboratively write the precise first use case and then its tests before implementation, and repeat use-case-first and test-first collaboration for every behavior change.

## Agreed personal-release scope

This scope supersedes earlier launch sequencing and access assumptions below. Earlier bilingual application contracts remain valid and implemented; they do not require bilingual UI, accounts, synchronization, payment, or restricted access in this personal release.

- Serve one local learner without an account. UI and initial published teaching content are French only. All published lessons are accessible; no quarter unlock or payment gate applies.
- The published French course now contains 28 static lessons mapped to all 27 AI-200 guide objectives, including the original Azure Container Registry images-and-tags lesson. Download remains explicit and opt-in through the course download action; do not preload lesson content into local downloads.
- Retain the existing downloaded-lesson and course-save application contracts, including stable identity, source metadata, selected-locale storage, partial-save recovery, and offline opening. Their bilingual tests and synthetic 25% access examples remain regression contracts, not personal-release access policy.
- Local progress, per-lesson quizzes and the first ACR simulation follow their implemented contracts below. Further hands-on practice requires collaboration; the French offline mock contract below is agreed, while Azure provisioning remains open.
- Accounts, synchronization, monetization, English UI/content, additional curricula, and other roadmap features below belong later. No account or synchronization dependency blocks this local personal release.

### Installed-device offline acceptance — user report

The user confirms a successful fully disconnected cold launch of the installed app after download; this acceptance is validated from their report. Earlier implementation reports retain the evidence and device limitations recorded at the time of those checks.

### Approved preparation direction — current status

The first French local ACR quiz contract and observable examples below are approved and implemented. The first French offline ACR simulation below is implemented with automated acceptance; physical device acceptance remains separate. The full French objective inventory and per-lesson quizzes are published in the repository under the agreement below. The eight-question French offline mock below is implemented with automated acceptance; its physical installed-device acceptance remains unchecked.

### First real French offline lesson — agreed use case and tests

- **Actor and goal.** The single local learner studies a real French ACR lesson about images and tags offline, without signing in.
- **Preconditions.** The app starts with no downloaded lesson. All published course content is accessible. The first publication contains one static French ACR lesson with stable ID, content version, actual source verification date, and official Microsoft URL.
- **Trigger.** The learner opens the lesson, or explicitly downloads its course while connected and subsequently restarts the app offline.
- **Expected outcome.** Fresh offline opening shows a French connection-required message. Following explicit course download and restart offline, opening shows the French images-and-tags lesson, stable lesson ID, content version, verification date, and official Microsoft URL from persisted content.
- **Agreed observable tests.** (1) With fresh local storage and no connection, opening the lesson displays the French connection-required state. (2) After an explicit course download while connected, restarting offline preserves and opens the French lesson with its requested teaching content and every provenance field above.
- **Boundaries.** Preserve existing download/opening contracts and their tests. This increment covers one real static lesson, French UI, full published access, and local content persistence only. It does not establish progress, quizzes, mock-exam scoring, account, synchronization, or commercial contracts. Existing interruption/retry behavior remains in force; further production failure contracts require collaboration.
- **Status.** Agreed examples pass in the UI suite, including route remount with preserved local storage to simulate restart; the 11 existing application tests also pass. Installed-device cold launch without connectivity is now accepted from the user report above; automated results remain separate evidence.

### Record local lesson completion — agreed use case and tests

For `acr-images-tags`, the reading-gate and quiz-validation contract below supersedes the manual completion trigger. Existing stored validations and completion contracts for other lesson identities remain preserved.

- **Actor and goal.** One French local learner without an account records completion of an available lesson.
- **Preconditions and trigger.** The learner opens readable content (a complete download when offline), then explicitly selects « Marquer comme terminée ». Opening alone does not complete a lesson.
- **Expected outcome.** Show a distinct completion status, independent of the download tick. Key progress by stable lesson ID; repeated actions and restart retain one completion record. Completion carries across content updates with the same stable lesson ID.
- **Failure and recovery.** A failed progress save leaves the lesson readable, does not claim persisted completion, and offers a recoverable French failure with retry. Successful retry produces one durable completion.
- **Agreed storage and architecture.** Use AsyncStorage for local lesson progress now. An application-owned progress persistence interface is supplied by dependency injection and implemented by infrastructure, keeping application/domain rules independent of the storage provider. A backend is intended later; backend implementation and synchronization are outside this increment.
- **Agreed observable tests.** (1) Fresh progress and a readable lesson show the completion action as the initially incomplete state even when the download tick is present; opening alone does not complete it. (2) Explicit completion offline shows a distinct completed status; restart offline retains it under the same stable lesson ID and keeps the lesson readable. (3) Repeating completion, including after restart or a content update with the same stable lesson ID, retains one completion record. (4) A progress write failure preserves readable content and shows a recoverable French failure; retry succeeds and survives restart without duplication.
- **Execution and boundaries.** Implement these agreed examples test-first using the existing Vitest application, Jest UI and Playwright browser tooling as applicable. Native installed-device restart acceptance remains a separate check; simulated or browser restart cannot establish it. No XP, synchronization, quiz gate, mastery or streak calculation. Preserve existing download/opening behavior. Implemented with automated acceptance below.
- **Verified implementation status.** Test-first checks demonstrated three new UI examples and the browser flow failing on the missing completion action; a delayed cross-route example also failed on stale progress before its fix. Final checks passed: 11 application tests, 17 UI tests, 2 browser tests, and TypeScript (`tsc`). Browser server setup took approximately 6.2 seconds; test execution took approximately 2.4 seconds. The publication endpoint was blocked during browser completion/restart checks. No physical device was connected; installed-device offline restart acceptance remains unverified.

### First local ACR quiz — agreed contract and examples

**Superseded for the French local ACR reader by the agreed reading-gate and quiz-validation contract below.** Earlier examples remain historical evidence; manual completion, persisted answer resume, independent completion, direct retry and reread acknowledgement no longer apply to ACR. Other lesson contracts and existing validations remain preserved.

User approved this first quiz contract and observable examples after recheck. Implementation and automated acceptance are complete; native device acceptance remains separate. Practice below is implemented with automated acceptance; the French offline mock contract below is agreed; current objective publication is recorded below.

- **Actor/trigger:** French local learner opens quiz from reader for downloaded `acr-images-tags` containing quiz revision, even when lesson is not marked complete.
- **Three single-choice questions:** parse `monregistre.azurecr.io/api:v1` into registry `monregistre.azurecr.io`, repository `api`, tag `v1`; distinguish movable tag from content-identifying digest; identify `az acr repository show-tags` as listing tags rather than building/deploying. French wording, distractors and immediate explanations follow these three agreed topics.
- **Result/retry:** each question accepts one submission with immediate feedback/explanation. Score correct/3; no pass gate, XP or dedicated review consumption. Zero–two mistakes in same attempt allow free fresh retry. Three mistakes require reopening or returning to content of same lesson and explicit « J’ai relu la leçon » before free fresh retry; opening alone cannot clear gate. New attempt resets answers/score/mistakes. Completion remains independent.
- **Agreed persistence:** AsyncStorage via injected application-owned quiz persistence interface separate from completion. Persist each accepted answer and explicit reread acknowledgement before reporting success; derive score and gate from that persisted state. Restart offline resumes state. Rejected write retains prior state and recoverable French retry; retry never double-counts. Rejected reread/retry saves retain prior gate/attempt.
- **Compatibility/revision boundary:** publish downloadable ACR version 3 with a valid quiz; quiz stays optional for stored version 1/2 lessons, preserving their lesson-only readability. Explicit course update from « Leçons » is required; failed update retains prior content. This increment includes one initial quiz revision only. Migration of answers/gates to a subsequent quiz revision remains open; no subsequent revision is included.

Agreed observable examples, covered by automated checks:

- Downloaded quiz + incomplete lesson + offline: reader opens three questions; completion remains incomplete. Correct reference submission gives explanation and persisted 1/3; repeat submission leaves 1/3.
- Correct reference/digest answers, incorrect CLI answer: 2/3, one mistake, direct free retry. Fresh attempt has unanswered questions and 0/3. Two incorrect/one correct yields 1/3 and direct retry; three correct yields 3/3 and direct retry. Neither sets completion.
- Three incorrect: 0/3, retry blocked. Opening another lesson or reopening same lesson alone leaves gate. Reopen or return to content of `acr-images-tags` and explicitly select « J’ai relu la leçon »: fresh retry available at 0/3.
- Restart offline after two accepted answers, one correct: same answers/explanations, 1/3, one unanswered. Restart after third mistake retains 0/3 and gate; restart after persisted reread acknowledgement retains retry eligibility.
- Answer save rejected: previous unanswered question/score remain, French retry error appears. Successful retry accepts once; restart retains one answer and score. Failed acknowledgement retains gate; failed new-attempt save retains preceding attempt.
- Legacy download without quiz: readable offline with quiz update guidance. Failed explicit update preserves lesson; successful explicit update supplies quiz for offline opening. Version 3 without a valid quiz is rejected and preserves the previous lesson. Subsequent quiz revision migration examples await policy agreement.

**Verified implementation status.** Implemented test-first. Initial quiz UI examples failed on missing quiz/guidance; the browser restart example failed on the missing entry. A keyboard regression failed on Space before its fix. Final checks passed: 11 application tests, 28 UI tests, 3 browser tests and TypeScript (`tsc`), including Space/arrow keyboard behavior and legacy downloads. Latest browser rerun against the modal rendered state: server setup approximately 5.2 seconds; test bodies approximately 4.7 seconds. Android, iOS and web Expo exports succeeded. The publication endpoint was blocked while answering and after Chrome restart. This publishes lesson version 3 with one initial quiz revision; future quiz revision migration remains open. No physical device was connected; native installed-device cold launch offline remains unverified.

### First French offline ACR simulation — agreed scope and tests

- **Actor, preconditions and trigger.** The French local learner opens « S’entraîner » from the downloaded ACR lesson offline.
- **Exercise.** Read simulated tags and digests for repository `api`, type `monregistre.azurecr.io/api:v2`, and answer two single-choice questions about tags and what happens when `v1` points to a different digest.
- **Submission and retry.** Submission gives immediate explanations and free retry.
- **Offline restart and compatibility.** The exercise remains available after offline restart; answers reset on restart. Older downloads remain readable and show update guidance for the exercise.
- **Boundaries.** Use local synthetic data, without credentials, provisioning, Azure costs or any claim of real execution. Leave lesson completion and quiz scores untouched.
- **Agreed observable examples.** (1) Downloaded lesson with publication endpoint unavailable: open « S’entraîner », type `monregistre.azurecr.io/api:v2`, select that a tag is a movable name and repointing `v1` to another digest resolves other content; one « Valider mes réponses » submission gives immediate French explanations for all three answers. (2) `monregistre.azurecr.io/v2:api` and an incorrect choice show corrections; free retry clears all answers and feedback. Completion and quiz score remain unchanged. (3) Browser restart with publication endpoint blocked retains the same simulated tags/digests and opens blank inputs without previous feedback. (4) Older downloaded content stays readable with exercise update guidance; failed explicit update preserves it, successful explicit update supplies the exercise offline.
- **Status.** Implemented; automated acceptance passed.

**Verified implementation status.** Implemented test-first: correct-answer and incorrect-answer UI examples and the browser restart example failed on the missing « S’entraîner » entry; the legacy UI example failed on missing exercise update guidance before implementation. Final checks passed: 11 application tests, 31 UI tests, 4 browser tests, and TypeScript (`tsc`). Android, iOS and web Expo exports succeeded. Browser test bodies took approximately 6.9 seconds; setup plus runner overhead took approximately 6.9 seconds. The publication endpoint was blocked during practice and after browser restart. Lesson version 4 retains the stable lesson identity, provenance and quiz revision 1; validated practice is downloaded only by explicit course action. Legacy downloads remain readable, failed updates preserve their content, and practice leaves quiz/completion state unchanged. Physical installed-device offline cold launch remains unverified.

## Product and architecture

- Build a mobile learning experience with a fresh, original UI.
- Use domain-driven design, reusable application use cases and explicit interfaces with dependency inversion. Domain/application rules must not depend on UI frameworks or infrastructure providers.
- Reuse the learning model across curricula and themes; do not hard-code Azure-specific behavior into the shared learning rules.
- Initial curriculum: AI-200, French in the personal release; English remains later scope.
- Additional curriculum scope: culture générale and French lycée seconde, première, and terminale. Their precise subject coverage, sequencing, and launch schedule remain unresolved.

## AI-200 curriculum authority

Use the [official Microsoft AI-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) as the curriculum reference. Verified on 2026-11-22; the page states last updated 2026-10-30. Its four domains are:

| Domain                                                       | Exam weighting |
| ------------------------------------------------------------ | -------------- |
| Develop containerized solutions on Azure                     | 20–25%         |
| Develop AI solutions by using Azure data management services | 25–30%         |
| Connect to and consume Azure services                        | 20–25%         |
| Secure, monitor, and troubleshoot Azure solutions            | 20–25%         |

These describe curriculum coverage, not an invented mastery scoring formula. The guide explicitly includes building and managing images and running Tasks in Azure Container Registry, supporting the proposed first slice.

## Later learner experience

- Provide login, an avatar, XP, and visible mastery progress.
- Let learners select a learning track.
- Offer daily study goals of 5, 15, or 30 minutes.
- Daily push reminders are opt-in, at a time chosen by the learner. Remaining scheduling details and permission-denial behavior require agreement. A notification or app launch alone does not constitute studying.
- Completing a lesson or review qualifies for a streak. Time-zone/day boundaries and interruption rules require agreement.
- Keep XP and mastery distinct: XP supports cosmetic rewards; mastery governs progression. Their formulas remain unresolved.
- Preserve accessibility in the original UI; detailed design and interaction choices require collaboration.

## Lessons and languages

The soft 250-word prose target and shared content identity remain applicable. English delivery is deferred beyond the personal release.

- Aim for roughly 250 words of prose per localization; code blocks and their comments are excluded. This is an editorial target, not a storage rejection threshold.
- English and French localizations share the same stable lesson/content identity, so changing language does not create a separate learning record.
- Both eventual languages must be supported; precise translation, fallback, and word-count conventions remain unresolved.
- Lessons must be reusable within curricula/themes while retaining their identity and source information.

### French/English selection — agreed scope, pending decisions

This new agreement supersedes the earlier French-only delivery and English-deferral statements for the next language increment. Earlier implemented French contracts and their verification reports remain historical evidence, not evidence that this increment is implemented.

- **Actor and goal.** The single local learner uses all interface and educational content in French or English, without an account. Translation scope includes lessons, quizzes, explanations, practice and mock-exam content, alongside navigation, actions, status and error messages.
- **Trigger and expected outcome.** A dropdown at the top, showing flags and language names, selects French or English. Selection switches the displayed language immediately and persists across app restart.
- **Preserved state.** Switching language preserves existing progress and downloads under stable content identities; it does not erase either. Existing lesson completion and quiz validation remain valid across language changes; switching language alone does not require a retake.
- **Unavailable translation.** If English educational content is missing, display its unavailable state in the selected language. Do not silently show French content as fallback.
- **Observable examples for the agreed facts.** (1) Select English from the top dropdown: interface and available educational content immediately display English; select French: they immediately display French. (2) Select English, restart the app: English remains selected. Repeat for French. (3) With existing progress and downloads, switch languages and restart: stored progress and downloads remain intact. Existing completed lessons and validated quizzes remain completed and validated in both languages. (4) With English selected and no English version of requested content, show unavailable rather than French content. Existing French download remains preserved and accessible after selecting French again.
- **First launch.** French is selected when no language preference has been saved.
- **Test-first status.** Four executable language UI examples in `tests/language.ui.tsx` failed as expected before implementation because the language selector is missing. They cover immediate language switching, selection persistence after remount, preservation of completed lessons and validated quizzes, and missing English downloads without French fallback. These failures establish the missing behavior; they are not acceptance evidence. Implementation and final acceptance checks remain pending.

**Session progress — 2026-11-29.** The i18n implementation, English educational content, and top-level language UI flows are implemented and reviewed; review fixes have been applied. French remains the agreed first-launch language; language changes retain existing lesson completion and quiz validation. Checks passed: 11 application tests, 93 UI tests, TypeScript, and Android/iOS/web exports. Those exports precede the final web-only header layout adjustment; the targeted narrow-browser test at 390 px passed after that fix. Cold restart/offline behavior on a real device and deployment have not been verified; no device or deployment acceptance is claimed.

### Accepted editorial and UX preferences

- Prefer useful content over decorative slogans. Remove “Préparez AI-200, une idée à la fois.” and “Comprendre Azure AI, une idée à la fois.”; do not replace them with filler. Preserve legible accents, including the cedilla in “Leçons”, with visual verification.
- Introduce technical lessons through a concrete example before dense definitions. For ACR images and tags, use an image reference such as `monregistre.azurecr.io/api:v1` to ground the explanation.
- On first occurrence, italicize the English technical term and follow it with the Microsoft French term in parentheses. Preserve literal command and resource identifiers.
- Include relevant, commented, copy-ready Bash and PowerShell examples in fenced blocks. Downloaded lessons must retain their formatting and permit offline consultation and copying; running Azure commands may still require connectivity and Azure access. Commands do not authorize resource provisioning.
- Changes to lesson structure must account for already downloaded content and earlier stored formats. Agree update/recovery behavior and observable tests before implementation; do not silently discard downloads.
- The course hero opens the dedicated course page in the same Leçons tab; « Retour » restores the Leçons landing page.

### Organisation du parcours — contrat UI convenu

- L’accueil « Leçons » affiche uniquement les cartes des cours, sans liste de leçons ni action de téléchargement du cours.
- Ouvrir AI-200 affiche sa progression globale en tête avec une barre, puis quatre thèmes initialement repliés : Conteneurs (objectifs C), Données (D), Intégration (I), Sécurité et supervision (S). Chaque thème affiche sa progression de validation et révèle ses leçons à l’ouverture ; le catalogue existant détermine le regroupement.
- Les examens blancs de 8 et 40 questions sont présentés comme deux boutons. Les retours du parcours, du quiz, de l’exercice et des examens portent un chevron gauche.
- Les téléchargements explicites, états d’échec avec nouvel essai, lecture hors ligne et validations existantes restent inchangés. Un téléchargement seul ne compte jamais comme une validation.
- Exemples convenus : accueil sans leçons ; ouverture du cours avec barre globale et quatre thèmes repliés ; dépliage/repliage et progression par thème fondés sur les validations ; accès aux deux examens ; retours avec chevron. Préserver les régressions de téléchargement, progression et lecture hors ligne.

### Accepted formatted lesson and manual update journey

- **Actor, goal and trigger.** The local learner explicitly downloads the ACR course, restarts offline, and reads formatted French teaching content. Tapping the existing course download action again explicitly updates the saved publication; no automatic update occurs.
- **Expected outcome.** The lesson begins with `monregistre.azurecr.io/api:v1`, explains English technical terms in italics followed by Microsoft French terminology, and includes commented Bash and PowerShell `az acr repository show-tags` examples using a short registry name in a shell variable. Code remains selectable for offline copying, including comments and line 1.
- **Recovery and compatibility.** Existing plain-text downloaded lessons remain readable. An update retains the previous complete content and provenance until the replacement is fetched, validated and saved successfully. Failure leaves the previous copy available offline and keeps the explicit update action available; retry can replace content, version and provenance together. A version 2 replacement missing either closed, nonempty Bash or PowerShell block is rejected; legacy version 1 plain text remains readable.
- **Agreed UI examples.** Explicit first download followed by offline route restart preserves italics, both selectable code blocks, comments and first lines. Starting with an earlier plain-text publication, network, invalid-content and storage update failures retain that publication after restart offline. Retrying successfully replaces its version, provenance and formatted content, available after another offline restart.
- **Boundary.** Preserve identity, selected-language and interruption/retry application regressions. No automatic update, resource provisioning, progress or account behavior is introduced.

## Later practice and review

The first local ACR quiz follows its agreed contract above. The first French offline ACR simulation above is implemented with automated acceptance; physical device acceptance remains separate. The 28 published lesson quizzes follow the reading-gate and validation contract below. Further hands-on practice and any full mock covering official objectives require separate agreed contracts; commercial review limits below apply only to a later commercial release.

- Quizzes provide immediate explanations.
- After three mistakes, require rereading the lesson before retrying. Retrying is free. The first local ACR quiz defines attempt-scoped mistakes and explicit same-lesson reread acknowledgement above; broader mistake-count and reread rules remain unresolved.
- Occasionally offer flashcards with four answer choices. They award XP and are exempt from the dedicated review limit. Timing, frequency, and XP amounts remain unresolved.
- Free learners receive three dedicated review sessions per day. Define what counts as one dedicated review session and the daily reset before implementation.
- Do not conflate free quiz retries or occasional flashcards with the limited dedicated review activity.

## Later progression and payment

Personal-release access is full access to all published content. The following commercial and mastery-gated model is deferred.

- The first 25% of the curriculum is initially available for free. Mastering each available quarter unlocks the next quarter for free: 25% → 50% → 75% → 100% access. Exact mastery criteria remain unresolved.
- A full free learning path must remain available through mastery progression; payment cannot be required to finish the curriculum.
- Payment grants immediate full access and unlimited dedicated reviews. Payment confirmation, entitlement scope, duration, restoration, and offline behavior require agreement before implementation.
- XP rewards are cosmetic. Do not substitute XP spending or an unagreed XP threshold for the mastery-based free path.
- Provide an app-issued mastery badge for LinkedIn. It must be presented as the application's badge, with no claim of Microsoft certification. Award criteria and sharing mechanics remain unresolved.

## Offline study and synchronization

- The personal learner can study offline using current downloaded content without sign-in; accounts are later scope. Do not assume that undownloaded lessons are available offline.
- One course-level save/download icon tap saves all unlocked lessons in the currently selected language only. Individually completed saves remain usable after an interruption; retry saves the remaining lessons. A course-level tick appears only after all unlocked lessons in that selected language have saved successfully. A lesson-level tick signifies that individual lesson is completely saved.
- Provide a dedicated Downloads view alongside Lessons. The authorized sample integration lists persisted synthetic lesson localizations; production listing and persistence still require agreed contracts and tests.
- In the personal release, every published lesson is download-eligible. In a later gated release, download eligibility follows unlocked curriculum access. A learner with 25% access can download only the first unlocked 25%. This access boundary must be covered by agreed observable tests before implementation.
- Synchronize offline learning when connectivity returns, preserving learner progress.
- Synchronization must be idempotent: replaying or retrying the same operation cannot duplicate progress, XP, or dedicated review consumption.
- The personal first slice includes offline content study; synchronization is deferred until an account-based release and requires its own agreed contract.
- Collaboratively define observable behavior for interrupted downloads, interrupted sync, retries, content revisions, account boundaries, conflicting devices, and offline review limits before implementing affected behavior. No merge strategy, quota authority, or offline entitlement policy is selected yet.

### Suppression d’une leçon téléchargée — contrat et exemples convenus

Accord utilisateur : un apprenant local francophone retire depuis « Téléchargements » une seule copie française AI-200 enregistrée, pour libérer de l’espace, y compris hors ligne. La suppression conserve la progression locale et toutes les autres copies. Les quatre exemples sont implémentés et vérifiés en tests comportementaux après démonstration rouge/verte. Suivi : [archive du support convenu](docs/finalized/suppression-lecon-telechargee.md).

1. Annuler la suppression conserve la copie.
2. Supprimer hors ligne retire cette copie durablement, y compris après redémarrage.
3. Un échec de stockage conserve la copie lisible et permet un nouvel essai.
4. Un retéléchargement explicite du cours rend de nouveau disponible la leçon supprimée et conserve la progression locale existante.

## Source freshness and Azure costs

- Verify learning sources weekly against official references.
- Show content version, verification date, and official source links on-device, including for downloaded study content. A content version and a verification date are separate facts.
- Do not imply a successful verification when a check failed. Publication, stale-content handling, and verification ownership must be agreed before implementation.
- When presenting real Azure costs, use regional pricing and currency configuration, include the pricing date, and link the official pricing source. Do not present an undated global price as a current regional cost.
- Pricing lookup/provider, refresh mechanics, regions, currency defaults, assumptions, and any resource-provisioning scope remain unresolved. This requirement does not authorize provisioning paid Azure resources.

## Existing application contracts and original slice proposal

The personal-release use case above defines current delivery scope. Signed-in actor assumptions below describe the original application contracts; the personal adapter supplies full published access without authentication. Proposed bilingual content, completion, and synchronization work below is deferred as specified above.

The bilingual English/French Azure Container Registry slice contains five distinct workflow responsibilities: **Download eligible content**, **List downloads**, **Open a downloaded lesson**, **Record lesson completion**, and **Synchronize pending completions**; the **Open a downloaded lesson** and **Save a course offline** contracts and observable tests below are agreed. The user selected Vitest and authorized implementing the first use case after demonstrating the agreed tests fail for the missing behavior, following AGENTS.md.

### Open a downloaded lesson — agreed contract

- **Actor and goal.** A signed-in AI-200 learner eligible to access the lesson requests a downloaded Azure Container Registry lesson offline in English or French.
- **Preconditions.** Identity and access eligibility are already established. The requested current lesson localization has been downloaded completely. Establishing identity/access and account/session validity are separate concerns whose rules remain open.
- **Trigger.** The learner requests the downloaded lesson in English or French.
- **Expected outcome.** Return the requested localized lesson with its stable lesson identity, content version, verification date, and official source links, available offline. English and French share the same lesson identity. Each localization aims for roughly 250 words of prose, excluding code blocks and comments.
- **Alternate/error path.** A missing or incomplete download indicates that a connection is needed to download the lesson. Precise messages and download recovery behavior remain open.
- **Boundaries.** This pure TypeScript application use case depends only on an application-owned read-only content reader and does not mutate progress. The separately authorized Expo sample integration below supplies its AsyncStorage reader and delegates lesson opening to this use case. Network, storage, authentication, and other infrastructure remain outside domain/application rules; their production contracts remain open. Exact ACR lesson coverage, locale fallback, and content-revision behavior remain open.

### Open a downloaded lesson — agreed tests and setup

- Use Vitest for pure TypeScript application tests, installed as a development dependency with `npm test` invoking `vitest run`. No UI test setup, storage adapter, or additional configuration is needed for this scope.
- With complete English and French downloads under the same stable lesson identity, requesting either locale returns its corresponding content, identity, version, verification date, and official source links. Both fixtures share identity and provenance; their content differs.
- Read the exact requested lesson ID and locale once through an injected read-only downloaded-content reader. Observable tests use a keyed in-memory reader: an unknown lesson ID returns connection-required, and each requested locale returns its own content. They assert results rather than method-call arguments.
- Missing and incomplete downloads each return a connection-required outcome.
- The application boundary has only a read-only content dependency, with no progress writer, network, or authentication dependency. Identity and eligibility are pre-established; opening cannot access progress through this boundary.
- Fixtures contain synthetic short localized text, not agreed ACR teaching content. Word-count conventions, fallback policy, storage failures, and real download/content validation remain open.
- All five agreed tests failed against the explicit not-implemented placeholder before implementation. The pure TypeScript implementation returns complete downloads and indicates connection-required for missing or incomplete downloads. Lesson entities and download value objects use readonly Zod-inferred types; schemas preserve the existing agreed shapes without introducing runtime validation policy.

### Save a course offline — agreed contract and observable tests

- **Actor and goal.** A signed-in learner saves the currently unlocked lessons of one course for offline study in the selected English or French locale.
- **Preconditions.** Sign-in is established externally. An application-owned course-access reader supplies the currently unlocked lesson IDs for the requested course; its adapter decides entitlement. This use case does not calculate fractions, mastery, payment, or eligibility.
- **Trigger.** The learner taps the course save icon. The application boundary receives course ID, selected locale, and explicit access, source, and local-download dependencies. This functional boundary keeps infrastructure outside the use case.
- **Expected outcome.** Save only the supplied unlocked lessons in the selected locale. A completely saved lesson remains openable through the existing opening use case. Return `saved` only after every supplied unlocked lesson is complete; only that outcome permits the course tick.
- **Interruption and retry.** A source result of `undefined` or a local writer result of `false` reports a recoverable interruption, returning `interrupted` without a course tick. Earlier completed saves remain openable offline. Retry skips already complete local lessons and saves the remaining lessons.
- **Agreed executable examples (Vitest).** For both English and French: with eight synthetic course lessons and an access reader supplying the first two (25%), saving succeeds, those two selected localizations open with their full identity and provenance, and all locked lessons and the other locale require a connection. Interruption on the second lesson returns `interrupted`, preserves the first as openable, and leaves the second unavailable. Restoring the second source lesson while removing the first from the source lets retry succeed and both local lessons open. Assertions use keyed in-memory fakes and outcomes, without interaction spies.
- **Boundaries and open edges.** This contract authorizes the application boundary and its agreed tests. The separately agreed synthetic-sample integration below authorizes its scoped UI and AsyncStorage adapter; production infrastructure beyond the agreed personal-release static-content increment remains outside scope. Writer-failure examples, thrown infrastructure errors, an empty unlocked list, concurrent saves, account boundaries, content revisions, and changing entitlements during a save still require collaboration before their affected behavior is implemented. Existing download-reader and lesson shapes are reused; no progress, XP, review, or synchronization dependency is introduced.

### Remaining first-slice contracts — proposed, not agreed

- **Download eligible content.** The Save a course offline application contract and observable tests above are agreed. Production infrastructure adapters and remaining failure handling still require agreement; the scoped persistent synthetic-sample integration is authorized below.
- **List downloads.** The visible download list is a settled requirement. Its production use-case contract and observable tests still require agreement; the dedicated Downloads placement and scoped sample listing below are authorized.
- **Record lesson completion.** Proposed actor: the signed-in eligible learner. Proposed trigger: explicitly marking the lesson complete. Proposed outcome: local completion, retaining one completion for the stable lesson identity across language changes or repeated actions. Completion criteria, input/output contract, and observable tests remain to be agreed.
- **Synchronize pending completions.** Proposed trigger: connectivity returning. Proposed outcome: preserve local completion remotely, retain pending progress after interruptions, and avoid duplicate completion on retries. Its contract, transport, persistence, account boundaries, conflicting-device behavior, and observable tests remain to be agreed. Offline study remains required for the personal slice; synchronization belongs to the later account-based scope.

The original journey proposed ACR coverage of what the registry stores and how tags label images, with both English and French localizations downloaded in advance. These content/download details remain proposals. It also proposed excluding quizzes, dedicated reviews, XP and mastery calculations, and actual Azure resource provisioning from this slice; these boundaries remain proposals for the remaining contracts. Completion qualifies for a streak under the existing rule, but streak calculation, day boundaries, and interruption rules still require agreement.

## Unresolved decisions register

These questions are separate from the settled rules above. Resolve only what the next agreed use case needs, with the user:

- **Technology:** Expo is selected for the mobile scaffold. Mobile platforms, distribution, backend technology, persistence beyond the agreed content storage and local progress AsyncStorage boundary, sync transport, test tools beyond the selected Vitest application tests, hosting, and remaining stack choices are unresolved.
- **Identity:** authentication provider/methods, account lifecycle, offline sign-in/session validity, and account-switch behavior.
- **Commercial terms:** billing provider, price, purchase model, entitlement duration/scope, confirmation, restoration, refunds, and regional billing rules.
- **Learning model:** exact mastery criteria and calculation/evidence, further quiz structures and mistake-count/reread rules beyond the agreed first ACR quiz, subsequent quiz revision migration, review session definition and daily reset.
- **Rewards:** XP amounts and thresholds, cosmetic catalog, flashcard cadence, badge award and LinkedIn sharing mechanics.
- **Habits:** goal completion measurement, time zone/day boundaries, streak interruption rules, remaining reminder scheduling details, and permission-denial experience.
- **Content:** remaining first-slice contracts/tests, ACR lesson coverage, localization process/fallback, word counting, curriculum/theme taxonomy, and later curriculum sequencing.
- **Offline consistency:** download lifecycle, content-version migration, conflict resolution, multi-device reconciliation, daily quota enforcement, pending writes, and offline paid access.
- **Operations and design:** weekly verification process and failure policy, Azure price configuration, privacy/security details, accessibility targets, and original visual direction.

Resolve and document decisions explicitly; do not infer answers from a framework convention, this proposal, or the presence of a requirement.

## Previously authorized Expo persistent sample preview

This section records the earlier preview and storage authorization. The agreed personal-release scope above replaces its visible synthetic curriculum, bilingual UI, and illustrative locked access; historical regression contracts remain preserved.

The user authorized an original Lessons and Downloads visual preview using synthetic bilingual content and illustrative 25% unlocked / locked access states. Lesson opening delegates to the existing application use case and returns connection-required for missing content. Sample metadata does not establish a content publication or freshness policy.

The user selected AsyncStorage (Expo SDK 58 bundled version 2.2.0) for synthetic lesson content and metadata only. The Lessons preview now saves the first two unlocked samples of an explicitly eight-lesson course in the selected locale through the agreed application use case. The six locked samples cannot be saved. English and French saves remain independent. Downloads lists all complete saved sample localizations and opens them through the existing read-only use case; there is no initially preloaded cache. Completed samples survive interrupted saves and application restarts; retry saves the remaining samples. A course tick requires both unlocked samples in the selected locale to be found complete in storage.

Storage uses namespaced per-lesson/per-locale records. Parsed records must satisfy the existing lesson schema, match their requested identity/locale, and contain only the known official preview reference. Invalid records remain unavailable; storage errors are shown with a recoverable retry/refresh path. AsyncStorage is for these public synthetic samples only, not credentials or production learner data. Production authentication, content delivery, access policy, and synchronization remain outside this content-storage authorization. Local progress has the separately agreed AsyncStorage and dependency-injection boundary above; its separately agreed completion contract and tests above define the authorized increment.

The user selected React Native Reusables with Uniwind/Tailwind for shared styling of the existing Expo Lessons/Downloads preview across iOS, Android, and web. This styling migration preserves preview behavior, content, accessibility, native navigation, and splash; it does not authorize additional production behavior.

The agreed personal-release static-content increment above extends this sample authorization. Earlier statements that production delivery/access require agreement do not reopen the explicitly agreed French single-learner scope; remaining production concerns stay open.

## View the AI-200 course and progress — agreed increment

- **Actor, preconditions and trigger.** The French local learner selects « Votre parcours AI-200 » from Leçons. Existing published lesson metadata and local completion storage remain authoritative.
- **Expected outcome.** A dedicated page inside the Leçons tab shows completed/published lesson count at the top, then all published lessons. Completed lessons have a green border, checkmark and accessible completed status. « Retour » restores Leçons.
- **Failure and recovery.** Progress read failure keeps the lesson list accessible, shows a French retry action, and never substitutes a false 0/1 count.
- **Agreed observable examples.** Initial progress is 0/1; downloading alone retains 0/1. Existing explicit « Marquer comme terminée » produces 1/1 and the completed row; offline browser restart retains 1/1. Navigation and restart use browser tests; progress read failure and retry use UI tests.
- **Boundaries.** Preserve existing explicit completion, quiz, downloads and offline recovery contracts. No quiz scoring, reader gates, lesson content or publication changes are included.

**Verified implementation status.** Test-first RED: two UI examples and two browser flows failed on missing progress/status behavior. GREEN: 33 UI tests, 11 application tests, four browser flows and TypeScript passed. Web production export succeeded as browser setup; browser bodies took approximately 7.0 seconds, setup/runner overhead approximately 7.0 seconds. Offline browser restart retained 1/1; progress read retry, green border/checkmark and accessible status passed. Physical native acceptance remains unverified.

## Expand the French ACR lesson — agreed editorial increment

- **Actor, goal and trigger.** The local French learner explicitly updates the downloaded ACR course, then restarts offline to understand an image reference and publish an image from an existing Dockerfile to an existing registry.
- **Content.** Keep `acr-images-tags`, publish version 5, preserve quiz revision 1 and practice. Start with `monregistre.azurecr.io/api:v1`; explain image, registry, repository, tag, digest and ACR’s deployment purpose. Show Azure portal `Services` → `Référentiels` → `api` → `Balises` → `v1`, repository/tag listing, and commented, selectable Bash and PowerShell build/tag/login/push commands using the actual login server. Explain existing tools, permissions and connectivity; no provisioning. Retain provenance and add verified official portal/CLI quickstarts. Roughly 250 prose words is a soft target.
- **Agreed acceptance.** (1) Explicit update then offline restart displays the example, portal path and copy-ready Bash/PowerShell commands. (2) Failed update retains readable downloaded version 4 offline; successful explicit retry preserves identity and displays version 5. Preserve malformed-publication rejection and existing download recovery.
- **Boundaries.** No headings, bold, screenshots, quiz or practice changes. Physical installed-device acceptance remains separate.

**Verified implementation status.** Test-first RED demonstrated the missing portal path and update remaining at version 4. GREEN checks passed with 35 UI tests, 11 application tests, TypeScript, and four browser flows including offline restart and full Bash/PowerShell clipboard round-trips. Web production export succeeded during browser setup. Browser bodies took approximately 6.6 seconds; setup and runner overhead approximately 5.0 seconds. Real stored version 4 remains readable after a failed update; retry supplies version 5 with unchanged identity, quiz and practice. Bash syntax and simulated metadata/build/tag/login failures passed without a subsequent push, after a failing-build reproducer first demonstrated the stale-image risk. No real Azure command ran. PowerShell runtime execution and physical installed-device offline acceptance remain unverified.

## Structure and illustrate the French ACR lesson — agreed version 6 increment

- **Actor, goal and trigger.** The French local learner explicitly updates the downloaded ACR course, then restarts offline to study a clearer lesson with section headings, bold key points and one official Azure portal screenshot.
- **Expected outcome.** Publish version 6 under stable ID `acr-images-tags`, retaining version 5 teaching content, provenance, quiz revision 1, practice and selectable Bash/PowerShell blocks. Include heading « Repérer les étiquettes dans le portail Azure ». Bundle screenshot bytes with the lesson; offline display must not depend on an external image request. French alternative: « Liste des dépôts dans Azure Container Registry, avec le dépôt hello-world ». Caption: « Dans Référentiels, ouvrez un dépôt pour afficher ses étiquettes. Capture : Microsoft Learn. »
- **Compatibility and failure.** Screenshot is optional for earlier stored lessons; version 5 stays readable. Version 6 publication requires a valid screenshot with `alt`, `caption` and `pngBase64`. Failed publication, malformed or absent screenshot, and storage failure preserve downloaded version 5; explicit retry can install valid version 6.
- **Agreed executable examples.** UI tests preserve exact version 5 across network, storage, absent/corrupt screenshot and missing accessible metadata failures, restart offline, then retry valid version 6 and reopen offline. Assert accessible heading, bold key point, French image alternative/caption and selectable commands. Extend existing browser restart/clipboard flow: headings and bundled screenshot decode after restart with publication and external image requests blocked; full Bash/PowerShell clipboard round-trips remain passing.
- **Boundaries and status.** Implemented test-first; automated acceptance passed. No quiz, practice, progress or command semantics changes. Physical installed-device offline acceptance remains separate.

Screenshot source: [Microsoft Docs Azure repository, qs-portal-09.png at commit a19cdbdb87e3cdcefabdb8dda0c7aae078462850](https://github.com/MicrosoftDocs/azure-docs/blob/a19cdbdb87e3cdcefabdb8dda0c7aae078462850/articles/container-registry/media/container-registry-get-started-portal/qs-portal-09.png), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Embedded unchanged; no crop. Original image dimensions: 1306 × 1076.

The single approved screenshot is pinned by SHA-256 of its canonical base64 (160264 ASCII characters): `ff063f4c14bdcd49b93863ecd7fbfe37975e742db5720c1acdb0c24b5eae051c`. Version 6 rejects different bytes, including structurally valid but undecodable PNG mutations. Portable JavaScript hashing uses `@noble/hashes` without browser globals or native modules. Version 6 requires exactly one standalone `[[screenshot]]` paragraph, consumed at the portal illustration position; missing or duplicate markers reject the update. A different screenshot requires an explicit publication and pin update.

**Verified version 6 implementation status.** RED demonstrated missing accessible headings, accepted missing/corrupt screenshot metadata, a CRC-valid PNG with an invalid bit depth, and missing, duplicate or code-fenced screenshot markers. GREEN: 47 UI tests (33.622 seconds), 11 application tests, TypeScript, and four browser flows passed. Browser bodies took approximately 8.0 seconds; export/server setup and runner overhead approximately 8.0 seconds (16.0 seconds total). Browser acceptance downloaded exact version 5, explicitly updated to version 6, restarted Chrome with publication and external image requests blocked, decoded the persisted PNG, and preserved full Bash/PowerShell clipboard round-trips. Failed updates retained exact version 5 through offline restart and valid explicit retry. Web production export and Android/iOS exports succeeded; `@noble/hashes` 2.4.0 uses public ESM entry points with a standard Jest transform allowlist, and native exports emitted no hash-package fallback warning. The 390px reader screenshot was visually inspected. Physical installed-device cold launch offline remains unverified; quiz behavior is unchanged.

## Read then validate the French ACR lesson — agreed replacement contract

- **Actor, preconditions and trigger.** One French local learner opens downloaded `acr-images-tags`, including offline. Existing validations remain intact until a completed quiz result changes them. Every reopening starts a fresh reading gate.
- **Reading gate.** A fixed reader-footer « Quiz » action remains disabled until the learner reaches the end of lesson content. Content fitting entirely in the viewport enables it immediately. Returning from a quiz does not grant another attempt: reopen the lesson and reach the end again. Remove ACR's manual « Marquer comme terminée » action; preserve unrelated lesson completion contracts and legacy lesson readability.
- **Questions.** Show one question at a time in a modal. Selecting one answer locks it immediately and displays correctness plus explanation. « Suivant » opens the next question. No separate answer submission, « Recommencer le quiz » or « J’ai relu la leçon ». A completed or interrupted attempt can only be retried after reopening and reaching the end; it always starts at question one without prefilled answers, including after offline restart.
- **Validation.** Only a finalized result changes progress. At least 50% correct validates the lesson, threshold included. Below 50% invites rereading and clears prior validation. Progress counts completed/published lessons; a validated row has its green border and checkmark. An incomplete attempt leaves prior progress intact. A failed result save preserves previous readable progress and permits retrying the same result safely. While that save is pending, closing or returning from the reader is disabled, including native Back and web Escape; once it settles, the learner can retry or leave.
- **Agreed observable examples.** Long content: fixed action visible but disabled at opening, enabled at content end, disabled again after reopening. Short content: enabled immediately. Selecting first answer immediately shows its explanation, locks choices and leaves other questions hidden; « Suivant » advances. A 2/3 result changes 0/1 to 1/1 with green border/checkmark. A subsequent 1/3 result clears validation to 0/1 and invites rereading. A synthetic two-question reader fixture validates 1/2. Interruption after answers leaves prior progress unchanged; reopen and offline browser restart both start question one empty after a fresh reading gate. Failed passing and failing result writes retain previous progress; retry persists exactly that result. Existing downloaded content, explicit update recovery, practice, keyboard access and clipboard/browser restart checks remain regressions.
- **Execution and boundaries.** Execute with existing Jest UI and Playwright browser tooling test-first. Published quiz content and three-question download validation stay unchanged. Sources follow the separately agreed contract below. Accounts, synchronization, XP, future quiz-revision migration and physical installed-device acceptance remain outside this increment. Status: implemented with automated acceptance; physical installed-device acceptance remains separate.

**Verified reading-gate and quiz-validation status.** Test-first RED: 10 focused UI examples failed on missing reader gate, immediate question behavior and validation; two browser flows failed on missing fixed Quiz action/reader region. Follow-up regressions failed on pending-save exits and Tab traversal before their fixes. GREEN: 11 application tests (217 ms), 47 UI tests (10.588 seconds), TypeScript and diff whitespace checks passed. Five browser flows passed in 17.0 seconds: test bodies approximately 10.0 seconds, web export/server setup and runner overhead approximately 7.0 seconds. Browser checks cover fixed footer geometry, fresh reading gates, question focus, Tab traversal followed by Space/Enter selection, interrupted offline restart, passing then failing course progress, unchanged practice, persisted screenshot decoding and full Bash/PowerShell clipboard round-trips. UI checks cover short-content eligibility, exactly 1/2 validation, prior-progress preservation, failed-result retry and pending-save exit protection. Functional application result recording receives its progress persistence dependency explicitly; local answers are discarded on exit, with one serialized durable progress write per final result. Android and iOS Expo exports passed (bundle times 14.0 and 12.5 seconds respectively). No physical device was connected; installed-device cold launch offline remains unverified. Sources follow the separately agreed contract below.

## Consult downloaded lesson sources — agreed contract

- **Actor, preconditions and trigger.** The French local learner opens a readable downloaded lesson, including legacy content and offline restart.
- **Outcome.** At the bottom, « Sources » starts collapsed on every reopening. Press, Enter and Space toggle it repeatedly with an accessible expanded state. Version, verification date and identity remain visible. Expanding displays only the existing saved official Microsoft URLs, unchanged.
- **Failure and retry.** Keep existing link validation and opening. If Linking.openURL rejects, preserve the open reader and show « Impossible d’ouvrir la source. Vérifiez votre connexion puis réessayez. ». Selecting the same link retries.
- **Agreed observable examples.** UI: collapsed opening, unchanged provenance, expand/collapse, reopening reset, exact saved URLs after offline restart including legacy downloads, rejected opening then successful retry without leaving reader. Browser: keyboard Enter/Space toggle, offline browser restart preserves URLs and resets collapse, and reaching the end with Sources collapsed enables the existing Quiz action.
- **Boundaries.** No content, schema, storage or progress changes. Existing quiz gate, legacy readability and download recovery remain regressions. Physical installed-device acceptance remains separate. Execute test-first using existing Jest UI and Playwright tooling.

**Verified Sources implementation status.** Test-first UI RED failed on the missing collapsed Sources button. Browser RED exposed a missing web expanded state before the accessibility fix. GREEN: 47 UI tests (11.621 seconds), 11 application tests (248 ms), TypeScript and whitespace checks passed. A focused UI rerun after simplifying to the standard aria-expanded prop passed (2.133 seconds), verifying its native accessibility-state mapping. Six browser flows passed in 19.4 seconds: test bodies approximately 12.3 seconds; web production export/server setup and runner overhead approximately 7.1 seconds. The new flow verifies Enter and Space toggling, Chrome restart with the publication endpoint blocked, exact saved URLs and quiz eligibility with Sources collapsed. UI checks preserve legacy version 1/4 URLs through offline restart and cover link failure/retry plus reopening reset. Android and iOS production exports passed (bundle times 14.2 and 23.9 seconds). No content, persistence or progress contracts changed. Physical installed-device cold launch offline remains unverified.

### Publication du parcours français complet — accord utilisateur du 2026-11-29

L’utilisateur accepte le parcours proposé avec « quiz par leçon plutôt ». Acteur : apprenant local francophone sans compte ; objectif : étudier les 27 objectifs du guide AI-200 dans leur ordre officiel. Précondition : aucun téléchargement implicite. Déclencheur : téléchargement explicite du cours connecté, puis ouverture après redémarrage hors ligne.

Publier 28 leçons : ACR existante, complément C1, C2–C7, D1–D12, I1–I4, S1–S4. Conserver les identités des brouillons et mapper les 27 objectifs au contenu publié. Chaque nouvelle leçon contient trois questions à choix unique avec explications françaises et reprend le contrat ACR actuel : fin de lecture exigée à chaque ouverture, reprise/réessai à question un sans réponses, validation à au moins 50 %, résultat inférieur retirant la validation, sauvegarde échouée préservant l’état précédent avec réessai. Aucun nouvel exercice pratique. Quiz, exercice et anciennes versions ACR préservés.

Les cinq exemples proposés sont acceptés : (1) stockage neuf hors ligne : connexion requise, aucun contenu préchargé ni complétion ; (2) téléchargement puis redémarrage hors ligne : chacune des 28 leçons lisible, dans l’ordre officiel, avec contenu français, identité, version, date et sources persistés ; (3) interruption après sauvegardes partielles : ACR, progression et contenus complets préservés, reprise sans doublon ; (4) progression calculée sur 28 leçons publiées, téléchargement sans nouvelle complétion, nouvelles validations selon quiz ; (5) échec de téléchargement/mise à jour préserve contenu et validations, erreur française récupérable et nouvel essai. Sources invalides et identités dupliquées ne doivent pas remplacer une publication valide.

Exécuter ces exemples avec Jest UI et Playwright existants avant implémentation. Le navigateur vérifie aussi un bloc de code nouveau hors Bash et son quiz après redémarrage. La couverture éditoriale publiée est enregistrée ci-dessous et dans docs/UC_TO_DO.md ; aucun compte, synchronisation, examen blanc ou provisionnement Azure. Acceptation physique native distincte.

**État vérifié du parcours complet.** Implémenté test-first : 28 leçons publiées dans `public/courses/ai-200.fr.json`, reliées aux 27 objectifs par `src/components/learning/ai-200-catalog.json`, avec 81 nouvelles questions expliquées. L’objet ACR existant (contenu, quiz et exercice) est inchangé. Le téléchargement initial conserve les copies complètes, reprend les éléments manquants après interruption et n’ajoute aucune validation ; une mise à jour explicite du cours complet peut renouveler les copies après validation.

RED : cinq exemples UI ont échoué sur le catalogue manquant et la reprise partielle (2,586 s) ; nouvel exemple navigateur : 28 leçons attendues contre une reçue (336 ms). GREEN : 11 tests application, 52 tests UI (24,979 s), TypeScript. Les six parcours navigateur antérieurs ont passé le premier passage complet ; le nouveau parcours ciblé a passé avec code hors Bash, quiz, redémarrage hors ligne et reprise à la première question vide (3,5 s de corps, 9,3 s au total). Passage navigateur complet final : 7/7 réussis, 20,8 s au total, environ 15,9 s de corps de tests et 4,9 s d’export web/démarrage serveur et surcharge du lanceur. Exports Expo Android et iOS réussis (compilation des bundles : 18,2 s et 29,7 s). Les tests UI ouvrent les 28 publications après redémarrage simulé hors ligne, contrôlent code, provenance, quiz et absence de fausse complétion ; ils vérifient les sauvegardes partielles, les anciennes versions ACR et le rejet des sources externes/identités dupliquées.

Ces preuves établissent la publication éditoriale et les parcours automatisés locaux, sans attester une préparation suffisante à l’examen. Lors de ces vérifications automatisées, aucun appareil physique n’était connecté et aucun exemple Azure réel n’a été exécuté. Le démarrage à froid hors ligne de l’application installée est désormais accepté sur déclaration utilisateur ci-dessus ; la validation en environnement Azure reste ouverte. Aucun déploiement distant du contenu n’est établi par ces vérifications.

### Improve the App Configuration quiz — agreed scenario and publication

- **Actor, goal and trigger.** The local French learner opens the downloaded `app-configuration-parametres` lesson, reaches its end and answers its quiz, including offline. The first question must distinguish a nonsecret result-count setting in Azure App Configuration from an API key in Key Vault.
- **Expected outcome.** The correct answer assigns the nonsecret result count to App Configuration and the API key to Key Vault. Immediate explanation states why: configuration settings and confidential credentials serve different purposes; the secret stays in the vault. Preserve the other two questions, reading gate, retry behavior and validation threshold of at least 50%.
- **Agreed observable tests.** After explicit download and offline reopening, the lesson remains readable and its quiz available after reading. Answering the scenario with the correct service assignment shows correctness and an explanation of that distinction. Existing quiz and offline-download contracts remain regressions.
- **Agreed publication boundary.** Publish App Configuration content version 2 and quiz revision 2. Existing version 1 downloads remain readable until explicit course update. Failed updates preserve the prior readable copy and permit retry; successful explicit update delivers version 2 for offline reopening. Existing lesson validation remains unchanged by the update. Preserve other questions, reading gates and retry/score behavior; broader future quiz-revision migration remains unresolved.
- **Actual progress.** Implemented test-first after recording publication identifiers 2/2 and preserved validation. RED: both new UI examples failed on missing scenario and version 2 (4.417 s). GREEN: 2 focused examples (4.902 s after review strengthened the complete legacy-question preservation checks), all 78 UI tests (27.311 s), 11 application tests, TypeScript and Android/iOS/web exports passed. Explicit download/offline reopening and failed/successful updates are checked with persisted in-memory storage. No physical-device or remote-deployment verification performed for this editorial update.

### French offline AI-200 mock — agreed use case and tests

- **Actor, preconditions and trigger.** One local French learner without an account opens « Examen blanc » from the AI-200 course, including offline. Eight new original single-choice questions, two per official domain; equal sampling illustrates practice, not official weighting, full coverage, exam equivalence or readiness.
- **Start and duration.** Choose « Commencer sans chrono » or « Commencer avec chrono ». Before timed start show « Le chronomètre continue même si vous fermez l’application. ». Timed mode persists an absolute device-clock deadline 12 minutes after start; closing the app consumes time. Device clock changes affect remaining time; no trusted-clock or tamper protection is claimed. Untimed mode has no deadline and only manual submission finalizes it.
- **Answers and result.** All eight question groups are available in a scrollable exam; one editable choice per group, blanks allowed. Persist accepted answers using AsyncStorage through an injected application-owned persistence interface. Restart restores accepted answers and original deadline. « Terminer l’examen » or timed expiry finalizes once, including expiry discovered after restart. Correct/8, blanks incorrect; show corrections/explanations only in final result. No pass gate and no changes to lesson validation, quiz scores, progress, XP or review consumption.
- **Failure and recovery.** Failed start, answer or final-result saves preserve the last persisted state and show a French recoverable alert with « Réessayer ». Timed expiry locks edits even if final save fails; retry persists the single final result. No success claim before persistence. Untimed restart never introduces expiry.
- **Agreed observable examples.** Start at 10:00 gives 10:12 deadline; restart at 10:05 keeps accepted answers and seven minutes. Restart at 10:13 finalizes once. Five correct, two incorrect, one blank yields 5/8 on manual submission or expiry; repeated submission keeps one result. Untimed restart after more than 12 minutes retains an editable attempt until submission. Rejected writes retain previous accepted answers/result, permit retry, and expiry prevents further edits while retrying finalization.
- **Checks and boundaries.** Existing Jest UI examples cover start choices, scoring, persistence, failure/retry and idempotence. One fast Playwright course-entry/offline/browser-restart flow uses deterministic device time to verify retained answers and deadline, then expiry. RED was demonstrated before production implementation. Physical installed-device mock acceptance remains unchecked. The full 40-question/60-minute option was unresolved at this short-mock increment; see the separately agreed full-mock contract in PRODUCT_RULES.md; no accounts, sync, Azure provisioning or official certification claim.
- **Status.** Implemented test-first; automated acceptance passed. Choose timed or untimed mode before starting; the timed countdown continues while closed through the saved device-clock deadline. Final results show score/corrections, with recoverable save retry. Physical installed-device mock acceptance remains unchecked; the earlier cold-launch acceptance stays based on the user's report.

**Verified mock implementation status.** RED: all eight initial Jest examples failed on the missing entry (3.091 seconds); the browser flow failed on that entry after web export. An additional regression failed on returning during a pending write before its fix. GREEN: 11 application tests, 61 UI tests including nine mock examples (23.753 seconds), TypeScript, and Expo Android/iOS/web exports passed. Final browser suite: 8/8 passed; approximately 18.5 seconds of test bodies and 5.7 seconds of export/server setup plus runner overhead (24.2 seconds command wall time; Playwright reported 23.6 seconds). The mock flow took 1.9 seconds and covered offline restart, retained answers/deadline and expiry. The full 40-question option was open at this verification; its later agreement and checks are recorded separately below.

### Full French offline mock — implemented, automated acceptance passed

- **Agreement.** With « oui top fait ça », the user accepts in principle a full exam for the local French learner without an account: 40 original single-choice questions covering all 27 AI-200 objectives, an optional 60-minute timer, offline resumption and corrections after finalization.
- **Format coexistence.** The user explicitly selected keeping both the existing short mock and the full mock, with independent attempts. Preserve the agreed eight-question/12-minute short mock contract above.
- **Agreed coverage.** The 40 original French single-choice questions cover all 27 objectives, with domain counts 10/12/9/9.
- **Agreed observable examples.** Timed start at 10:00 sets an 11:00 deadline; offline restart at 10:15 restores saved answers and 45 minutes remaining, then expiry finalizes once. Untimed mode finalizes only on manual submission. Thirty correct, five incorrect and five blank answers yield 30/40; corrections appear only after finalization. A failed save preserves the last persisted state and offers retry. Neither format changes lesson progress. Both formats retain independent attempts, including preservation of an existing legacy short attempt.
- **Status and boundaries.** Implemented test-first with existing Jest UI and Playwright tooling; automated acceptance passed. The legacy short-attempt storage key is preserved; the full format has its own independent local attempt. The question bank avoids predictable correct-choice positions. No official exam equivalence or readiness claim. Physical-device checks remain with the user; no physical-device acceptance is claimed.
- **Verified checks.** RED: eight new Jest examples failed on the missing full-format entry while nine legacy mock examples passed (5.395 seconds); the Playwright missing-entry assertion failed (5.9 seconds of test body). Final GREEN: 11 Vitest application tests, 69 Jest UI tests (33.364 seconds), nine browser flows (29.9 seconds total; approximately 22.8 seconds of test bodies and 7.1 seconds of web export/server setup plus runner overhead; full-mock flow 2.3 seconds), TypeScript and whitespace checks passed. Web production export passed during Playwright setup; Android and iOS production exports passed with bundle times of 17.629 and 27.954 seconds respectively. Sol review found no blockers.
