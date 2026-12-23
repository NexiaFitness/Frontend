/**
 * useTrainerFreeHours.ts — Horas libres de un entrenador en un día, o por qué no hay.
 * Contexto: las ofrecen Nueva y Editar cita. El servidor da las horas donde cabe esa duración; aquí se
 * cruzan con el horario puesto.
 * Notas de mantenimiento: al cambiar de día o de duración se descarta la respuesta anterior, que
 * puede llegar después. Un fallo se dice; nunca se enseña como un día sin horas.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useState } from "react";
import { useGetAvailableSlotsMutation, useGetTrainerAvailabilityQuery } from "../../api/schedulingApi";
import type { AvailableSlot } from "../../types/scheduling";
import { madridTodayDateKey } from "../../utils/athlete/athleteCalendarUtils";
import { DEFAULT_APPOINTMENT_MINUTES, freeHoursNotice } from "../../utils/scheduling/appointmentTimes";

interface DaySlots {
    key: string;
    /** `null`: no se pudo leer. */
    slots: AvailableSlot[] | null;
}

export interface TrainerFreeHours {
    slots: AvailableSlot[];
    /** `null` mientras carga o cuando hay horas que ofrecer. */
    notice: string | null;
    isLoading: boolean;
}

const hourOnly = (clock: string) => clock.slice(0, 5);

/**
 * `durationMinutes`: 0 mientras no se ha escrito; entonces se buscan de una hora.
 * `editedId`: la cita que se edita, que no ocupa su propia hora.
 */
export function useTrainerFreeHours(
    trainerId: number,
    date: string,
    durationMinutes: number,
    editedId: number | null = null,
): TrainerFreeHours {
    const minutes = durationMinutes > 0 ? durationMinutes : DEFAULT_APPOINTMENT_MINUTES;
    const skip = trainerId <= 0 || !date;
    const key = `${trainerId}:${date}:${minutes}:${editedId ?? ""}`;
    const [readSlots] = useGetAvailableSlotsMutation();
    const availability = useGetTrainerAvailabilityQuery({ trainer_id: trainerId }, { skip });
    const [day, setDay] = useState<DaySlots | null>(null);

    useEffect(() => {
        if (skip) return;
        let current = true;
        const keep = (slots: AvailableSlot[] | null) => {
            if (current) setDay({ key, slots });
        };
        readSlots({ trainer_id: trainerId, date, duration_minutes: minutes, exclude_session_id: editedId })
            .unwrap()
            .then((read) =>
                keep(
                    read.available_slots.map((slot) => ({
                        ...slot,
                        start_time: hourOnly(slot.start_time),
                        end_time: hourOnly(slot.end_time),
                    })),
                ),
            )
            .catch(() => keep(null));
        return () => {
            current = false;
        };
    }, [readSlots, trainerId, date, minutes, editedId, key, skip]);

    const slots = day?.key === key ? day.slots : undefined;
    const isLoading = !skip && (slots === undefined || availability.isLoading);
    return {
        slots: slots ?? [],
        notice:
            skip || isLoading
                ? null
                : freeHoursNotice({
                      date,
                      today: madridTodayDateKey(),
                      minutes,
                      slots: slots ?? null,
                      availability: availability.data ?? null,
                  }),
        isLoading,
    };
}
