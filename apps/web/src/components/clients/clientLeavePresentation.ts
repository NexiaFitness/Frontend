/**
 * clientLeavePresentation.ts — Textos del servicio: baja, pausa, desvincular y deshacer.
 * organizationPortalPresentation.ts ya pasa de 400 líneas y no puede crecer.
 * La nota libre de la baja nunca se pinta en la empresa: solo el motivo.
 */

import type { LeaveReason } from "@nexia/shared";

export const LEAVE_UNDO_MS = 8000;

/** Título de una ventana sobre alguien. El botón que la abre y el que confirma dicen solo la acción. */
export function actionTitle(action: string, who: string): string {
    return `${action} a ${who}`;
}

export const LEAVE_TITLE = "Dar de baja";
export const LEAVE_CONFIRM = "Dar de baja";
export const LEAVE_PERSONAL_BODY =
    "Deja de entrenar con este cliente. Los datos se quedan y puedes volver a darle de alta.";
export const LEAVE_COMPANY_BODY =
    "Deja de entrenar en esta empresa. Los datos se quedan y se puede volver a darle de alta.";
export const LEAVE_UNDO_TITLE = "Cliente dado de baja";
export const LEAVE_UNDO_ACTION = "Deshacer";

export const UNLINK_TITLE = "Desvincular cliente";
export const UNLINK_CONFIRM = "Desvincular";

export function unlinkedLabel(clientName: string): string {
    return `Ya no entrenas a ${clientName}.`;
}

export const UNLINK_BODY =
    "El cliente sigue en la empresa. Dejas de ser su responsable y deja de salir en tu lista.";
export const UNLINK_RECOVERY_HINT =
    "No es dar de baja: no podrás recuperarlo con «Volver a dar de alta». Para entrenarlo otra vez, alguien con permiso debe asignarte o reasignarte el cliente en Clientes del portal de la empresa.";
export const SERVICE_ZONE_COMPANY_BODY =
    "Dar de baja termina el entrenamiento en esta empresa. Los datos se quedan y puedes volver a darle de alta cuando quieras.";
export const SERVICE_ZONE_COMPANY_UNLINK =
    "Desvincular solo te quita como responsable. El cliente sigue activo en la empresa.";

export const LEFT_SECTION_TITLE = "De baja";
export const LEFT_VIEW_RECORD = "Ver ficha";
export const LEFT_RECORD_TITLE = "Cliente de baja";
/** Banner ficha en baja (solo lectura; reactivar en zona de servicio). */
export const LEFT_RECORD_BANNER_BODY =
    "Esta ficha está en solo lectura. Para volver a entrenar con este cliente, usa «Volver a dar de alta» al final de la página.";
export const REACTIVATE_TITLE = "Volver a dar de alta";
export const REACTIVATE_BODY = "Vuelve a entrenar con este cliente.";
/** Mientras se lee el nombre. */
export const REACTIVATE_SAME_TRAINER = "su entrenador";
/** Quien lleva el centro no entrena: se le dice con quién vuelve. */
export function reactivateBody(leads: boolean, trainerName: string | null): string {
    if (!leads) return "Vuelves a ser su entrenador.";
    return trainerName == null ? "Vuelve sin entrenador." : `Vuelve con ${trainerName}.`;
}
export const REACTIVATE_READING = "Comprobando su centro y su entrenador";
export const REACTIVATE_CLOSE = "Cerrar";
export const REASON_LABEL = "Motivo";
export const REASON_PLACEHOLDER = "Elige un motivo";
export const REASON_HINT = "Obligatorio. Si no lo sabes, elige «Prefiere no decirlo».";
export const NOTE_LABEL = "Nota (opcional)";
export const LEAVE_LOADING = "Dando de baja…";
export const LEAVE_UNDO_FAILED = "No se pudo deshacer la baja.";
export const SERVICE_ZONE_TITLE = "Zona de peligro";

export const LEAVE_REASON_OPTIONS: { value: LeaveReason; label: string }[] = [
    { value: "price", label: "Precio" },
    { value: "time", label: "Tiempo" },
    { value: "result", label: "Resultado" },
    { value: "moved", label: "Se muda" },
    { value: "health", label: "Salud" },
    { value: "other", label: "Otro" },
    { value: "prefer_not", label: "Prefiere no decirlo" },
];

export const SERVICE_LABEL = "Servicio";
export const SERVICE_ACTIVE_LABEL = "En servicio";
export const SERVICE_PAUSED_LABEL = "En pausa";
export const PAUSE_ACTION = "Pausar";
export const RESUME_ACTION = "Reanudar";
export const PAUSE_LOADING = "Pausando…";
export const RESUME_LOADING = "Reanudando…";
export const PAUSE_CONFIRM_BODY =
    "Deja de contar como activo y no se le piden sesiones mientras dure. Puedes reanudarlo cuando quieras.";
export const RESUME_CONFIRM_BODY =
    "Vuelve a contar como activo y se le piden sesiones.";
export function pausedBody(hasTrainer: boolean): string {
    const keeps = hasTrainer ? "Sigue con su entrenador y su acceso." : "Conserva su acceso.";
    return `${keeps} No cuenta como activo y no se le piden sesiones mientras dure.`;
}
export const PAUSED_ZONE_BODY = `Este cliente está en pausa. ${pausedBody(false)}`;
