/**
 * clientLeavePresentation.ts — Textos de baja, desvincular y deshacer.
 * organizationPortalPresentation.ts está en 386 líneas y no puede pasar de 400.
 */

import type { LeaveReason } from "@nexia/shared";

export const LEAVE_UNDO_MS = 8000;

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
export const UNLINK_BODY = "El cliente sigue en la empresa. Deja de ser su responsable.";
export const UNLINK_ZONE_BODY =
    "Desvincular este cliente. El cliente sigue en la empresa. Deja de ser su responsable.";

export const LEFT_SECTION_TITLE = "De baja";
export const LEFT_RECORD_TITLE = "Cliente de baja";
export const REACTIVATE_TITLE = "Volver a dar de alta";
export const REACTIVATE_BODY = "Vuelve a entrenar con este cliente.";
export const REASON_LABEL = "Motivo";
export const REASON_NONE = "Sin motivo";
export const NOTE_LABEL = "Nota";
export const SERVICE_ZONE_TITLE = "Zona de peligro";

export const LEAVE_REASON_OPTIONS: { value: LeaveReason; label: string }[] = [
    { value: "price", label: "Precio" },
    { value: "time", label: "Tiempo" },
    { value: "result", label: "Resultado" },
    { value: "moved", label: "Se muda" },
    { value: "health", label: "Salud" },
    { value: "other", label: "Otro" },
];
