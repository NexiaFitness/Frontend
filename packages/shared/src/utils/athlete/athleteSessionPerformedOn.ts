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
 * Primera vez que el atleta registra: enviar performed_on solo cuando lo sabemos.
 * - Sesión futura hecha hoy → hoy (dispositivo).
 * - Sesión de hoy o pasada → no enviar (no inventar session_date ni día de sincronización).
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
        return undefined;
    }
    const deviceToday = args.deviceToday ?? new Date();
    if (isFutureSessionDate(args.sessionDate, deviceToday)) {
        return toLocalDateKey(deviceToday);
    }
    return undefined;
}

/** Sella en el primer POST (no al abrir la sesión) — ver R-35. */
export function consumeRegistrationPerformedOnForPost(args: {
    frozenRef: { current: string | undefined };
    sessionDate: string | null | undefined;
    sessionPerformedOn?: string | null;
    deviceToday?: Date;
}): string | undefined {
    if (args.sessionPerformedOn) {
        return undefined;
    }
    if (args.frozenRef.current !== undefined) {
        return args.frozenRef.current || undefined;
    }
    const resolved = resolvePerformedOnForAthleteRegistration({
        sessionDate: args.sessionDate,
        sessionPerformedOn: args.sessionPerformedOn,
        deviceToday: args.deviceToday ?? new Date(),
    });
    args.frozenRef.current = resolved ?? "";
    return resolved;
}

export function futureSessionEarlyWarningCopy(sessionDate: string): string {
    const label = formatAthleteSessionPreviewDate(sessionDate);
    return `Esta sesión es del ${label}. Si la haces hoy, se guardará como hecha hoy. El día previsto no cambia.`;
}