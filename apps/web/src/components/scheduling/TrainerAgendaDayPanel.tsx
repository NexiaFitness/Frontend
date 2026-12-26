/**
 * TrainerAgendaDayPanel.tsx — Citas del día elegido, con vacío y alta de ese día.
 * Contexto: agenda entrenador. En móvil va bajo el mes; en escritorio, en la columna derecha.
 * Notas de mantenimiento: las canceladas se listan para no perder el rastro; el recuento cuenta las vivas.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import { liveAppointmentCount, type ScheduledSession } from "@nexia/shared/types/scheduling";
import { Button } from "@/components/ui/buttons";
import { NexiaEmptyState } from "@/components/ui/feedback";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { TrainerAgendaAppointmentRow } from "./TrainerAgendaAppointmentRow";
import {
    TRAINER_AGENDA_CARD,
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_DAY_HEADING,
    TRAINER_AGENDA_DAY_META,
    TRAINER_AGENDA_LIST,
    TRAINER_AGENDA_TOUCH,
    trainerAgendaDayHeading,
} from "./trainerAgendaPresentation";

interface TrainerAgendaDayPanelProps {
    dayISO: string;
    todayISO: string;
    sessions: readonly ScheduledSession[];
    onSessionClick: (session: ScheduledSession) => void;
    onScheduleDay: (dayISO: string) => void;
}

export const TrainerAgendaDayPanel: React.FC<TrainerAgendaDayPanelProps> = ({
    dayISO,
    todayISO,
    sessions,
    onSessionClick,
    onScheduleDay,
}) => {
    const live = liveAppointmentCount(sessions);
    if (sessions.length === 0) {
        return (
            <NexiaEmptyState
                density="compact"
                title={trainerAgendaDayHeading(dayISO, todayISO)}
                description={TRAINER_AGENDA_COPY.dayEmptyBody}
                action={
                    <Button
                        type="button"
                        variant="ghost-primary"
                        size="sm"
                        className={TRAINER_AGENDA_TOUCH}
                        onClick={() => onScheduleDay(dayISO)}
                    >
                        {TRAINER_AGENDA_COPY.scheduleDay}
                    </Button>
                }
            />
        );
    }
    return (
        <section className={TRAINER_AGENDA_CARD} aria-label={trainerAgendaDayHeading(dayISO, todayISO)}>
            <NexiaGlassAccentRim />
            <div>
                <h2 className={TRAINER_AGENDA_DAY_HEADING}>{trainerAgendaDayHeading(dayISO, todayISO)}</h2>
                <p className={TRAINER_AGENDA_DAY_META}>
                    {live > 0
                        ? TRAINER_AGENDA_COPY.dayAppointments(live)
                        : TRAINER_AGENDA_COPY.cancelledCount(sessions.length)}
                </p>
            </div>
            <div className={TRAINER_AGENDA_LIST}>
                {sessions.map((session) => (
                    <TrainerAgendaAppointmentRow key={session.id} session={session} onClick={onSessionClick} />
                ))}
            </div>
        </section>
    );
};
