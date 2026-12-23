/**
 * useAppointmentClash.ts — Si la hora elegida está libre, comprobado al elegirla.
 * Contexto: Nueva y Editar cita. Sustituye al botón «Comprobar si estoy libre».
 * Notas de mantenimiento: al cambiar la hora se descarta la respuesta anterior, que puede llegar
 * después. Si no se pudo comprobar se dice; nunca se da por libre. Al guardar manda el servidor.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useCallback, useEffect, useState } from "react";
import { useCheckSchedulingConflictMutation } from "../../api/schedulingApi";
import type { ConflictCheckRequest, ScheduledSession } from "../../types/scheduling";

/** `idle`: no hay nada que comprobar todavía. */
export type AppointmentClashState = "idle" | "checking" | "free" | "taken" | "failed";

export interface AppointmentHourCheck {
    state: AppointmentClashState;
    clashes: readonly ScheduledSession[];
    retry: () => void;
}

interface Checked {
    key: string;
    /** `null`: no se pudo comprobar. */
    clashes: readonly ScheduledSession[] | null;
}

const NONE: readonly ScheduledSession[] = [];

/** `slot`: `null` mientras falta el día, la hora o la duración. */
export function useAppointmentClash(slot: ConflictCheckRequest | null): AppointmentHourCheck {
    const [check] = useCheckSchedulingConflictMutation();
    const [checked, setChecked] = useState<Checked | null>(null);
    const [attempt, setAttempt] = useState(0);
    const key = slot ? JSON.stringify([slot, attempt]) : null;

    useEffect(() => {
        if (key == null) return;
        let current = true;
        const [asked] = JSON.parse(key) as [ConflictCheckRequest, number];
        const keep = (clashes: readonly ScheduledSession[] | null) => {
            if (current) setChecked({ key, clashes });
        };
        check(asked)
            .unwrap()
            .then((answer) => keep(answer.conflicts))
            .catch(() => keep(null));
        return () => {
            current = false;
        };
    }, [check, key]);

    const retry = useCallback(() => setAttempt((count) => count + 1), []);
    const answer = checked?.key === key ? checked : null;
    let state: AppointmentClashState = "idle";
    if (key != null) {
        if (answer == null) state = "checking";
        else if (answer.clashes == null) state = "failed";
        else state = answer.clashes.length > 0 ? "taken" : "free";
    }
    return { state, clashes: answer?.clashes ?? NONE, retry };
}
