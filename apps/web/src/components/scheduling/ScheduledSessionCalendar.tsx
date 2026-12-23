/**
 * ScheduledSessionCalendar.tsx — Calendario mensual de citas
 *
 * Usa BaseMonthCalendar como base reutilizable.
 * El fondo del día crea una cita y cada cita se abre con su propio botón; se enseñan todas.
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 * @updated v8.1.0 — Migrado a BaseMonthCalendar + design tokens
 */

import React, { useMemo } from "react";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { BaseMonthCalendar, type CalendarDayInfo } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ScheduledSessionCard } from "./ScheduledSessionCard";

export interface ScheduledSessionCalendarProps {
    sessions: ScheduledSession[];
    currentMonth: Date;
    onMonthChange: (date: Date) => void;
    onDateClick?: (date: Date) => void;
    onSessionClick?: (session: ScheduledSession) => void;
}

export const ScheduledSessionCalendar: React.FC<ScheduledSessionCalendarProps> = ({
    sessions,
    currentMonth,
    onMonthChange,
    onDateClick,
    onSessionClick,
}) => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const sessionsInMonth = useMemo(() => {
        return sessions.filter((session) => {
            const d = new Date(session.scheduled_date);
            return d.getFullYear() === year && d.getMonth() === month;
        });
    }, [sessions, year, month]);

    const sessionsByDay = useMemo(() => {
        const map = new Map<number, ScheduledSession[]>();
        sessionsInMonth.forEach((session) => {
            const day = new Date(session.scheduled_date).getDate();
            if (!map.has(day)) map.set(day, []);
            map.get(day)!.push(session);
        });
        return map;
    }, [sessionsInMonth]);

    const totalSessions = sessionsInMonth.length;

    const renderCell = (day: CalendarDayInfo) => {
        const daySessions = sessionsByDay.get(day.dayOfMonth) ?? [];
        const dayLabel = day.date.toLocaleDateString("es-ES", { day: "numeric", month: "long" });

        return (
            <div
                className={cn(
                    "relative min-h-[80px] bg-surface p-1 transition-colors hover:bg-surface-2 md:min-h-[100px] md:p-2",
                    day.isToday && "ring-1 ring-inset ring-primary"
                )}
            >
                <button
                    type="button"
                    onClick={() => onDateClick?.(day.date)}
                    aria-label={`Nueva cita el ${dayLabel}`}
                    className={cn(
                        "absolute inset-0 flex items-start justify-start p-1.5 text-left text-xs font-medium md:p-2 md:text-sm",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                        day.isToday && "font-bold text-primary",
                        !day.isToday && (daySessions.length > 0 ? "text-foreground" : "text-muted-foreground")
                    )}
                >
                    {day.dayOfMonth}
                </button>
                <div className="pointer-events-none relative mt-5 space-y-1 md:mt-6">
                    {daySessions.map((session) => (
                        <ScheduledSessionCard
                            key={session.id}
                            session={session}
                            onClick={() => onSessionClick?.(session)}
                        />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <BaseMonthCalendar
            currentMonth={currentMonth}
            onMonthChange={onMonthChange}
            renderCell={renderCell}
            subtitle={
                <p className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{totalSessions}</span>{" "}
                    {totalSessions === 1 ? "cita" : "citas"} este mes
                </p>
            }
            footer={
                <div className="mt-4 pt-4 border-t border-border flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-primary/20 border border-primary/40" />
                        <span>Agendada</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-success/20 border border-success/40" />
                        <span>Confirmada</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-muted border border-border" />
                        <span>Completada</span>
                    </div>
                </div>
            }
        />
    );
};
