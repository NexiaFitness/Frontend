/**
 * ScheduledSessionCard.tsx — Una cita dentro de un día del calendario de la agenda.
 *
 * Contexto: ScheduledSessionCalendar. A 375 px la celda mide unos 44 px: solo cabe la hora, y el
 * cliente se lee en la lista de debajo (ScheduledSessionMonthList).
 * Notas: el estado va por color, con la leyenda del calendario; el lector de pantalla lo oye entero.
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 * @updated v9.2.0 — Botón propio, hora completa, cliente y estado por color
 */

import React from "react";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";
import {
    scheduledSessionAriaLabel,
    scheduledSessionHour,
    scheduledSessionStatus,
} from "./scheduledSessionPresentation";

interface ScheduledSessionCardProps {
    session: ScheduledSession;
    onClick: () => void;
}

export const ScheduledSessionCard: React.FC<ScheduledSessionCardProps> = ({ session, onClick }) => {
    const client = appointmentClientLabel(session);
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={scheduledSessionAriaLabel(session)}
            className={cn(
                "pointer-events-auto block w-full rounded border px-0.5 py-1 text-center transition-colors",
                "hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                "md:px-1.5 md:text-left",
                scheduledSessionStatus(session.status).cell
            )}
        >
            <span className="block text-[10px] font-semibold leading-tight tabular-nums md:text-xs">
                {scheduledSessionHour(session)}
            </span>
            <span className="hidden text-xs font-medium leading-tight text-foreground [overflow-wrap:anywhere] md:block">
                {client}
            </span>
            <span className="hidden truncate text-[10px] leading-tight text-muted-foreground md:block">
                {scheduledSessionTypeLabel(session.session_type)}
            </span>
        </button>
    );
};
