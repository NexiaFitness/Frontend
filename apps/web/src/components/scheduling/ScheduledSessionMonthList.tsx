/**
 * ScheduledSessionMonthList.tsx — Las citas del mes en lista, debajo del calendario en móvil.
 * Contexto: a 375 px en la celda solo cabe la hora; aquí se lee con quién es, qué es y su estado.
 * Notas de mantenimiento: desde `md` lo dice la propia celda y esta lista no sale.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";
import {
    scheduledSessionDay,
    scheduledSessionHour,
    scheduledSessionStatus,
} from "./scheduledSessionPresentation";

interface ScheduledSessionMonthListProps {
    /** Ya por día y hora. */
    sessions: readonly ScheduledSession[];
    onSessionClick?: (session: ScheduledSession) => void;
}

export const ScheduledSessionMonthList: React.FC<ScheduledSessionMonthListProps> = ({ sessions, onSessionClick }) => {
    if (sessions.length === 0) return null;
    return (
        <ul aria-label="Citas del mes" className="mt-4 divide-y divide-border border-t border-border md:hidden">
            {sessions.map((session) => {
                const status = scheduledSessionStatus(session.status);
                return (
                    <li key={session.id}>
                        <button
                            type="button"
                            onClick={() => onSessionClick?.(session)}
                            className={cn(
                                "flex min-h-touch w-full items-start gap-3 py-3 text-left",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            )}
                        >
                            <span className="w-20 shrink-0 text-xs text-muted-foreground">
                                <span className="block text-sm font-semibold tabular-nums text-foreground">
                                    {scheduledSessionHour(session)}
                                </span>
                                {scheduledSessionDay(session, { weekday: "short", day: "numeric", month: "short" })}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium text-foreground">
                                    {appointmentClientLabel(session)}
                                </span>
                                <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                    {scheduledSessionTypeLabel(session.session_type)}
                                    <span className={cn("rounded-full px-2 py-0.5 font-medium", status.tag)}>
                                        {status.label}
                                    </span>
                                </span>
                            </span>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
};
