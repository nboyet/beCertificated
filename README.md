# beCertified

A mobile learning product combining short lessons, practice, mastery progression, and cosmetic rewards. The initial personal release prepares one local learner for AI-200 in French, without an account and with full access to published content. English and account-based features are later scope. Reusable curricula and themes will also support culture générale and French lycée seconde, première, and terminale.

The architecture must use reusable domain-driven design (DDD) use cases and interfaces with dependency inversion. Expo is selected for the mobile scaffold; platform, provider, and remaining implementation decisions are unresolved.

## Read first

- [AGENTS.md](AGENTS.md): mandatory collaboration and development workflow.
- [PRODUCT_RULES.md](PRODUCT_RULES.md): authoritative product requirements, proposed first slice, and unresolved decisions.

## Current stage

The Expo Lessons/Downloads app implements downloaded-lesson opening and course saving, including persistent local content and interrupted-download retry. Existing bilingual synthetic application tests remain regression coverage.

The personal release presents one real French Azure Container Registry lesson about images and tags. Download is explicit; a fresh offline open requires a connection. After download and an offline restart, the lesson must retain its identity, version, verification date, and Microsoft source URL. The agreed automated examples pass; a fully disconnected cold launch on an installed device is validated from the user’s successful test report. Local progress, quizzes, hands-on practice, and a timed mock covering official objectives require further contracts; accounts, synchronization, monetization, and English delivery are deferred.

Every behavior change starts with a collaboratively agreed use case, followed by collaboratively agreed tests, before implementation. This applies to the first slice and every subsequent change.

## Run locally

Use pnpm 12.6.0 (see `packageManager` in `package.json`). Install dependencies with `pnpm install --frozen-lockfile`, then start the development server with `pnpm start`. Open the app through Expo, or run `pnpm web` for the browser. Follow the [official Expo setup guide](https://docs.expo.dev/get-started/create-a-project/) for device and emulator setup.

Run `pnpm test` for application tests, `pnpm test:ui` for React Native UI tests, and `pnpm test:browser` for the course navigation and download/restart/copy-paste flows at 390px. Browser tests require installed Google Chrome (`pnpm exec playwright install chrome` if needed); they export the web app once, start a temporary server on an available port, and close the server and isolated browser sessions afterward.

`pnpm lint` checks code with oxlint. `pnpm format` formats files with Prettier; `pnpm format:check` checks formatting. Existing files have formatting differences; `format:check` currently reports 79 files. Formatting is opt-in to avoid an unrelated repository-wide rewrite. Dependency installation configures Husky automatically; every Git push runs application tests, UI tests, and lint, stopping on failure. `pnpm build` exports Android, iOS, and web.

For actual Android glyph rendering, start the app at the top of **Leçons** on a test emulator, then run `ANDROID_SERIAL=emulator-5554 node --test tests/native-cedilla.acceptance.mjs` (adjust the emulator serial). This test requires `adb`, rejects physical devices, checks 360dp and 390dp using raw screenshot pixels and the title’s native bounds, and restores display size and density afterward. It requires at least 4dp below the title’s lowest ink pixel; it does not compare the full glyph shape or verify iOS rendering.

Expo serves the static French course from `public/courses/ai-200.fr.json` at `/courses/ai-200.fr.json`. Web uses the current origin; native development uses the Expo development server host and port. A physical device must reach that server over the local network. No separate content server is needed.

For an installed native build, set `EXPO_PUBLIC_CONTENT_ORIGIN=https://your-host.example` before building. This HTTPS host must serve `/courses/ai-200.fr.json`, for example from a deployed Expo web export (`pnpm exec expo export --platform web`). The override requires HTTPS; local native development resolves its HTTP development origin automatically.

In **Leçons**, explicitly download the course while connected. Then restart offline and open it from **Téléchargements**. Downloaded content persists locally; a fresh installation has no downloaded lesson. Expo development still needs its JavaScript bundle available, and the user has confirmed a successful fully disconnected cold launch of the installed app.

## Tooling verification — 2026-11-30

pnpm migration verified with frozen offline installation, 11 application tests, 119 UI tests, TypeScript, oxlint, and Android/iOS/web exports. Husky hook installation was verified; four isolated checks confirmed command order and rejection at each failed stage, without pushing. Explicit Jest dependencies preserve matcher typing under pnpm. Browser/device checks were not repeated for this tooling change. Formatting differences remain as documented above. Next step: use pnpm for local development and subsequent pushes.
