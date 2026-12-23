/**
 * ScheduledSessionCard.tsx — Una cita dentro de un día del calendario de la agenda.
 *
 * Contexto: ScheduledSessionCalendar. A 375 px la celda mide unos 44 px: solo cabe la hora.
 * Notas: el estado va por color, con la leyenda del calendario; el lector de pantalla lo oye entero.
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 * @updated v9.2.0 — Botón propio, hora completa y estado por color
 */

import React from "react";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { SESSION_STATUS, scheduledSessionTypeLabel } from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";

interface ScheduledSessionCardProps {
    session: ScheduledSession;
    onClick: () => void;
}

const STATUS: Record<string, { label: string; className: string }> = {
    [SESSION_STATUS.SCHEDULED]: { label: "Agendada", className: "border-primary/40 bg-primary/15 text-primary" },
    [SESSION_STATUS.CONFIRMED]: { label: "Confirmada", className: "border-success/40 bg-success/15 text-success" },
    [SESSION_STATUS.COMPLETED]: { label: "Completada", className: "border-border bg-muted text-muted-foreground" },
    [SESSION_STATUS.CANCELLED]: {
        label: "Cancelada",
        className: "border-destructive/40 bg-destructive/10 text-destructive line-through",
    },
};

export const ScheduledSessionCard: React.FC<ScheduledSessionCardProps> = ({ session, onClick }) => {
    const hour = session.start_time.slice(0, 5);
    const type = scheduledSessionTypeLabel(session.session_type);
    const status = STATUS[session.status] ?? STATUS[SESSION_STATUS.SCHEDULED];

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Editar cita: ${hour}, ${type}, ${status.label}`}
            className={cn(
                "pointer-events-auto block w-full rounded border px-0.5 py-1 text-center transition-colors",
                "hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                "md:px-1.5 md:text-left",
                status.className
            )}
        >
            <span className="block text-[10px] font-semibold leading-tight tabular-nums md:text-xs">{hour}</span>
            <span className="hidden truncate text-[10px] leading-tight text-muted-foreground md:block">{type}</span>
        </button>
    );
};
