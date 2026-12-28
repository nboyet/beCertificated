# Working agreement

[PRODUCT_RULES.md](PRODUCT_RULES.md) is the authoritative product specification; this file is the workflow. Explicit user instructions take precedence. Surface conflicts and ask instead of silently changing requirements.

## Read as little as possible

- Answer from context first. Otherwise search (`grep -n`), then read only the matching lines. Stop as soon as the question is answered.
- Never read these whole; list headings with `grep -n '^#' <file>`, then read the one relevant section: `PRODUCT_RULES.md` (120 KB), `DESIGN.md`, `docs/*.md`.
- Before changing behavior, read the PRODUCT_RULES.md section(s) covering it, plus `Unresolved decisions register`. A question or a non-behavior change does not require the specification.
- `docs/UC_TO_DO.md` indexes the use cases: open it only for backlog or next-step questions. `docs/historique-sessions.md` is an archive: only for questions about history.
- Skip `node_modules/`, `dist/`, `.expo/`, `test-results/`, `pnpm-lock.yaml`. Do not re-read a file already in context.
- Run the targeted test first and the full suites once at the end; keep only failures and totals from the output.

## Use-case first, test-first, for every behavior change

Includes fixes and refactors that change behavior.

1. Write the use case with the user: actor, goal, preconditions, trigger, outcome, alternate/error paths, boundaries. Keep unsettled details explicitly open.
2. Agree the tests with the user: observable examples, expected results, failures, including offline and synchronization where applicable. An agent-authored test list does not replace this collaboration.
3. Resolve with the user only the decisions this use case needs, and record them in PRODUCT_RULES.md. Make the tests executable and show them failing for the intended missing behavior before implementing. Agree technology and setup scope before creating any test environment.
4. Implement the smallest change that passes. Refactor only while tests stay green.
5. Report changed paths, checks and results, and unresolved limitations.

Never implement first and add tests afterward. If the use case or tests are not agreed, continue the collaboration. Unresolved decisions are not permission to choose: do not invent product policy or select a framework.

The user prefers automated tests, especially unit tests, and does physical-device testing personally: never request or schedule it, and never claim device acceptance.

## Architecture and conventions

- Domain rules and use cases stay reusable across mobile interfaces and curricula. Interfaces live at the domain/application boundary; infrastructure and UI depend inward. Framework, storage, network, authentication, notifications and billing stay outside domain rules. No new framework or implementation structure without agreement.
- Preserve validation, error handling, accessibility, privacy and security. Offline operations and retried synchronization must not duplicate progress, XP or review consumption.
- Preserve the implemented **Open a downloaded lesson** and **Save a course offline** contracts, their bilingual regression examples, and persistent-download recovery.
- One primary responsibility per `.use-case.ts` file. Functional style is welcome, no base classes: explain the choice and pass dependencies explicitly. Entities in `entities/`, value objects in `value-objects/`, as readonly Zod-inferred types; runtime validation policy remains open. Reader interfaces and result types stay at the application boundary.
- Tests: ZOMBIES as relevant, observable outputs, keyed in-memory fakes. Never interaction assertions such as `toHaveBeenCalledWith`.
- End-to-end tests: fast, complete user flows, only for what needs a real browser or device (navigation, persistence across restart, rendering, clipboard). Do not repeat application or component cases. Report setup time separately from execution time.

## End of session

- Every final response states the next steps.
- If decisions, progress or outstanding work changed, update the relevant use-case document in `docs/` briefly; move finalized items to `docs/finalized/` and keep links from the index. Never invent decisions or mark unverified work complete.
- Never add session logs to this file: it is loaded into every conversation.
