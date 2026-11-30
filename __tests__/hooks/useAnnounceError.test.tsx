// outsource dependencies
import { AccessibilityInfo } from "react-native";
import { act, renderHook } from "@testing-library/react-native";
import {
    it,
    jest,
    expect,
    describe,
    afterEach,
    beforeEach,
} from "@jest/globals";

// local dependencies
import { useAnnounceError } from "../../src/hooks/useAnnounceError";

describe("useAnnounceError", () => {
    beforeEach(() => {
        jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("announces when the error first appears (no-ingredients case)", async () => {
        const { rerender } = await renderHook(
            ({ error }: { error: string | undefined }) =>
                useAnnounceError(error),
            { initialProps: { error: undefined as string | undefined } },
        );

        await act(async () => {
            rerender({ error: "At least one ingredient is required" });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).toHaveBeenCalledTimes(1);
        expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
            "At least one ingredient is required",
        );
    });

    it("does not announce again when the same error re-renders", async () => {
        const { rerender } = await renderHook(
            ({ error }: { error: string | undefined }) =>
                useAnnounceError(error),
            {
                initialProps: {
                    error: "At least one ingredient is required" as
                        string | undefined,
                },
            },
        );
        // initial render: 1 announcement
        jest.clearAllMocks();

        await act(async () => {
            rerender({ error: "At least one ingredient is required" });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).not.toHaveBeenCalled();
    });

    it("does not announce when the error is cleared", async () => {
        const { rerender } = await renderHook(
            ({ error }: { error: string | undefined }) =>
                useAnnounceError(error),
            {
                initialProps: {
                    error: "At least one ingredient is required" as
                        string | undefined,
                },
            },
        );
        jest.clearAllMocks();

        await act(async () => {
            rerender({ error: undefined });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).not.toHaveBeenCalled();
    });

    it("announces again when the error message changes", async () => {
        const { rerender } = await renderHook(
            ({ error }: { error: string | undefined }) =>
                useAnnounceError(error),
            { initialProps: { error: "Error A" as string | undefined } },
        );
        jest.clearAllMocks();

        await act(async () => {
            rerender({ error: "Error B" });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).toHaveBeenCalledTimes(1);
        expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
            "Error B",
        );
    });

    it("re-announces after error is cleared and re-appears", async () => {
        const { rerender } = await renderHook(
            ({ error }: { error: string | undefined }) =>
                useAnnounceError(error),
            { initialProps: { error: "Error A" as string | undefined } },
        );
        await act(async () => {
            rerender({ error: undefined });
        });
        jest.clearAllMocks();

        await act(async () => {
            rerender({ error: "Error A" });
        });

        expect(
            AccessibilityInfo.announceForAccessibility,
        ).toHaveBeenCalledTimes(1);
    });
});
