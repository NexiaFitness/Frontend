/**
 * ScheduledSessionCalendar.tsx — Mes de escritorio de la agenda del entrenador.
 * Contexto: SchedulingPage desde lg. El día se elige; la cita se abre. Crear va por Nueva cita.
 * Notas de mantenimiento: el mes es un mapa de altura fija. Caben dos chips compactos; el resto
 * es «N más» o «N canceladas» y elige el día. El recuento cuenta citas vivas. Las canceladas se ven y no suman.
 * Hoy es un círculo; el día elegido es el marco de la celda. No se pintan los dos como el mismo estado.
 * @author Frontend Team
 * @since 9.3.0
 */

import React, { useMemo } from "react";
import {
    appointmentsOfMonth,
    isLiveAppointment,
    liveAppointmentCount,
    SESSION_STATUS,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import { BaseMonthCalendar, type CalendarDayInfo } from "@/components/ui/calendar";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import { scheduledSessionStatus } from "./scheduledSessionPresentation";
import { ScheduledSessionCard } from "./ScheduledSessionCard";
import {
    TRAINER_AGENDA_CALENDAR_SURFACE,
    TRAINER_AGENDA_CARD,
    TRAINER_AGENDA_CHIP_MORE,
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_DESKTOP_CELL,
    TRAINER_AGENDA_DESKTOP_CELL_SELECTED,
    TRAINER_AGENDA_DESKTOP_CHIP_LIMIT,
    TRAINER_AGENDA_DESKTOP_CHIPS,
    TRAINER_AGENDA_DESKTOP_DAY,
    TRAINER_AGENDA_DESKTOP_DAY_BUSY,
    TRAINER_AGENDA_DESKTOP_DAY_IDLE,
    TRAINER_AGENDA_DESKTOP_DAY_SELECTED,
    TRAINER_AGENDA_DESKTOP_DAY_TODAY,
    TRAINER_AGENDA_LEGEND,
    TRAINER_AGENDA_LEGEND_ITEM,
    TRAINER_AGENDA_LEGEND_SWATCH,
    TRAINER_AGENDA_MONTH_META,
    trainerAgendaDayAria,
    trainerAgendaMoreOnDayAria,
    trainerAgendaMoreOnDayVisible,
} from "./trainerAgendaPresentation";

export interface ScheduledSessionCalendarProps {
    sessions: ScheduledSession[];
    currentMonth: Date;
    selectedDay: string;
    onMonthChange: (date: Date) => void;
    onSelectDay: (dayISO: string) => void;
    onSessionClick?: (session: ScheduledSession) => void;
}

const LEGEND = [
    SESSION_STATUS.SCHEDULED,
    SESSION_STATUS.CONFIRMED,
    SESSION_STATUS.COMPLETED,
    SESSION_STATUS.CANCELLED,
] as const;

function sessionsForCell(sessions: ScheduledSession[]): ScheduledSession[] {
    return [...sessions].sort((left, right) => {
        const liveDelta = Number(isLiveAppointment(right)) - Number(isLiveAppointment(left));
        if (liveDelta !== 0) return liveDelta;
        return left.start_time.localeCompare(right.start_time);
    });
}

export const ScheduledSessionCalendar: React.FC<ScheduledSessionCalendarProps> = ({
    sessions,
    currentMonth,
    selectedDay,
    onMonthChange,
    onSelectDay,
    onSessionClick,
}) => {
    const month = toLocalISO(currentMonth).slice(0, 7);
    const sessionsInMonth = useMemo(() => appointmentsOfMonth(sessions, month), [sessions, month]);
    const sessionsByDay = useMemo(() => {
        const map = new Map<string, ScheduledSession[]>();
        sessionsInMonth.forEach((session) => {
            const day = session.scheduled_date.slice(0, 10);
            map.set(day, [...(map.get(day) ?? []), session]);
        });
        return map;
    }, [sessionsInMonth]);

    const liveCount = liveAppointmentCount(sessionsInMonth);
    const cancelledCount = sessionsInMonth.length - liveCount;

    const renderCell = (day: CalendarDayInfo) => {
        const daySessions = sessionsForCell(sessionsByDay.get(day.dateISO) ?? []);
        const live = liveAppointmentCount(daySessions);
        const cancelled = daySessions.length - live;
        const isSelected = day.dateISO === selectedDay;
        const visible = daySessions.slice(0, TRAINER_AGENDA_DESKTOP_CHIP_LIMIT);
        const hiddenSessions = daySessions.slice(TRAINER_AGENDA_DESKTOP_CHIP_LIMIT);
        const hidden = hiddenSessions.length;
        const moreVisible = trainerAgendaMoreOnDayVisible(hidden, liveAppointmentCount(hiddenSessions));

        return (
            <div
                className={cn(TRAINER_AGENDA_DESKTOP_CELL, isSelected && TRAINER_AGENDA_DESKTOP_CELL_SELECTED)}
                onClick={() => onSelectDay(day.dateISO)}
            >
                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation();
                        onSelectDay(day.dateISO);
                    }}
                    aria-label={trainerAgendaDayAria(day.dateISO, live, cancelled)}
                    aria-pressed={isSelected}
                    aria-current={day.isToday ? "date" : undefined}
                    className={cn(
                        TRAINER_AGENDA_DESKTOP_DAY,
                        day.isToday
                            ? TRAINER_AGENDA_DESKTOP_DAY_TODAY
                            : isSelected
                              ? TRAINER_AGENDA_DESKTOP_DAY_SELECTED
                              : daySessions.length > 0
                                ? TRAINER_AGENDA_DESKTOP_DAY_BUSY
                                : TRAINER_AGENDA_DESKTOP_DAY_IDLE,
                    )}
                >
                    {day.dayOfMonth}
                </button>
                <div className={TRAINER_AGENDA_DESKTOP_CHIPS}>
                    {visible.map((session) => (
                        <ScheduledSessionCard
                            key={session.id}
                            session={session}
                            onClick={() => onSessionClick?.(session)}
                        />
                    ))}
                    {hidden > 0 ? (
                        <button
                            type="button"
                            className={TRAINER_AGENDA_CHIP_MORE}
                            onClick={(event) => {
                                event.stopPropagation();
                                onSelectDay(day.dateISO);
                            }}
                            aria-label={trainerAgendaMoreOnDayAria(day.dateISO, moreVisible)}
                        >
                            {moreVisible}
                        </button>
                    ) : null}
                </div>
            </div>
        );
    };

    return (
        <section className={TRAINER_AGENDA_CARD} aria-label={TRAINER_AGENDA_COPY.title}>
            <NexiaGlassAccentRim />
            <BaseMonthCalendar
                currentMonth={currentMonth}
                onMonthChange={onMonthChange}
                renderCell={renderCell}
                className={TRAINER_AGENDA_CALENDAR_SURFACE}
                subtitle={
                    <p className={TRAINER_AGENDA_MONTH_META}>
                        {TRAINER_AGENDA_COPY.liveCount(liveCount)}
                        {cancelledCount > 0 ? ` · ${TRAINER_AGENDA_COPY.cancelledCount(cancelledCount)}` : ""}
                    </p>
                }
                footer={
                    <div className={TRAINER_AGENDA_LEGEND}>
                        {LEGEND.map((status) => {
                            const look = scheduledSessionStatus(status);
                            return (
                                <div key={status} className={TRAINER_AGENDA_LEGEND_ITEM}>
                                    <div className={cn(TRAINER_AGENDA_LEGEND_SWATCH, look.cell)} />
                                    <span>{look.label}</span>
                                </div>
                            );
                        })}
                    </div>
                }
            />
        </section>
    );
};
