// outsource dependencies
import { it, jest, expect, describe } from "@jest/globals";
import { render, fireEvent } from "@testing-library/react-native";

// local dependencies
import { ThemeProvider } from "../../src/theme";
import { OptionSheet } from "../../src/ui/OptionSheet";

const OPTIONS = [
    { value: "a", label: "Option A" },
    { value: "b", label: "Option B" },
];

async function renderSheet(onClose: () => void) {
    return render(
        <ThemeProvider preference="light">
            <OptionSheet
                visible={true}
                title="Pick one"
                options={OPTIONS}
                selectedValue="a"
                onSelect={jest.fn()}
                onClose={onClose}
            />
        </ThemeProvider>,
    );
}

describe("OptionSheet accessibility", () => {
    it("calls onClose when the VoiceOver escape gesture fires", async () => {
        const onClose = jest.fn();
        const { container } = await renderSheet(onClose);

        // Find the sheet container by looking for the element that owns onAccessibilityEscape.
        const [sheetNode] = container.queryAll(
            (n) => n.props.onAccessibilityEscape !== undefined,
        );
        if (sheetNode === undefined) throw new Error("sheet node not found");
        fireEvent(sheetNode, "accessibilityEscape");

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("sheet container has aria-modal set to true", async () => {
        const onClose = jest.fn();
        const { container } = await renderSheet(onClose);

        const [sheetNode] = container.queryAll(
            (n) => n.props["aria-modal"] === true,
        );
        expect(sheetNode).toBeDefined();
        expect(sheetNode?.props["aria-modal"]).toBe(true);
    });
});
