/**
 * Tags RTK al crear o responder feedback de sesión.
 * getClientFeedback etiqueta FEEDBACK-${clientId}; getSessionFeedback etiqueta FEEDBACK.
 * Invalidar solo uno deja la lista del atleta (vista previa) con el botón antiguo.
 */

import { ATHLETE_WEEKLY_SUMMARY_TAG } from "./athleteWeeklySummaryTags";

export type SessionFeedbackInvalidationTag =
    | { type: "TrainingSession"; id: string | number }
    | { type: "Client"; id: string | number }
    | { type: "InboxNotification"; id: string }
    | typeof ATHLETE_WEEKLY_SUMMARY_TAG;

export function getCreateSessionFeedbackInvalidationTags(
    sessionId: number,
    clientId: number,
): SessionFeedbackInvalidationTag[] {
    return [
        { type: "TrainingSession", id: sessionId },
        { type: "TrainingSession", id: `REPORT_${sessionId}` },
        { type: "Client", id: clientId },
        { type: "Client", id: `SESSIONS-${clientId}` },
        { type: "Client", id: "FEEDBACK" },
        { type: "Client", id: `FEEDBACK-${clientId}` },
        { type: "InboxNotification", id: "LIST" },
        { type: "InboxNotification", id: "COUNT" },
        ATHLETE_WEEKLY_SUMMARY_TAG,
    ];
}

export function getUpdateFeedbackTrainerResponseInvalidationTags(
    clientId: number,
): SessionFeedbackInvalidationTag[] {
    return [
        { type: "Client", id: clientId },
        { type: "Client", id: "FEEDBACK" },
        { type: "Client", id: `FEEDBACK-${clientId}` },
        { type: "Client", id: "RECENT_ACTIVITY" },
        { type: "InboxNotification", id: "LIST" },
        { type: "InboxNotification", id: "COUNT" },
    ];
}
