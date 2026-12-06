# beCertified

A mobile learning product combining short lessons, practice, mastery progression, and cosmetic rewards. The initial personal release prepares one local learner for AI-200 in French, without an account and with full access to published content. English and account-based features are later scope. Reusable curricula and themes will also support culture générale and French lycée seconde, première, and terminale.

The architecture must use reusable domain-driven design (DDD) use cases and interfaces with dependency inversion. Expo is selected for the mobile scaffold; platform, provider, and remaining implementation decisions are unresolved.

## Read first

- [AGENTS.md](AGENTS.md): mandatory collaboration and development workflow.
- [PRODUCT_RULES.md](PRODUCT_RULES.md): authoritative product requirements, proposed first slice, and unresolved decisions.

## Current stage

The Expo Lessons/Downloads app implements downloaded-lesson opening and course saving, including persistent local content and interrupted-download retry. Existing bilingual synthetic application tests remain regression coverage.

The personal release publishes 28 French lessons mapped to all 27 AI-200 guide objectives, including Azure Container Registry images and tags. Download is explicit; a fresh offline open requires a connection. After download and an offline restart, the lesson must retain its identity, version, verification date, and Microsoft source URL. The agreed automated examples pass; a fully disconnected cold launch on an installed device is validated from the user’s successful test report. Local progress, per-lesson quizzes, the ACR simulation, and the French offline mock follow the implemented contracts in PRODUCT_RULES.md; additional hands-on practice requires collaboration. Accounts, synchronization, and monetization remain deferred. French/English selection and English content were subsequently implemented under the later agreement in PRODUCT_RULES.md.

Every behavior change starts with a collaboratively agreed use case, followed by collaboratively agreed tests, before implementation. This applies to the first slice and every subsequent change.

## Run locally

Use pnpm 12.6.0 (see `packageManager` in `package.json`). Install dependencies with `pnpm install --frozen-lockfile`, then start the development server with `pnpm start`. Open the app through Expo, or run `pnpm web` for the browser. Follow the [official Expo setup guide](https://docs.expo.dev/get-started/create-a-project/) for device and emulator setup.

`pnpm dev` starts Expo Go on the local network (Expo LAN default). Phone and computer must share a reachable LAN. Keep Metro running; open `http://<advertised-host>:<port>/status` in the phone browser and expect `packager-status:running`. A successful computer check does not prove phone reachability. If the LAN is isolated, try the native Expo tunnel with `pnpm dev --tunnel`; do not combine `--lan` and `--tunnel`. Tunnel setup requires network access.

Run `pnpm test` for application tests, `pnpm test:ui` for React Native UI tests, and `pnpm test:browser` for the course navigation and download/restart/copy-paste flows at 390px. Browser tests require installed Google Chrome (`pnpm exec playwright install chrome` if needed); they export the web app once, start a temporary server on an available port, and close the server and isolated browser sessions afterward.

`pnpm lint` checks code with oxlint. `pnpm format` formats files with Prettier; `pnpm format:check` checks formatting. Existing files have formatting differences; `format:check` currently reports 79 files. Formatting is opt-in to avoid an unrelated repository-wide rewrite. Dependency installation configures Husky automatically; every Git push runs application tests, UI tests, and lint, stopping on failure. `pnpm build` exports Android, iOS, and web.

For actual Android glyph rendering, start the app at the top of **Leçons** on a test emulator, then run `ANDROID_SERIAL=emulator-5554 node --test tests/native-cedilla.acceptance.mjs` (adjust the emulator serial). This test requires `adb`, rejects physical devices, checks 360dp and 390dp using raw screenshot pixels and the title’s native bounds, and restores display size and density afterward. It requires at least 4dp below the title’s lowest ink pixel; it does not compare the full glyph shape or verify iOS rendering.

Expo serves the static French course from `public/courses/ai-200.fr.json` at `/courses/ai-200.fr.json`. Web uses the current origin; native development uses the Expo development server host and port. A physical device must reach that server over the local network. No separate content server is needed.

For an installed native build, set `EXPO_PUBLIC_CONTENT_ORIGIN=https://your-host.example` before building. This HTTPS host must serve `/courses/ai-200.fr.json`, for example from a deployed Expo web export (`pnpm exec expo export --platform web`). The override requires HTTPS; local native development resolves its HTTP development origin automatically.

In **Leçons**, explicitly download the course while connected. Then restart offline and open it from **Téléchargements**. Downloaded content persists locally; a fresh installation has no downloaded lesson. Expo development still needs its JavaScript bundle available, and the user has confirmed a successful fully disconnected cold launch of the installed app.

## Tooling verification — 2026-11-30

pnpm migration verified with frozen offline installation, 11 application tests, 119 UI tests, TypeScript, oxlint, and Android/iOS/web exports. Husky hook installation was verified; four isolated checks confirmed command order and rejection at each failed stage, without pushing. Explicit Jest dependencies preserve matcher typing under pnpm. Browser/device checks were not repeated for this tooling change. Formatting differences remain as documented above. Next step: use pnpm for local development and subsequent pushes.

## Personal Android APK and course hosting

The `Publish course content` workflow publishes only `public/courses` to GitHub Pages. Enable **Settings → Pages → Source → GitHub Actions** in `nboyet/beCertificated`, then run the workflow on `main`. Verify `https://nboyet.github.io/beCertificated/courses/ai-200.fr.json` and the English publication respond successfully before building. Course JSON is public; no learner progress or credentials are published. This workflow replaces the Pages site for this repository.

The `preview` EAS build profile produces an internally distributed Android APK and embeds `https://nboyet.github.io/beCertificated/` as `EXPO_PUBLIC_CONTENT_ORIGIN`. HTTPS content bases can include a project path. Existing root-host and native development URLs continue to work.

The user-approved durable Android application identifier is `fr.becertified.app`, configured in `app.json`. Before the first build, sign into the intended Expo account and link or create its EAS project; those account choices remain open. With EAS CLI available, run `eas build:configure` if needed, review generated configuration, then `eas build --platform android --profile preview`. EAS manages Android signing credentials; retain access to the project and signing key for future updates. Download and install the resulting APK, then explicitly download the course in the app. No store publication is required.

Preparation checks are local only; GitHub Pages deployment, remote EAS build, installation, and physical-device behavior remain unverified.

`pnpm release patch` (or `minor` / `major`) uses release-it to update `package.json` and `app.json` → `expo.version` together, then commit, tag, and push after confirmation. It never publishes to npm. Start from a clean working tree. Preview locally without writing files or contacting Git remotes: `pnpm release patch --dry-run --ci --no-git --no-github --no-gitlab`.

EAS stores Android `versionCode` remotely and increments it automatically for each `preview` Android build; release-it manages only the user-visible version. The next `eas build --platform android --profile preview` initializes remote versioning if needed and produces the next APK. No remote build runs as part of `pnpm release`.
