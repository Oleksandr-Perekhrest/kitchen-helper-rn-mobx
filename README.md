# Cookalong

[![CI](https://github.com/Oleksandr-Perekhrest/kitchen-helper-rn-mobx/actions/workflows/ci.yml/badge.svg)](https://github.com/Oleksandr-Perekhrest/kitchen-helper-rn-mobx/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/Oleksandr-Perekhrest/kitchen-helper-rn-mobx)](https://github.com/Oleksandr-Perekhrest/kitchen-helper-rn-mobx/releases/latest) [![License: MIT](https://img.shields.io/github/license/Oleksandr-Perekhrest/kitchen-helper-rn-mobx)](LICENSE)

Cookalong ("Готуємо" in Ukrainian) is a kitchen helper for Android and iOS built with bare React Native (no Expo framework). It walks you through a recipe step by step with large controls while your hands are busy, keeps the screen on, and runs several timers that notify you even when the app is in the background. English and Ukrainian, all data stays on the device.

## Demo

- **Android APK:** [latest release](https://github.com/Oleksandr-Perekhrest/kitchen-helper-rn-mobx/releases/latest) (asset `cookalong-<tag>.apk`, built by `.github/workflows/release.yml`)
- **iOS:** not distributed; build from source (see [Local development](#local-development))
- **Storybook** (design system, web): https://kitchen-helper-rn-mobx.vercel.app

https://github.com/user-attachments/assets/ba2b9022-4014-4411-a06a-063f922ba318

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-recipes.jpg" width="200"><br>Recipe list</td>
    <td align="center"><img src="docs/screenshots/02-recipe.jpg" width="200"><br>Recipe detail</td>
    <td align="center"><img src="docs/screenshots/03-wizard.png" width="200"><br>Recipe wizard</td>
    <td align="center"><img src="docs/screenshots/04-cooking.png" width="200"><br>Cooking mode</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/05-timers.png" width="200"><br>Timers</td>
    <td align="center"><img src="docs/screenshots/06-settings.png" width="200"><br>Settings</td>
    <td align="center"><img src="docs/screenshots/07-recipes-dark.jpg" width="200"><br>Recipe list (dark)</td>
    <td align="center"><img src="docs/screenshots/08-cooking-dark.jpg" width="200"><br>Cooking mode (dark)</td>
  </tr>
</table>

## Features

- Recipe list with text search, tag filter, and favorites
- Recipe screen with servings scaling that keeps fractions exact (e.g. 1.5 eggs)
- 4-step recipe wizard (basics, ingredients, steps, review) with a product cloud that links ingredients to steps, and draft autosave
- Photo from camera or gallery
- Cooking mode with large step navigation and keep-awake
- Multiple typed timers at once (boil, fry, stew, bake, other), background notifications, and an ongoing countdown notification on Android
- Continue cooking where you left off
- Light and dark theme; English and Ukrainian (follows the system default, switchable in settings)

## Tech stack

| Area          | Choice                                               | Version                                      | Why                                                                                                                                              |
| ------------- | ---------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework     | React Native (bare, New Architecture), TypeScript    | 0.88.1                                       | Native libraries integrated directly; the setup used in commercial RN work                                                                       |
| Navigation    | React Navigation native stack                        | 7.5.1                                        | Standard, native transitions                                                                                                                     |
| State         | MobX + mobx-react-lite                               | 7.1.4 / 5.1.1                                | Observable stores, fine-grained re-renders                                                                                                       |
| Storage       | react-native-mmkv                                    | 4.3.2                                        | Fast synchronous storage; photos are files in the app folder (react-native-file-access 4.0.4), only paths are stored                             |
| Forms         | React Hook Form + zod                                | 7.91.0 / 4.6.7                               | Wizard validation per step; the same zod schemas validate persisted data                                                                         |
| Notifications | react-native-notify-kit                              | 10.10.0                                      | Maintained fork of Notifee (archived) with the same API                                                                                          |
| Photos        | react-native-image-picker                            | 8.3.0                                        | Camera and gallery without a separate permissions library                                                                                        |
| Keep-awake    | expo-keep-awake (Expo Modules only, no Expo CLI)     | 58.0.4                                       | Screen stays on during cooking                                                                                                                   |
| i18n          | i18next + react-i18next + react-native-localize      | 26.7.1 / 17.1.11 / 3.7.2                     | System language by default with an in-app switch; typed translation keys; all four Ukrainian plural forms                                        |
| UI docs       | Storybook (web only, react-native-web) on Vercel     | 10.6.7                                       | Components in isolation with a public link for reviewers; on-device Storybook was rejected (five native dependencies to duplicate the web build) |
| Tests         | Jest + React Native Testing Library; Maestro for E2E | Jest 29.7.0, RNTL 14.1.0, Maestro CLI 2.10.0 | Behavior tests for critical modules only; Maestro drives the release build through the accessibility tree                                        |

## Architecture

```mermaid
flowchart TD
    Nav["React Navigation (native stack)"] --> Screens
    Screens["RecipeListScreen · RecipeScreen · RecipeFormScreen<br/>CookingModeScreen · TimersScreen · SettingsScreen"] --> Stores

    subgraph Stores["MobX stores"]
        SettingsStore
        RecipesStore
        DraftStore
        TimersStore
        CookingSessionsStore
        SnackbarStore
    end

    Stores -->|"MobX reaction → { version, data } envelope"| MMKV["react-native-mmkv"]
    MMKV -->|"JSON.parse + zod validation on read"| Stores

    TimersStore -->|schedule| Notif["src/notifications (TimerNotifier)"]
    Notif --> NotifKit["react-native-notify-kit"]
    NotifKit --> OS["OS scheduled notifications (Android · iOS)"]

    RecipesStore & DraftStore -->|"photoFile path"| Files["app file storage (react-native-file-access)"]
```

A running timer stores only an absolute `endsAt` timestamp; a paused one stores `remainingMs` instead (`src/domain/timer.ts`). Remaining time is always computed from the clock, never counted down by a JS interval, so a timer stays correct after the app is killed and restarted. The same `endsAt` is handed to react-native-notify-kit as a timestamp trigger, so the OS delivers the notification even when the app is not running.

## Key decisions

- **Own persistence instead of a library.** A MobX `reaction` writes a versioned `{ version, data }` envelope to MMKV on every state change (`src/stores/persist.ts`). On read, zod validates the payload; invalid records are dropped rather than rejecting the whole store.
- **Timers from timestamps, not countdowns.** A running timer stores an absolute `endsAt` timestamp; a paused one stores `remainingMs` instead (`src/domain/timer.ts`). Remaining time is always computed from the clock, so timers survive app kills and restarts. Start, pause, ±1 min, and Stop each reschedule or cancel the paired OS notification.
- **Notifications behind one module.** Stores depend on a `TimerNotifier` interface (`src/notifications/types.ts`) and never import react-native-notify-kit directly. Tests inject a fake notifier.
- **Photos are files, not blobs.** A selected photo is copied into the app's own folder; only the path is stored. Deleting a recipe deletes its photo file and prunes its associated timers.
- **Demo recipes seeded once in the launch language.** On first launch, demo recipes are generated in the resolved app language and stored as ordinary user data (`src/stores/RootStore.ts`). They are not re-translated when the user switches language later.
- **Expo Modules without the Expo CLI.** Only expo-keep-awake is consumed through the Expo Modules SDK. No `expo start`, no Expo build toolchain. Adding it raised the iOS minimum deployment target to 16.4 (set in `ios/Cookalong.xcodeproj/project.pbxproj`).

## Tests

### Unit and integration

Only critical modules are unit-tested by design: servings scaling, timers and their restore after app restart, recipe zod schemas, MobX ↔ MMKV persistence, language resolution, and key UI flows of cooking mode and the recipe wizard. Tests focus on behavior over implementation; there are no snapshot tests. The suite has 517 tests across 42 suites.

```sh
pnpm test
```

Jest + React Native Testing Library. Tests live in `__tests__/`.

### E2E — Maestro

Five Maestro flows live in `e2e/`:

- **smoke.yaml** — recipe list is visible and shows demo data on a clean launch
- **browse-recipe.yaml** — open a recipe, add to favorites, verify the favorite survives a restart
- **cooking-mode.yaml** — step timer starts counting, progress survives an app restart
- **create-recipe.yaml** — 4-step wizard creates a recipe that persists and shows in the list
- **scale-servings.yaml** — serving stepper scales ingredient amounts without rounding

#### Running locally on iOS

Flows are written in English, so run them on a dedicated English-language simulator. Create one:

```sh
# List available runtimes — note the identifier for your iOS version
xcrun simctl list runtimes

# Create the simulator (replace the runtime identifier with one from the list above)
UDID=$(xcrun simctl create "Cookalong E2E" "iPhone 17 Pro" "com.apple.CoreSimulator.SimRuntime.iOS-26-5")

# Boot, set English locale, and reboot so the locale takes effect
xcrun simctl boot "$UDID"
xcrun simctl spawn "$UDID" defaults write -g AppleLanguages -array en-US
xcrun simctl spawn "$UDID" defaults write -g AppleLocale -string en_US
xcrun simctl shutdown "$UDID"
xcrun simctl boot "$UDID"
```

Install a **release** build (the debug LogBox banner can cover buttons):

```sh
pnpm ios --mode Release --udid "$UDID"
```

Run all flows:

```sh
maestro --device "$UDID" test e2e/
```

#### CI — E2E Android

The **E2E Android** job runs after the Android build on an API 35 emulator (Pixel 6 profile). The Pixel Launcher is disabled at the start of the run to prevent its ANR dialog from covering the app. It is a required check. On failure, the artifact `e2e-results-cookalong-release-<short-sha>` is uploaded with screenshots, view hierarchies, and Maestro debug logs.

## Accessibility

Accessibility is covered at several levels: React Native ARIA props (`role`, `aria-label`, announcement hooks) are applied throughout the app. Stories are checked with the `@storybook/addon-a11y` add-on during development. The contrast test in `__tests__/theme/contrast.test.ts` asserts WCAG AA ratios (≥ 4.5 : 1 for text, ≥ 3 : 1 for borders) across light and dark design tokens. Small controls that do not reach 44 × 44 pt visually use `hitSlop` to extend their touch target.

## How it was built

Built in stages from a written roadmap: design, scaffold, design system and Storybook, app shell, recipes, recipe editor, cooking mode, background timers, E2E and accessibility, release. The visual design was done first, before any code. From the scaffold on, each stage ended with merged PRs and a tagged GitHub Release (v0.2.0 to v1.0.0).

GitHub Flow with squash merges. Conventional Commits; PR title format is enforced in CI by the `PR title` job (`.github/workflows/pr-title.yml`). lefthook runs ESLint and Prettier on staged files at pre-commit, and the full check suite (format, lint, typecheck, test) at pre-push. A ruleset on main requires the CI jobs `Checks`, `Storybook`, `Android`, `E2E Android`, and `PR title` to pass.

Code was written with Claude Code from small, scoped prompts. Every diff was reviewed before commit, and decisions were recorded per stage.

Release: `.github/workflows/release.yml` checks out the tagged commit, builds the APK, and attaches it to the GitHub Release.

## Known limitations

- The APK is signed with the template debug key (demo build, no secrets in CI); it is not meant for Google Play.
- The APK contains `arm64-v8a` and `x86_64` slices only (see the `assembleRelease` command in `.github/workflows/`); 32-bit ARM devices are not supported.
- iOS is not distributed (no App Store or TestFlight); build from source.
- Voice control is planned but not part of v1.0.0.
- Some controls have fixed heights, so very large accessibility font sizes can clip text.
- Data lives only on the device — no backup or sync; uninstalling the app deletes all recipes.
- Android: on-time notifications require the exact alarms permission, which is requested at the first timer start (see `src/notifications/exactAlarmPrompt.ts`).
- iOS: there is no live countdown on the lock screen (needs Live Activities); only a notification fires when a timer finishes.

## Local development

Requirements and commands are listed below.

<details><summary>Setup and commands</summary>

**Requirements**

| Tool        | Version / note                                                     |
| ----------- | ------------------------------------------------------------------ |
| Node        | 24 (`.nvmrc`; use nvm or fnm)                                      |
| pnpm        | Enable with `corepack enable`                                      |
| JDK         | 17                                                                 |
| Android SDK | Required for Android builds                                        |
| Xcode       | Required for iOS builds                                            |
| CocoaPods   | Installed via Bundler; run `bundle exec pod install` inside `ios/` |

**Commands**

```sh
# Install JS dependencies
pnpm install

# Install CocoaPods via Bundler (first time), then the pods (first time or after adding a native dependency)
cd ios && bundle install && bundle exec pod install

# Start Metro dev server
pnpm start

# Run on iOS simulator
pnpm ios

# Run on Android emulator or device
pnpm android

# Storybook web (port 6006)
pnpm storybook

# Full check suite (same as CI)
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
```

</details>

## Project structure

```
kitchen-helper-rn-mobx/
├── .github/           # CI and release workflows
├── __tests__/         # Jest tests (mirrors src/)
├── android/           # Android project
├── assets/            # Fonts and font licenses
├── docs/              # App screenshots
├── e2e/               # Maestro E2E flows
├── ios/               # iOS project (target: Cookalong)
├── src/
│   ├── components/    # Store-aware components (SnackbarHost)
│   ├── data/          # Demo recipe data
│   ├── dev/           # Dev-only screens and tools
│   ├── domain/        # Data model and zod schemas
│   ├── hooks/         # Shared hooks
│   ├── i18n/          # i18next setup and EN/UK locale bundles
│   ├── navigation/    # Navigator, route types, navigation theme
│   ├── notifications/ # TimerNotifier interface and notify-kit adapter
│   ├── screens/       # One file per screen
│   ├── storage/       # KeyValueStorage interface and adapters
│   ├── stores/        # MobX stores and persist helper
│   ├── theme/         # Design tokens and ThemeProvider
│   └── ui/            # Presentational components (no stores or navigation)
└── stories/           # Storybook stories (foundations and UI components)
```

## License

This project is licensed under the [MIT License](LICENSE).
