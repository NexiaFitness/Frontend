/**
 * useScheduleSession.ts — Crear una cita.
 * Contexto: Nueva cita. Las horas libres están en useTrainerFreeHours y el choque, en
 * useAppointmentClash.
 * @author Frontend Team
 * @since v5.1.0
 */

import { useCallback } from "react";
import { useCreateScheduledSessionMutation } from "../../api/schedulingApi";
import type { ScheduleSessionFormData, ScheduledSession } from "../../types/scheduling";

interface UseScheduleSessionResult {
    createSession: (formData: ScheduleSessionFormData) => Promise<ScheduledSession>;
    isCreating: boolean;
    isError: boolean;
    error: unknown;
}

export const useScheduleSession = (): UseScheduleSessionResult => {
    const [create, { isLoading: isCreating, isError, error }] = useCreateScheduledSessionMutation();

    const createSession = useCallback(
        (formData: ScheduleSessionFormData): Promise<ScheduledSession> =>
            create({
                trainer_id: formData.trainerId,
                client_id: formData.clientId,
                scheduled_date: formData.scheduledDate,
                start_time: formData.startTime,
                end_time: formData.endTime,
                duration_minutes: formData.durationMinutes,
                session_type: formData.sessionType,
                notes: formData.notes ?? null,
                location: formData.location ?? null,
                meeting_link: formData.meetingLink ?? null,
            }).unwrap(),
        [create],
    );

    return { createSession, isCreating, isError, error };
};
