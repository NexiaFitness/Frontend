/**
 * useAppointmentForm.ts — Lo escrito en Nueva y Editar cita, sus errores, las horas libres y el choque.
 * Contexto: las dos pantallas usan el mismo formulario; aquí está todo lo que no es pintar.
 * Notas de mantenimiento: los errores salen al intentar guardar y se van al corregirlos. Una cita
 * que ya chocaba se puede seguir editando mientras no se le cambie la hora. Una cita hecha o
 * cancelada no ocupa su hora: el choque solo impide volver a agendarla. El servidor aplica lo mismo.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useMemo, useState } from "react";
import type {
    AppointmentDraft,
    FormFieldErrors,
    ScheduledSession,
    ScheduledSessionType,
    SessionStatus,
} from "../../types/scheduling";
import { appointmentHoldsHour } from "../../utils/scheduling/appointmentStatus";
import { appointmentDraftErrors, appointmentEnd, appointmentMinutes } from "../../utils/scheduling/appointmentTimes";
import { useAppointmentClash, type AppointmentHourCheck } from "./useAppointmentClash";
import { useTrainerFreeHours, type TrainerFreeHours } from "./useTrainerFreeHours";

export interface AppointmentFormOptions {
    /** De quién es la agenda. */
    trainerId: number;
    initial: AppointmentDraft;
    /** La cita que se edita, como está guardada. */
    saved?: ScheduledSession;
    /** La agenda de otro entrenador no se puede consultar: se comprueba al guardar. */
    canReadAgenda: boolean;
}

export interface AppointmentFormState {
    draft: AppointmentDraft;
    change: (patch: Partial<AppointmentDraft>) => void;
    /** `null` mientras falta la hora o la duración, o si pasa de medianoche. */
    endTime: string | null;
    errors: FormFieldErrors;
    /** Enseña los errores y dice si se puede guardar. */
    validate: () => boolean;
    /** Cuántas veces se ha intentado guardar con errores. */
    failedAttempts: number;
    freeHours: TrainerFreeHours;
    clash: AppointmentHourCheck;
    /** Es una cita nueva o se le ha cambiado el día, la hora o la duración. */
    isMoved: boolean;
    /** Si la hora elegida deja guardar la cita en ese estado. */
    fitsAs: (status: SessionStatus) => boolean;
    canReadAgenda: boolean;
}

export function draftOfAppointment(session: ScheduledSession): AppointmentDraft {
    const startTime = session.start_time.slice(0, 5);
    return {
        date: session.scheduled_date.slice(0, 10),
        startTime,
        minutes: appointmentMinutes(startTime, session.end_time.slice(0, 5)),
        sessionType: session.session_type as ScheduledSessionType,
        location: session.location,
        meetingLink: session.meeting_link,
        notes: session.notes,
    };
}

export function useAppointmentForm({
    trainerId,
    initial,
    saved,
    canReadAgenda,
}: AppointmentFormOptions): AppointmentFormState {
    const [draft, setDraft] = useState(initial);
    const [failedAttempts, setFailedAttempts] = useState(0);
    const { date, startTime, minutes } = draft;
    const endTime = startTime && minutes > 0 ? appointmentEnd(startTime, minutes) : null;
    const found = useMemo(() => appointmentDraftErrors(draft), [draft]);
    const agendaId = canReadAgenda ? trainerId : 0;

    const before = saved ? draftOfAppointment(saved) : null;
    const isMoved = !before || before.date !== date || before.startTime !== startTime || before.minutes !== minutes;
    const holdsHour = !saved || appointmentHoldsHour(saved.status);

    const freeHours = useTrainerFreeHours(agendaId, date, minutes, saved?.id ?? null);
    const clash = useAppointmentClash(
        agendaId > 0 && date && endTime
            ? {
                  trainer_id: agendaId,
                  scheduled_date: date,
                  start_time: startTime,
                  end_time: endTime,
                  exclude_session_id: saved?.id ?? null,
              }
            : null,
    );

    return {
        draft,
        change: (patch) => setDraft((current) => ({ ...current, ...patch })),
        endTime,
        errors: failedAttempts > 0 ? found : {},
        validate: () => {
            const isValid = Object.keys(found).length === 0;
            if (!isValid) setFailedAttempts((count) => count + 1);
            return isValid;
        },
        failedAttempts,
        freeHours,
        clash,
        isMoved,
        fitsAs: (status) =>
            clash.state !== "taken" || !appointmentHoldsHour(status) || (holdsHour && !isMoved),
        canReadAgenda,
    };
}
