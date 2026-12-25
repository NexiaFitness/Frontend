/**
 * useUnsavedLeaveGuard.ts — Pregunta antes de salir si hay cambios sin guardar.
 * Contexto: Volver, gesto atrás y cierre de pestaña. Mismo patrón que useAppointmentExit.
 * Notas: el router admite una sola pregunta a la vez.
 */

import { useCallback, useRef } from "react";
import { useBeforeUnload, useBlocker } from "react-router-dom";

export interface UnsavedLeaveGuard {
    isAsking: boolean;
    stay: () => void;
    discard: () => void;
    /** Marca la salida como libre (p. ej. tras guardar) y ejecuta `leave`. */
    leaveWithoutAsking: (leave: () => void) => void;
}

export function useUnsavedLeaveGuard(hasChanges: boolean): UnsavedLeaveGuard {
    const isFree = useRef(false);
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
            hasChanges &&
            !isFree.current &&
            currentLocation.pathname !== nextLocation.pathname,
    );

    useBeforeUnload(
        useCallback(
            (event: BeforeUnloadEvent) => {
                if (hasChanges && !isFree.current) event.preventDefault();
            },
            [hasChanges],
        ),
    );

    return {
        isAsking: blocker.state === "blocked",
        stay: () => blocker.reset?.(),
        discard: () => {
            isFree.current = true;
            blocker.proceed?.();
        },
        leaveWithoutAsking: (leave) => {
            isFree.current = true;
            leave();
        },
    };
}
