/**
 * UpcomingScheduledSessionCard.tsx — Card para mostrar próxima sesión agendada
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 * @updated v8.1.0 — Migrado a design tokens
 */

import React from "react";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { cn } from "@/lib/utils";
import { scheduledSessionDay, scheduledSessionHour, scheduledSessionStatus } from "./scheduledSessionPresentation";

interface UpcomingScheduledSessionCardProps {
    session: ScheduledSession | null;
    /** No se ha podido leer: no es lo mismo que no tener ninguna. */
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
            <div className="rounded-lg bg-surface border border-border/50 p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Próxima cita
                </h3>
                <p className="text-sm text-muted-foreground italic">
                    {isError ? "No se ha podido leer tu próxima cita." : "No tienes citas próximas"}
                </p>
            </div>
        );
    }

    return (
        <div
            className={`rounded-lg bg-surface border border-border/50 p-5 transition-colors ${
                onSessionClick ? "cursor-pointer hover:border-primary/30" : ""
            }`}
            onClick={onSessionClick}
        >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Próxima cita
            </h3>

            <div className="space-y-2">
                <div>
                    <p className="text-2xl font-bold text-foreground mb-1">
                        {scheduledSessionDay(session, { month: "short", day: "numeric" })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {scheduledSessionHour(session)} - {session.end_time.slice(0, 5)}
                    </p>
                </div>

                <p className="truncate text-sm font-medium text-foreground">{appointmentClientLabel(session)}</p>

                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-foreground">
                        {scheduledSessionTypeLabel(session.session_type)}
                    </span>
                    <span
                        className={cn(
                            "text-xs px-2 py-1 rounded-full font-medium",
                            scheduledSessionStatus(session.status).tag
                        )}
                    >
                        {scheduledSessionStatus(session.status).label}
                    </span>
                </div>

                {session.location && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {sessionLocationLabel(session.location)}
                    </p>
                )}

                {session.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                        {session.notes}
                    </p>
                )}
            </div>
        </div>
    );
};
