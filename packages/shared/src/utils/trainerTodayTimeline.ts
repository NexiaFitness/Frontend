/**
 * trainerTodayTimeline.ts — Coloca el día del entrenador respecto a la hora actual.
 * Contexto: Inicio. Parte de mergeTrainerTodayItems, que ya une sesiones y citas por hora.
 * Notas de mantenimiento: lo hecho se separa; lo pasado sin cerrar sigue pendiente. Una sesión
 * sin hora no compite por ser la siguiente. Los minutos son del día local.
 * @author Frontend Team
 * @since 10.2.0
 */

import type { TrainerTodayItem } from "./trainerTodayItems";

/** `overdue`: su hora pasó y nadie la ha cerrado. `next`: solo la primera que viene. */
export type TrainerTodayPhase = "overdue" | "current" | "next" | "later" | "untimed";

export interface TrainerTodayEntry {
    item: TrainerTodayItem;
    phase: TrainerTodayPhase;
    /** Minutos que faltan. `null` si ya empezó o no tiene hora. */
    minutesUntil: number | null;
}

export interface TrainerTodayTimeline {
    done: TrainerTodayItem[];
    overdue: TrainerTodayEntry[];
    /** En curso, siguiente y resto, por hora. */
    upcoming: TrainerTodayEntry[];
    untimed: TrainerTodayEntry[];
}

const MINUTES_PER_DAY = 24 * 60;

export function minutesOfDay(clock: string | null | undefined): number | null {
    const match = /^(\d{1,2}):(\d{2})/.exec(clock ?? "");
    if (!match) return null;
    const minutes = Number(match[1]) * 60 + Number(match[2]);
    return minutes < MINUTES_PER_DAY ? minutes : null;
}

function isDone(item: TrainerTodayItem): boolean {
    const status = item.kind === "training" ? item.session.status : item.appointment.status;
    return status === "completed";
}

function startOf(item: TrainerTodayItem): number | null {
    return minutesOfDay(
        item.kind === "training" ? item.session.session_time : item.appointment.start_time,
    );
}

/** Sin duración conocida acaba cuando empieza: no se inventa que siga en curso. */
function endOf(item: TrainerTodayItem, start: number): number {
    if (item.kind === "training") {
        return start + (item.session.planned_duration ?? 0);
    }
    const end = minutesOfDay(item.appointment.end_time);
    if (end == null) return start;
    return end < start ? MINUTES_PER_DAY : end;
}

export function buildTrainerTodayTimeline(
    items: readonly TrainerTodayItem[],
    nowMinutes: number,
): TrainerTodayTimeline {
    const timeline: TrainerTodayTimeline = { done: [], overdue: [], upcoming: [], untimed: [] };
    let nextTaken = false;

    for (const item of items) {
        if (isDone(item)) {
            timeline.done.push(item);
            continue;
        }
        const start = startOf(item);
        if (start == null) {
            timeline.untimed.push({ item, phase: "untimed", minutesUntil: null });
            continue;
        }
        if (start >= nowMinutes) {
            timeline.upcoming.push({
                item,
                phase: nextTaken ? "later" : "next",
                minutesUntil: start - nowMinutes,
            });
            nextTaken = true;
            continue;
        }
        if (nowMinutes < endOf(item, start)) {
            timeline.upcoming.push({ item, phase: "current", minutesUntil: null });
            continue;
        }
        timeline.overdue.push({ item, phase: "overdue", minutesUntil: null });
    }

    return timeline;
}

/** «En 40 min», «En 2 h», «En 2 h 10 min». */
export function formatMinutesUntil(minutes: number): string {
    if (minutes <= 0) return "Ahora";
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours === 0) return `En ${rest} min`;
    return rest === 0 ? `En ${hours} h` : `En ${hours} h ${rest} min`;
}
