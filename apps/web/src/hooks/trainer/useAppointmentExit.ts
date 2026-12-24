/**
 * useAppointmentExit.ts — Salir de una cita sin perder lo escrito en silencio.
 * Contexto: Nueva y Editar cita. Con algo escrito se pregunta antes, se salga por donde se salga:
 * los botones de la pantalla, el menú o «atrás». Al cerrar o recargar la pestaña pregunta el
 * navegador. Al aceptar se va adonde se iba.
 * Notas de mantenimiento: el router admite una sola pregunta a la vez, así que se usa una vez por
 * pantalla. Cambiar de empresa y cerrar sesión no pasan por aquí: la pantalla ya se ha quitado.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useCallback, useRef } from "react";
import { useBeforeUnload, useBlocker, useNavigate } from "react-router-dom";

export const APPOINTMENT_AGENDA = "/dashboard/scheduling";

export interface AppointmentExit {
    /** Sale sin preguntar: al guardar, o cuando el botón ya dice que descarta. */
    leave: () => void;
    isAsking: boolean;
    stay: () => void;
    /** Acepta perder lo escrito y sigue hacia donde iba. */
    discard: () => void;
}

export function useAppointmentExit(hasChanges: boolean): AppointmentExit {
    const navigate = useNavigate();
    const isFree = useRef(false);
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
            hasChanges && !isFree.current && currentLocation.pathname !== nextLocation.pathname,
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
        leave: () => {
            isFree.current = true;
            navigate(APPOINTMENT_AGENDA);
        },
        isAsking: blocker.state === "blocked",
        stay: () => blocker.reset?.(),
        discard: () => blocker.proceed?.(),
    };
}
