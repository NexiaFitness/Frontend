/**
 * useTrainerFreeHours.ts — Horas libres de un entrenador en un día, o por qué no hay.
 * Contexto: las ofrece Nueva cita. Cruza las horas del servidor con el horario puesto.
 * Notas de mantenimiento: al cambiar de día se descarta la respuesta del anterior, que puede
 * llegar después. Un fallo se dice; nunca se enseña como un día sin horas.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useState } from "react";
import { useGetAvailableSlotsMutation, useGetTrainerAvailabilityQuery } from "../../api/schedulingApi";
import type { AvailableSlot } from "../../types/scheduling";
import { freeHoursNotice } from "../../utils/scheduling/appointmentTimes";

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

export function useTrainerFreeHours(trainerId: number, date: string): TrainerFreeHours {
    const skip = trainerId <= 0 || !date;
    const key = `${trainerId}:${date}`;
    const [readSlots] = useGetAvailableSlotsMutation();
    const availability = useGetTrainerAvailabilityQuery({ trainer_id: trainerId }, { skip });
    const [day, setDay] = useState<DaySlots | null>(null);

    useEffect(() => {
        if (skip) return;
        let current = true;
        const keep = (slots: AvailableSlot[] | null) => {
            if (current) setDay({ key, slots });
        };
        readSlots({ trainer_id: trainerId, date })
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
    }, [readSlots, trainerId, date, key, skip]);

    const slots = day?.key === key ? day.slots : undefined;
    const isLoading = !skip && (slots === undefined || availability.isLoading);
    return {
        slots: slots ?? [],
        notice:
            skip || isLoading
                ? null
                : freeHoursNotice({ date, slots: slots ?? null, availability: availability.data ?? null }),
        isLoading,
    };
}
