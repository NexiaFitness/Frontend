/**
 * athleteRunSyncPresentation.ts — Copy y clases del aviso de cola rechazada en /run.
 */

export const ATHLETE_RUN_SYNC_REJECTED_TITLE = "El servidor rechazó un registro";

export const ATHLETE_RUN_SYNC_REJECTED_BODY =
    "Ese registro no se ha aceptado. Sigue en el móvil. La sesión no se cierra hasta que lo corrijas, lo reintentes o lo descartes.";

export const ATHLETE_RUN_SYNC_REJECTED_BODY_WITH_EFFORT =
    "Ese registro no se ha aceptado. Sigue en el móvil. La sesión no se cierra hasta que lo corrijas, lo reintentes o lo descartes. Si el esfuerzo no es válido, puedes enviarlo sin esfuerzo.";

export const ATHLETE_RUN_SYNC_PENDING_TITLE = "Pendiente de enviar";

export const ATHLETE_RUN_SYNC_PENDING_BODY =
    "Hay registros guardados en el móvil que aún no han llegado al servidor. Se enviarán al recuperar la red. Esto no es un rechazo.";

export const ATHLETE_RUN_SYNC_RETRY_LABEL = "Reintentar envío";

export const ATHLETE_RUN_SYNC_STRIP_EFFORT_LABEL = "Enviar sin esfuerzo";

export const ATHLETE_RUN_SYNC_DISCARD_LABEL = "Descartar lo rechazado";

export const ATHLETE_RUN_SYNC_DISCARD_CONFIRM_TITLE = "¿Descartar lo rechazado?";

export function athleteRunDiscardConfirmBody(labels: readonly string[]): string {
    const named =
        labels.length === 0
            ? "Se perderá el registro que el servidor rechazó."
            : labels.length === 1
              ? `Se perderá: ${labels[0]}.`
              : `Se perderán: ${labels.join("; ")}.`;
    return `${named} Lo válido que sigue pendiente de enviar no se toca. El entrenador no verá lo descartado. La sesión no se cierra: podrás registrar de nuevo o finalizar después.`;
}

export const ATHLETE_RUN_SYNC_AUTH_TITLE = "Entra de nuevo";

export const ATHLETE_RUN_SYNC_AUTH_BODY =
    "Tu sesión ha caducado. Lo guardado en el móvil se queda. Entra de nuevo para enviarlo.";

export const ATHLETE_RUN_SYNC_AUTH_LOGIN_LABEL = "Entrar de nuevo";

export const ATHLETE_RUN_SYNC_FORBIDDEN_TITLE = "No se pudo enviar";

export const ATHLETE_RUN_SYNC_FORBIDDEN_BODY =
    "Lo guardado en el móvil se queda. Si sigue así, entra de nuevo.";

export const ATHLETE_RUN_SYNC_SESSION_CLOSED_TITLE = "Esta sesión ya no admite registro";

export const ATHLETE_RUN_SYNC_SESSION_CLOSED_BODY =
    "Se canceló o se saltó. Las series que solo estaban en el móvil no se han enviado. Siguen en el móvil. No se borran solas.";

export const ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_LABEL = "Descartar lo que no se pudo enviar";

export const ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_TITLE = "¿Descartar lo que no se pudo enviar?";

export const ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_BODY =
    "Se perderán las series, tiempos o notas que solo estaban en el móvil. El entrenador no las verá. Lo ya enviado no se toca.";

export const ATHLETE_RUN_SYNC_WINDOW_TITLE = "El plazo de registro ha cerrado";

export const ATHLETE_RUN_SYNC_WINDOW_BODY =
    "Lo que estaba solo en el móvil se descartó. Esas series, tiempos o notas no están en el servidor.";

export const ATHLETE_RUN_LOGGER_DRAFT_TITLE = "Sin guardar todavía";

export const ATHLETE_RUN_LOGGER_DRAFT_BODY =
    "Lo que escribiste sigue aquí. Confírmalo en este paso para registrarlo. Hasta entonces no cuenta como hecho.";

export const ATHLETE_RUN_SYNC_ALERT_STACK = "relative z-50 mb-4 space-y-2";

export const ATHLETE_RUN_SYNC_ACTIONS = "flex flex-col gap-2";
