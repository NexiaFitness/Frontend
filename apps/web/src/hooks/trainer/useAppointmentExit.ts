/**
 * useAppointmentExit.ts — Volver a la agenda desde una cita sin perder lo escrito en silencio.
 * Contexto: Nueva y Editar cita. Con algo escrito se pregunta antes; sin nada, se sale.
 * Notas de mantenimiento: cubre los botones de la pantalla. El menú y el botón atrás del navegador
 * no se pueden parar con el router actual (BrowserRouter no admite useBlocker).
 * @author Frontend Team
 * @since 9.2.0
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";

const AGENDA = "/dashboard/scheduling";

export interface AppointmentExit {
    /** Sale sin preguntar: al guardar, o cuando el botón ya dice que descarta. */
    leave: () => void;
    askToLeave: () => void;
    isAsking: boolean;
    stay: () => void;
}

export function useAppointmentExit(hasChanges: boolean): AppointmentExit {
    const navigate = useNavigate();
    const [isAsking, setIsAsking] = useState(false);
    const leave = () => navigate(AGENDA);
    return {
        leave,
        askToLeave: () => (hasChanges ? setIsAsking(true) : leave()),
        isAsking,
        stay: () => setIsAsking(false),
    };
}
