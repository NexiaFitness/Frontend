/**
 * useAthleteSessionLogDeepLink.ts — ?mode=log (D-REG-CLOSED-01 D2).
 * Notas: al volver de /run, consumeAthletePreviewManualLog abre el mismo modo
 * sin apilar otra preview.
 */

import { useEffect, useRef } from "react";
import type { SetURLSearchParams } from "react-router-dom";
import { consumeAthletePreviewManualLog } from "@/lib/athleteRunPreviewNavigation";

export function useAthleteSessionLogDeepLink(options: {
    sessionId: number;
    modeLog: boolean;
    registrationEditable: boolean;
    registrationKnown: boolean;
    wellbeingReady: boolean;
    setSearchParams: SetURLSearchParams;
    onOpenLogMode: () => void;
}): void {
    const {
        sessionId,
        modeLog,
        registrationEditable,
        registrationKnown,
        wellbeingReady,
        setSearchParams,
        onOpenLogMode,
    } = options;
    const openedRef = useRef(false);

    useEffect(() => {
        if (!consumeAthletePreviewManualLog(sessionId)) return;
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.set("mode", "log");
                return next;
            },
            { replace: true },
        );
    }, [sessionId, setSearchParams]);

    useEffect(() => {
        if (!modeLog) {
            openedRef.current = false;
            return;
        }
        if (!registrationKnown || !wellbeingReady) {
            return;
        }
        if (!registrationEditable) {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    next.delete("mode");
                    return next;
                },
                { replace: true }
            );
            openedRef.current = false;
            return;
        }
        if (openedRef.current) return;
        openedRef.current = true;
        onOpenLogMode();
    }, [
        modeLog,
        registrationEditable,
        registrationKnown,
        wellbeingReady,
        onOpenLogMode,
        setSearchParams,
        sessionId,
    ]);
}
