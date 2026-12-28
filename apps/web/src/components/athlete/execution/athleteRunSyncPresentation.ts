/**
 * athleteRunSyncPresentation.ts — Copy y clases del aviso de cola rechazada en /run.
 */

export const ATHLETE_RUN_SYNC_REJECTED_TITLE = "Hay un registro que no se ha enviado";

export const ATHLETE_RUN_SYNC_REJECTED_BODY =
    "El servidor no lo aceptó. Lo registrado sigue en el móvil. La sesión no se cierra hasta que lo corrijas o lo reintentes. Si lo descartas, se pierde y la sesión sigue abierta.";

export const ATHLETE_RUN_SYNC_REJECTED_BODY_WITH_EFFORT =
    "El servidor no lo aceptó. Lo registrado sigue en el móvil. La sesión no se cierra hasta que lo corrijas o lo reintentes. Si el esfuerzo no es válido, puedes enviarlo sin esfuerzo. Si lo descartas, se pierde y la sesión sigue abierta.";

export const ATHLETE_RUN_SYNC_RETRY_LABEL = "Reintentar envío";

export const ATHLETE_RUN_SYNC_STRIP_EFFORT_LABEL = "Enviar sin esfuerzo";

export const ATHLETE_RUN_SYNC_DISCARD_LABEL = "Descartar lo no enviado";

export const ATHLETE_RUN_SYNC_DISCARD_CONFIRM_TITLE = "¿Descartar lo que no se envió?";

export const ATHLETE_RUN_SYNC_DISCARD_CONFIRM_BODY =
    "Se perderán las series, tiempos, notas o registros manuales que siguen solo en el móvil. El entrenador no los verá. La sesión no se cierra: podrás registrar de nuevo o finalizar después.";

export const ATHLETE_RUN_SYNC_WINDOW_TITLE = "El plazo de registro ha cerrado";

export const ATHLETE_RUN_SYNC_WINDOW_BODY =
    "Lo que estaba solo en el móvil se descartó. Esas series, tiempos o notas no están en el servidor.";

export const ATHLETE_RUN_SYNC_ALERT_STACK = "mb-4 space-y-2";

export const ATHLETE_RUN_SYNC_ACTIONS = "flex flex-col gap-2";
