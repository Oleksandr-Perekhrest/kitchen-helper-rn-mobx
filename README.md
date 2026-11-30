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
| Keep-awake    | expo-keep-awake (Expo Modules only, no Expo CLI)     | ~58.0.4                                      | Screen stays on during cooking                                                                                                                   |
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

<!-- part 2 -->

## Tests

### Unit and integration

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
UDID=$(xcrun simctl create "Cookalong E2E" "iPhone 16" "com.apple.CoreSimulator.SimRuntime.iOS-18-5")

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

<!-- part 2 -->

## Accessibility

Accessibility is covered at several levels: React Native ARIA props (`role`, `aria-label`, announcement hooks) are applied throughout the app and verified in Storybook's Accessibility panel (0 violations per story). The contrast test in `__tests__/theme/contrast.test.ts` asserts WCAG AA ratios (≥ 4.5 : 1 for text, ≥ 3 : 1 for borders) across light and dark design tokens. All interactive elements meet the 44 × 44 pt minimum touch target.

<!-- part 2 -->

## How it was built

<!-- part 2 -->

## Known limitations

<!-- part 2 -->

## Local development

<!-- part 2 -->

## Project structure

<!-- part 2 -->

## License

<!-- part 2 -->
