This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Testing

## Unit and integration

```sh
pnpm test
```

Jest + React Native Testing Library. Tests live in `__tests__/`.

## E2E — Maestro

Five Maestro flows live in `e2e/`:

- **smoke.yaml** — recipe list is visible and shows demo data on a clean launch
- **browse-recipe.yaml** — open a recipe, add to favorites, verify the favorite survives a restart
- **cooking-mode.yaml** — step timer starts counting, progress survives an app restart
- **create-recipe.yaml** — 4-step wizard creates a recipe that persists and shows in the list
- **scale-servings.yaml** — serving stepper scales ingredient amounts without rounding

### Running locally on iOS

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

### CI — E2E Android

The **E2E Android** job runs after the Android build on an API 35 emulator (Pixel 6 profile). The Pixel Launcher is disabled at the start of the run to prevent its ANR dialog from covering the app. It is a required check. On failure, the artifact `e2e-results-cookalong-release-<short-sha>` is uploaded with screenshots, view hierarchies, and Maestro debug logs.

## Accessibility

Accessibility is covered at several levels: React Native ARIA props (`role`, `aria-label`, announcement hooks) are applied throughout the app and verified in Storybook's Accessibility panel (0 violations per story). The contrast test in `__tests__/theme/contrast.test.ts` asserts WCAG AA ratios (≥ 4.5 : 1 for text, ≥ 3 : 1 for borders) across light and dark design tokens. All interactive elements meet the 44 × 44 pt minimum touch target.

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
