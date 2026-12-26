/**
 * TrainerAgendaMonthPicker.tsx — Mes compacto para elegir día en móvil y tableta.
 * Contexto: la agenda del entrenador bajo lg. El mes es un mapa; el detalle va en la lista del día.
 * Notas de mantenimiento: cada día mide 44 px. Un punto marca citas vivas; el cancelado usa el tono destructive.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
    appointmentsOnDay,
    liveAppointmentCount,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    TRAINER_AGENDA_MONTH_CARD,
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_DAY,
    TRAINER_AGENDA_DAY_BLANK,
    TRAINER_AGENDA_DAY_BUSY,
    TRAINER_AGENDA_DAY_DOT,
    TRAINER_AGENDA_DAY_DOT_CANCELLED,
    TRAINER_AGENDA_DAY_SELECTED,
    TRAINER_AGENDA_DAY_TODAY,
    TRAINER_AGENDA_DAYS,
    TRAINER_AGENDA_MONTH_HEAD,
    TRAINER_AGENDA_MONTH_META,
    TRAINER_AGENDA_MONTH_NAV,
    TRAINER_AGENDA_MONTH_NAV_BTN,
    TRAINER_AGENDA_MONTH_TITLE,
    TRAINER_AGENDA_WEEKDAY,
    TRAINER_AGENDA_WEEKDAY_LABELS,
    TRAINER_AGENDA_WEEKDAYS,
    trainerAgendaDayAria,
    trainerAgendaMonthCells,
    trainerAgendaMonthTitle,
} from "./trainerAgendaPresentation";

interface TrainerAgendaMonthPickerProps {
    currentMonth: Date;
    selectedDay: string;
    todayISO: string;
    sessions: readonly ScheduledSession[];
    onMonthChange: (date: Date) => void;
    onSelectDay: (dayISO: string) => void;
}

export const TrainerAgendaMonthPicker: React.FC<TrainerAgendaMonthPickerProps> = ({
    currentMonth,
    selectedDay,
    todayISO,
    sessions,
    onMonthChange,
    onSelectDay,
}) => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const cells = trainerAgendaMonthCells(year, month);
    const liveCount = liveAppointmentCount(sessions);
    const cancelledCount = sessions.length - liveCount;

    return (
        <section className={TRAINER_AGENDA_MONTH_CARD} aria-label={trainerAgendaMonthTitle(currentMonth)}>
            <NexiaGlassAccentRim />
            <div className={TRAINER_AGENDA_MONTH_NAV}>
                <button
                    type="button"
                    className={TRAINER_AGENDA_MONTH_NAV_BTN}
                    aria-label={TRAINER_AGENDA_COPY.monthPrev}
                    onClick={() => onMonthChange(new Date(year, month - 1, 1))}
                >
                    <ChevronLeft aria-hidden />
                </button>
                <div className={TRAINER_AGENDA_MONTH_HEAD}>
                    <h2 className={TRAINER_AGENDA_MONTH_TITLE}>{trainerAgendaMonthTitle(currentMonth)}</h2>
                    <p className={TRAINER_AGENDA_MONTH_META}>
                        {TRAINER_AGENDA_COPY.liveCount(liveCount)}
                        {cancelledCount > 0 ? ` · ${TRAINER_AGENDA_COPY.cancelledCount(cancelledCount)}` : ""}
                    </p>
                </div>
                <button
                    type="button"
                    className={TRAINER_AGENDA_MONTH_NAV_BTN}
                    aria-label={TRAINER_AGENDA_COPY.monthNext}
                    onClick={() => onMonthChange(new Date(year, month + 1, 1))}
                >
                    <ChevronRight aria-hidden />
                </button>
            </div>
            <div className={TRAINER_AGENDA_WEEKDAYS}>
                {TRAINER_AGENDA_WEEKDAY_LABELS.map((label) => (
                    <div key={label} className={TRAINER_AGENDA_WEEKDAY}>
                        {label}
                    </div>
                ))}
            </div>
            <div className={TRAINER_AGENDA_DAYS}>
                {cells.map((cell, index) => {
                    if (!cell) return <div key={`blank-${index}`} className={TRAINER_AGENDA_DAY_BLANK} />;
                    const dayISO = toLocalISO(cell);
                    const daySessions = appointmentsOnDay(sessions, dayISO);
                    const live = liveAppointmentCount(daySessions);
                    const cancelled = daySessions.length - live;
                    const hasCancelled = cancelled > 0;
                    const isSelected = dayISO === selectedDay;
                    const isToday = dayISO === todayISO;
                    return (
                        <button
                            key={dayISO}
                            type="button"
                            aria-label={trainerAgendaDayAria(dayISO, live, cancelled)}
                            aria-pressed={isSelected}
                            onClick={() => onSelectDay(dayISO)}
                            className={cn(
                                TRAINER_AGENDA_DAY,
                                live > 0 && TRAINER_AGENDA_DAY_BUSY,
                                isToday && TRAINER_AGENDA_DAY_TODAY,
                                isSelected && TRAINER_AGENDA_DAY_SELECTED,
                            )}
                        >
                            {cell.getDate()}
                            {live > 0 ? <span className={TRAINER_AGENDA_DAY_DOT} aria-hidden /> : null}
                            {live === 0 && hasCancelled ? (
                                <span className={TRAINER_AGENDA_DAY_DOT_CANCELLED} aria-hidden />
                            ) : null}
                        </button>
                    );
                })}
            </div>
        </section>
    );
};
