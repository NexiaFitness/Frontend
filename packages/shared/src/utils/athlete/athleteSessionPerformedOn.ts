/**
 * R-35 — día real (performed_on) sin confundirlo con el día de sincronización.
 */

import {
    formatAthleteSessionPreviewDate,
    toLocalDateKey,
} from "./athleteSessionUtils";

export function isFutureSessionDate(
    sessionDate: string | null | undefined,
    today = new Date()
): boolean {
    if (!sessionDate) return false;
    return sessionDate > toLocalDateKey(today);
}

/**
 * Primera vez que el atleta registra: enviar performed_on explícito.
 * - Sesión futura hecha hoy → hoy (dispositivo).
 * - Sesión de hoy o pasada → session_date (no el día en que sincroniza tarde).
 */
export function resolvePerformedOnForAthleteRegistration(args: {
    sessionDate: string | null | undefined;
    sessionPerformedOn?: string | null;
    deviceToday?: Date;
}): string | undefined {
    if (args.sessionPerformedOn) {
        return undefined;
    }
    if (!args.sessionDate) {
        return toLocalDateKey(args.deviceToday);
    }
    const todayIso = toLocalDateKey(args.deviceToday);
    if (isFutureSessionDate(args.sessionDate, args.deviceToday)) {
        return todayIso;
    }
    return args.sessionDate;
}

export function futureSessionEarlyWarningCopy(sessionDate: string): string {
    const label = formatAthleteSessionPreviewDate(sessionDate);
    return `Esta sesión es del ${label}. Si la haces hoy, se guardará como hecha hoy. El día previsto no cambia.`;
}