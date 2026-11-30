// outsource dependencies
import { AccessibilityInfo } from "react-native";
import { act, render } from "@testing-library/react-native";
import {
    it,
    jest,
    expect,
    describe,
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
} from "@jest/globals";

// local dependencies
import { initI18n } from "../../src/i18n";
import { ThemeProvider } from "../../src/theme";
import { DraftStore } from "../../src/stores/DraftStore";
import { TimersStore } from "../../src/stores/TimersStore";
import type { RootStore } from "../../src/stores/RootStore";
import { RecipesStore } from "../../src/stores/RecipesStore";
import { SettingsStore } from "../../src/stores/SettingsStore";
import { SnackbarStore } from "../../src/stores/SnackbarStore";
import { StoreProvider } from "../../src/stores/StoreProvider";
import { SnackbarHost } from "../../src/components/SnackbarHost";
import { CookingSessionsStore } from "../../src/stores/CookingSessionsStore";

function makeStore(): RootStore {
    const settings = new SettingsStore();
    const recipes = new RecipesStore();
    const draft = new DraftStore();
    const timers = new TimersStore();
    const snackbar = new SnackbarStore();
    const cookingSessions = new CookingSessionsStore();
    return {
        settings,
        recipes,
        draft,
        timers,
        snackbar,
        cookingSessions,
        startupCancelIds: [],
        dispose: () => snackbar.dispose(),
    };
}

beforeAll(() => {
    initI18n("en");
    jest.useFakeTimers();
});

afterAll(() => {
    jest.useRealTimers();
});

beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(AccessibilityInfo, "announceForAccessibility");
});

afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllTimers();
});

describe("SnackbarHost accessibility announcements", () => {
    it("announces the message once when the snackbar has no action", async () => {
        const store = makeStore();
        await render(
            <ThemeProvider preference="light">
                <StoreProvider store={store}>
                    <SnackbarHost />
                </StoreProvider>
            </ThemeProvider>,
        );

        await act(async () => {
            store.snackbar.show({ message: "Recipe saved" });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).toHaveBeenCalledTimes(1);
        expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
            "Recipe saved",
        );
    });

    it("announcement includes action label when there is an action", async () => {
        const store = makeStore();
        await render(
            <ThemeProvider preference="light">
                <StoreProvider store={store}>
                    <SnackbarHost />
                </StoreProvider>
            </ThemeProvider>,
        );

        await act(async () => {
            store.snackbar.show({
                message: "Timer deleted",
                actionLabel: "Undo",
                onAction: () => {},
            });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).toHaveBeenCalledTimes(1);
        expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
            "Timer deleted. Undo",
        );
    });
});
