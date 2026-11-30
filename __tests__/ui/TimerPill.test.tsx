// outsource dependencies
import type { ComponentProps } from "react";
import { screen, render } from "@testing-library/react-native";
import { it, expect, describe, beforeAll } from "@jest/globals";

// local dependencies
import { initI18n } from "../../src/i18n";
import { ThemeProvider } from "../../src/theme";
import { TimerPill } from "../../src/ui/TimerPill";

jest.mock("../../src/hooks/useReduceMotion", () => ({
    useReduceMotion: () => true,
}));

beforeAll(() => {
    initI18n("en");
});

type PillProps = ComponentProps<typeof TimerPill>;

function noop() {}

function makeProps(overrides: Partial<PillProps> = {}): PillProps {
    return {
        kind: "boil",
        kindLabel: "Boil",
        timeText: "4:10",
        onPress: noop,
        ...overrides,
    };
}

async function renderPill(props: PillProps) {
    await render(
        <ThemeProvider preference="light">
            <TimerPill {...props} />
        </ThemeProvider>,
    );
}

describe("TimerPill aria-label", () => {
    it("finished pill label includes done text", async () => {
        await renderPill(makeProps({ finished: true }));
        expect(
            screen.getByRole("button", { name: "Boil: 4:10, done" }),
        ).toBeOnTheScreen();
    });

    it("running pill label does not include done text", async () => {
        await renderPill(makeProps({ finished: false }));
        expect(
            screen.getByRole("button", { name: "Boil: 4:10" }),
        ).toBeOnTheScreen();
    });

    it("expanded finished pill includes label and done text", async () => {
        await renderPill(
            makeProps({ finished: true, expanded: true, label: "Step 2" }),
        );
        expect(
            screen.getByRole("button", {
                name: "Boil: 4:10, Step 2, done",
            }),
        ).toBeOnTheScreen();
    });
});
