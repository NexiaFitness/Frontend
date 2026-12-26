/**
 * UpcomingScheduledSessionCard.tsx — Próxima cita de la agenda del entrenador.
 * Contexto: SchedulingPage. Un toque abre el resumen en móvil y la edición en escritorio.
 * Notas de mantenimiento: si no se ha podido leer, no se dice que no hay citas.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import { ChevronRight } from "lucide-react";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";
import { NEXIA_ROW_CHEVRON } from "@/components/ui/surface/platformPremiumPresentation";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    scheduledSessionAriaLabel,
    scheduledSessionDay,
    scheduledSessionStatus,
    scheduledSessionTimeRange,
} from "./scheduledSessionPresentation";
import {
    TRAINER_AGENDA_CARD,
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_EMPTY_COPY,
    TRAINER_AGENDA_ROW_META,
    TRAINER_AGENDA_ROW_NAME,
    TRAINER_AGENDA_SECTION_LABEL,
    TRAINER_AGENDA_STATUS_TAG,
    TRAINER_AGENDA_UPCOMING_BUTTON,
    TRAINER_AGENDA_UPCOMING_DATE,
    TRAINER_AGENDA_UPCOMING_HEAD,
    TRAINER_AGENDA_UPCOMING_TIME,
} from "./trainerAgendaPresentation";

interface UpcomingScheduledSessionCardProps {
    session: ScheduledSession | null;
    isError?: boolean;
    onSessionClick?: () => void;
}

export const UpcomingScheduledSessionCard: React.FC<UpcomingScheduledSessionCardProps> = ({
    session,
    isError = false,
    onSessionClick,
}) => {
    if (!session) {
        return (
            <section className={TRAINER_AGENDA_CARD} aria-label={TRAINER_AGENDA_COPY.upcoming}>
                <NexiaGlassAccentRim />
                <h2 className={TRAINER_AGENDA_SECTION_LABEL}>{TRAINER_AGENDA_COPY.upcoming}</h2>
                <p className={TRAINER_AGENDA_EMPTY_COPY}>
                    {isError ? TRAINER_AGENDA_COPY.upcomingError : TRAINER_AGENDA_COPY.upcomingEmpty}
                </p>
            </section>
        );
    }

    const status = scheduledSessionStatus(session.status);
    const body = (
        <>
            <NexiaGlassAccentRim />
            <div className={TRAINER_AGENDA_UPCOMING_HEAD}>
                <h2 className={TRAINER_AGENDA_SECTION_LABEL}>{TRAINER_AGENDA_COPY.upcoming}</h2>
                {onSessionClick ? <ChevronRight className={NEXIA_ROW_CHEVRON} aria-hidden /> : null}
            </div>
            <div>
                <p className={TRAINER_AGENDA_UPCOMING_DATE}>
                    {scheduledSessionDay(session, { month: "short", day: "numeric" })}
                </p>
                <p className={TRAINER_AGENDA_UPCOMING_TIME}>
                    {scheduledSessionTimeRange(session.start_time, session.end_time)}
                </p>
            </div>
            <p className={TRAINER_AGENDA_ROW_NAME}>{appointmentClientLabel(session)}</p>
            <div className={TRAINER_AGENDA_ROW_META}>
                {scheduledSessionTypeLabel(session.session_type)}
                <span className={cn(TRAINER_AGENDA_STATUS_TAG, status.tag)}>{status.label}</span>
            </div>
            {session.location ? (
                <p className={TRAINER_AGENDA_EMPTY_COPY}>{sessionLocationLabel(session.location)}</p>
            ) : null}
            {session.notes?.trim() ? <p className={TRAINER_AGENDA_EMPTY_COPY}>{session.notes}</p> : null}
        </>
    );

    if (!onSessionClick) {
        return (
            <section className={TRAINER_AGENDA_CARD} aria-label={TRAINER_AGENDA_COPY.upcoming}>
                {body}
            </section>
        );
    }

    return (
        <button
            type="button"
            onClick={onSessionClick}
            aria-label={`Próxima cita: ${scheduledSessionAriaLabel(session)}`}
            className={TRAINER_AGENDA_UPCOMING_BUTTON}
        >
            {body}
        </button>
    );
};
