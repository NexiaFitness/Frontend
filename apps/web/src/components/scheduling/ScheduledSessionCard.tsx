/**
 * ScheduledSessionCard.tsx — Una cita dentro de un día del mes de escritorio.
 * Contexto: ScheduledSessionCalendar. En la celda caben la hora y el cliente; el tipo va en el día.
 * Notas de mantenimiento: el estado va por color y por el nombre accesible. La cancelada no se tacha:
 * el color y la leyenda ya lo dicen, y el tachado partía el nombre.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import {
    appointmentClientLabel,
    SESSION_STATUS,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";
import {
    scheduledSessionAriaLabel,
    scheduledSessionHour,
    scheduledSessionStatus,
} from "./scheduledSessionPresentation";
import {
    TRAINER_AGENDA_CHIP,
    TRAINER_AGENDA_CHIP_CANCELLED,
    TRAINER_AGENDA_CHIP_HOUR,
    TRAINER_AGENDA_CHIP_NAME,
} from "./trainerAgendaPresentation";

interface ScheduledSessionCardProps {
    session: ScheduledSession;
    onClick: () => void;
}

export const ScheduledSessionCard: React.FC<ScheduledSessionCardProps> = ({ session, onClick }) => {
    const client = appointmentClientLabel(session);
    const isCancelled = session.status === SESSION_STATUS.CANCELLED;
    return (
        <button
            type="button"
            onClick={(event) => {
                event.stopPropagation();
                onClick();
            }}
            aria-label={scheduledSessionAriaLabel(session)}
            className={cn(
                TRAINER_AGENDA_CHIP,
                scheduledSessionStatus(session.status).cell,
                isCancelled && TRAINER_AGENDA_CHIP_CANCELLED,
            )}
        >
            <span className={TRAINER_AGENDA_CHIP_HOUR}>{scheduledSessionHour(session)}</span>
            <span className={TRAINER_AGENDA_CHIP_NAME}>{client}</span>
        </button>
    );
};
