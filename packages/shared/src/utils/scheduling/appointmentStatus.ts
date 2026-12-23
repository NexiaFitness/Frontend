/**
 * appointmentStatus.ts — Qué se puede hacer con una cita según su estado.
 * Contexto: Editar cita ofrece un botón por acción en lugar de una lista de estados.
 * Notas de mantenimiento: desde cualquier estado se llega a los demás, directamente o volviendo
 * antes a «agendada». Solo una cita por hacer ocupa su hora. El servidor aplica lo mismo.
 * @author Frontend Team
 * @since 9.2.0
 */

import { SESSION_STATUS, type SessionStatus } from "../../types/scheduling";

export interface AppointmentAction {
    /** Estado en el que queda la cita. */
    to: SessionStatus;
    label: string;
    /** Lo que se dice cuando ya está guardado. */
    done: string;
    /** `main`: lo que toca hacer ahora. `cancel`: quita la cita de la agenda. */
    weight: "main" | "other" | "cancel";
}

const COMPLETE: AppointmentAction = {
    to: SESSION_STATUS.COMPLETED,
    label: "Marcar como completada",
    done: "Cita completada.",
    weight: "main",
};
const CONFIRM: AppointmentAction = {
    to: SESSION_STATUS.CONFIRMED,
    label: "Confirmar",
    done: "Cita confirmada.",
    weight: "other",
};
const CANCEL: AppointmentAction = {
    to: SESSION_STATUS.CANCELLED,
    label: "Cancelar cita",
    done: "Cita cancelada.",
    weight: "cancel",
};
const back = (label: string, weight: AppointmentAction["weight"]): AppointmentAction => ({
    to: SESSION_STATUS.SCHEDULED,
    label,
    done: "La cita vuelve a estar agendada.",
    weight,
});

const ACTIONS: Record<SessionStatus, readonly AppointmentAction[]> = {
    [SESSION_STATUS.SCHEDULED]: [COMPLETE, CONFIRM, CANCEL],
    [SESSION_STATUS.CONFIRMED]: [COMPLETE, back("Quitar confirmación", "other"), CANCEL],
    [SESSION_STATUS.COMPLETED]: [back("Volver a agendada", "other"), CANCEL],
    [SESSION_STATUS.CANCELLED]: [back("Volver a agendar", "main")],
};

const HINTS: Record<SessionStatus, string> = {
    [SESSION_STATUS.SCHEDULED]: "Al terminar, márcala como completada.",
    [SESSION_STATUS.CONFIRMED]: "Al terminar, márcala como completada.",
    [SESSION_STATUS.COMPLETED]: "Si te has equivocado, vuelve a dejarla agendada.",
    [SESSION_STATUS.CANCELLED]: "Ya no ocupa su hora en tu agenda.",
};

export function appointmentActions(status: SessionStatus): readonly AppointmentAction[] {
    return ACTIONS[status];
}

export function appointmentStatusHint(status: SessionStatus): string {
    return HINTS[status];
}

/** Una cita hecha o cancelada deja libre su hora. */
export function appointmentHoldsHour(status: SessionStatus): boolean {
    return status === SESSION_STATUS.SCHEDULED || status === SESSION_STATUS.CONFIRMED;
}
