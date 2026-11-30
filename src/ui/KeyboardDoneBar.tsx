// outsource dependencies
import { useTranslation } from "react-i18next";
import {
    View,
    Keyboard,
    Platform,
    Pressable,
    StyleSheet,
    InputAccessoryView,
} from "react-native";

// local dependencies
import { Text } from "./Text";
import { useTheme } from "../theme";

export type KeyboardDoneBarProps = { nativeID: string };

// InputAccessoryView is deprecated in React Native and will be removed in a
// future release. The planned replacement is the keyboard toolbar from
// react-native-keyboard-controller (backlog). Migration will only touch this file.
export function KeyboardDoneBar({ nativeID }: KeyboardDoneBarProps) {
    const { t } = useTranslation();
    const { colors } = useTheme();

    if (Platform.OS !== "ios") return null;

    return (
        <InputAccessoryView nativeID={nativeID}>
            <View
                style={[
                    styles.bar,
                    {
                        backgroundColor: colors.surface,
                        borderTopColor: colors.border,
                    },
                ]}
            >
                <Pressable
                    onPress={() => Keyboard.dismiss()}
                    style={styles.done}
                >
                    <Text variant="label" tone="primary">
                        {t("cookingMode.done")}
                    </Text>
                </Pressable>
            </View>
        </InputAccessoryView>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: "row",
        justifyContent: "flex-end",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    done: {
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
});
