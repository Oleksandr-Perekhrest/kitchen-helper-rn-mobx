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
import { useScreenReaderEnabled } from "../../src/hooks/useScreenReaderEnabled";

describe("useScreenReaderEnabled", () => {
    let resolveOS: ((v: boolean) => void) | undefined;

    beforeEach(() => {
        resolveOS = undefined;
        jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockReturnValue(
            new Promise<boolean>((resolve) => {
                resolveOS = resolve;
            }),
        );
        jest.spyOn(AccessibilityInfo, "addEventListener").mockReturnValue({
            remove: jest.fn(),
        } as ReturnType<typeof AccessibilityInfo.addEventListener>);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("returns true (safe default) before OS resolves", async () => {
        const { result } = await renderHook(() => useScreenReaderEnabled());
        expect(result.current).toBe(true);
    });

    it("returns false once OS reports screen reader off", async () => {
        const { result } = await renderHook(() => useScreenReaderEnabled());
        expect(result.current).toBe(true);

        await act(async () => {
            resolveOS?.(false);
        });

        expect(result.current).toBe(false);
    });

    it("returns true once OS reports screen reader on", async () => {
        jest.spyOn(
            AccessibilityInfo,
            "isScreenReaderEnabled",
        ).mockResolvedValue(true);
        const { result } = await renderHook(() => useScreenReaderEnabled());

        await act(async () => {});

        expect(result.current).toBe(true);
    });

    it("updates when the OS event fires", async () => {
        type Handler = (v: boolean) => void;
        let capturedHandler: Handler | undefined;
        jest.spyOn(AccessibilityInfo, "addEventListener").mockImplementation(((
            _event: string,
            handler: Handler,
        ) => {
            capturedHandler = handler;
            return { remove: jest.fn() };
        }) as typeof AccessibilityInfo.addEventListener);

        const { result } = await renderHook(() => useScreenReaderEnabled());

        await act(async () => {
            resolveOS?.(false);
        });
        expect(result.current).toBe(false);

        await act(async () => {
            capturedHandler?.(true);
        });
        expect(result.current).toBe(true);
    });
});
