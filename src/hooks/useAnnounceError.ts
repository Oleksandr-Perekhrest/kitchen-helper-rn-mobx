// outsource dependencies
import { useRef, useEffect } from "react";
import { AccessibilityInfo } from "react-native";

export function useAnnounceError(error: string | undefined) {
    const announcedRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        if (error === undefined) {
            announcedRef.current = undefined;
            return;
        }
        if (error === announcedRef.current) return;
        announcedRef.current = error;
        AccessibilityInfo.announceForAccessibility(error);
    }, [error]);
}
