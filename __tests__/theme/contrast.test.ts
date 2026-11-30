// outsource dependencies
import { it, expect, describe } from "@jest/globals";

// local dependencies
import { darkColors, lightColors } from "../../src/theme/tokens";

function linearize(c: number): number {
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
    const r = linearize(parseInt(hex.slice(1, 3), 16) / 255);
    const g = linearize(parseInt(hex.slice(3, 5), 16) / 255);
    const b = linearize(parseInt(hex.slice(5, 7), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number {
    const L1 = luminance(hex1);
    const L2 = luminance(hex2);
    const lighter = Math.max(L1, L2);
    const darker = Math.min(L1, L2);
    return (lighter + 0.05) / (darker + 0.05);
}

describe("WCAG contrast ratios", () => {
    describe("light theme", () => {
        const {
            background,
            surface,
            text,
            textMuted,
            primary,
            borderStrong,
            timer,
        } = lightColors;

        it("text >= 4.5 on background and surface", () => {
            expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(text, surface)).toBeGreaterThanOrEqual(4.5);
        });

        it("textMuted >= 4.5 on background and surface", () => {
            expect(contrastRatio(textMuted, background)).toBeGreaterThanOrEqual(
                4.5,
            );
            expect(contrastRatio(textMuted, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("primary >= 4.5 on background and surface", () => {
            expect(contrastRatio(primary, background)).toBeGreaterThanOrEqual(
                4.5,
            );
            expect(contrastRatio(primary, surface)).toBeGreaterThanOrEqual(4.5);
        });

        it("borderStrong >= 3 on background and surface", () => {
            expect(
                contrastRatio(borderStrong, background),
            ).toBeGreaterThanOrEqual(3);
            expect(contrastRatio(borderStrong, surface)).toBeGreaterThanOrEqual(
                3,
            );
        });

        it("timer.boil >= 4.5 on surface", () => {
            expect(contrastRatio(timer.boil, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.fry >= 4.5 on surface", () => {
            expect(contrastRatio(timer.fry, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.stew >= 4.5 on surface", () => {
            expect(contrastRatio(timer.stew, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.bake >= 4.5 on surface", () => {
            expect(contrastRatio(timer.bake, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.other >= 4.5 on surface", () => {
            expect(contrastRatio(timer.other, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });
    });

    describe("dark theme", () => {
        const {
            background,
            surface,
            text,
            textMuted,
            primary,
            borderStrong,
            timer,
        } = darkColors;

        it("text >= 4.5 on background and surface", () => {
            expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(text, surface)).toBeGreaterThanOrEqual(4.5);
        });

        it("textMuted >= 4.5 on background and surface", () => {
            expect(contrastRatio(textMuted, background)).toBeGreaterThanOrEqual(
                4.5,
            );
            expect(contrastRatio(textMuted, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("primary >= 4.5 on background and surface", () => {
            expect(contrastRatio(primary, background)).toBeGreaterThanOrEqual(
                4.5,
            );
            expect(contrastRatio(primary, surface)).toBeGreaterThanOrEqual(4.5);
        });

        it("borderStrong >= 3 on background and surface", () => {
            expect(
                contrastRatio(borderStrong, background),
            ).toBeGreaterThanOrEqual(3);
            expect(contrastRatio(borderStrong, surface)).toBeGreaterThanOrEqual(
                3,
            );
        });

        it("timer.boil >= 4.5 on surface", () => {
            expect(contrastRatio(timer.boil, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.fry >= 4.5 on surface", () => {
            expect(contrastRatio(timer.fry, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.stew >= 4.5 on surface", () => {
            expect(contrastRatio(timer.stew, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.bake >= 4.5 on surface", () => {
            expect(contrastRatio(timer.bake, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });

        it("timer.other >= 4.5 on surface", () => {
            expect(contrastRatio(timer.other, surface)).toBeGreaterThanOrEqual(
                4.5,
            );
        });
    });
});
