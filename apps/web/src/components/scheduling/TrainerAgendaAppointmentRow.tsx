/**
 * TrainerAgendaAppointmentRow.tsx — Fila de una cita en la lista del día o del mes.
 * Contexto: agenda entrenador. Un toque abre el resumen en móvil y la edición en escritorio.
 * Notas de mantenimiento: el estado va en texto y color; la fila mide 44 px de alto como mínimo.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import { ChevronRight } from "lucide-react";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";
import { NEXIA_ROW_CHEVRON } from "@/components/ui/surface/platformPremiumPresentation";
import {
    scheduledSessionAriaLabel,
    scheduledSessionDay,
    scheduledSessionHour,
    scheduledSessionStatus,
    scheduledSessionTimeRange,
} from "./scheduledSessionPresentation";
import {
    TRAINER_AGENDA_ROW,
    TRAINER_AGENDA_ROW_BODY,
    TRAINER_AGENDA_ROW_DAY,
    TRAINER_AGENDA_ROW_HOUR,
    TRAINER_AGENDA_ROW_META,
    TRAINER_AGENDA_ROW_NAME,
    TRAINER_AGENDA_ROW_TIME,
    TRAINER_AGENDA_STATUS_TAG,
} from "./trainerAgendaPresentation";

interface TrainerAgendaAppointmentRowProps {
    session: ScheduledSession;
    showDay?: boolean;
    onClick: (session: ScheduledSession) => void;
}

export const TrainerAgendaAppointmentRow: React.FC<TrainerAgendaAppointmentRowProps> = ({
    session,
    showDay = false,
    onClick,
}) => {
    const status = scheduledSessionStatus(session.status);
    return (
        <button
            type="button"
            onClick={() => onClick(session)}
            aria-label={scheduledSessionAriaLabel(session)}
            className={TRAINER_AGENDA_ROW}
        >
            <span className={TRAINER_AGENDA_ROW_TIME}>
                <span className={TRAINER_AGENDA_ROW_HOUR}>{scheduledSessionHour(session)}</span>
                <span className={TRAINER_AGENDA_ROW_DAY}>
                    {showDay
                        ? scheduledSessionDay(session, { weekday: "short", day: "numeric", month: "short" })
                        : scheduledSessionTimeRange(session.start_time, session.end_time)}
                </span>
            </span>
            <span className={TRAINER_AGENDA_ROW_BODY}>
                <span className={TRAINER_AGENDA_ROW_NAME}>{appointmentClientLabel(session)}</span>
                <span className={TRAINER_AGENDA_ROW_META}>
                    {scheduledSessionTypeLabel(session.session_type)}
                    <span className={cn(TRAINER_AGENDA_STATUS_TAG, status.tag)}>{status.label}</span>
                </span>
            </span>
            <ChevronRight className={NEXIA_ROW_CHEVRON} aria-hidden />
        </button>
    );
};
