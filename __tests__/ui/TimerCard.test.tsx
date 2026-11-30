// outsource dependencies
import type { ComponentProps } from "react";
import { screen, render } from "@testing-library/react-native";
import { it, jest, expect, describe, beforeAll } from "@jest/globals";

// local dependencies
import { initI18n } from "../../src/i18n";
import { ThemeProvider } from "../../src/theme";
import { TimerCard } from "../../src/ui/TimerCard";

beforeAll(() => {
    initI18n("en");
});

type CardProps = ComponentProps<typeof TimerCard>;

function noop() {}

function makeProps(overrides: Partial<CardProps> = {}): CardProps {
    return {
        kind: "boil",
        kindLabel: "Boil",
        title: "Pasta",
        subtitle: "Recipe A · step 1",
        timeText: "5:00",
        status: "running",
        onPause: noop,
        onResume: noop,
        onRestart: noop,
        onAdjust: noop,
        onDelete: noop,
        ...overrides,
    };
}

async function renderCard(props: CardProps) {
    await render(
        <ThemeProvider preference="light">
            <TimerCard {...props} />
        </ThemeProvider>,
    );
}

describe("TimerCard aria-label", () => {
    it("non-pressable: label contains status and subtitle", async () => {
        await renderCard(makeProps({ status: "running" }));
        expect(
            screen.getByLabelText(
                "running, Boil, Pasta, Recipe A · step 1, 5:00",
            ),
        ).toBeOnTheScreen();
    });

    it("non-pressable paused: label reflects paused status", async () => {
        await renderCard(makeProps({ status: "paused", timeText: "2:30" }));
        expect(
            screen.getByLabelText(
                "paused, Boil, Pasta, Recipe A · step 1, 2:30",
            ),
        ).toBeOnTheScreen();
    });

    it("non-pressable done: label reflects done status", async () => {
        await renderCard(makeProps({ status: "done", timeText: "0:00" }));
        expect(
            screen.getByLabelText("done, Boil, Pasta, Recipe A · step 1, 0:00"),
        ).toBeOnTheScreen();
    });

    it("kind is omitted when title equals kindLabel (no duplicate)", async () => {
        await renderCard(
            makeProps({
                title: "Boil",
                subtitle: "Custom timer",
                status: "running",
            }),
        );
        expect(
            screen.getByLabelText("running, Boil, Custom timer, 5:00"),
        ).toBeOnTheScreen();
    });

    it("pressable: label has open prefix, status, kind (when different) and time", async () => {
        await renderCard(
            makeProps({
                onOpen: jest.fn(),
                status: "paused",
                timeText: "2:30",
            }),
        );
        expect(
            screen.getByRole("button", {
                name: "Open step: paused, Boil, Pasta, Recipe A · step 1, 2:30",
            }),
        ).toBeOnTheScreen();
    });

    it("pressable: kind omitted when title equals kindLabel", async () => {
        await renderCard(
            makeProps({
                onOpen: jest.fn(),
                title: "Boil",
                subtitle: "Custom timer",
                status: "running",
            }),
        );
        expect(
            screen.getByRole("button", {
                name: "Open step: running, Boil, Custom timer, 5:00",
            }),
        ).toBeOnTheScreen();
    });
});
