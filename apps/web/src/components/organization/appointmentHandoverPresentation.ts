/**
 * appointmentHandoverPresentation.ts — Clases de las citas que pasan de un entrenador a otro.
 * Contexto: mismas filas y separadores que el portal de empresa.
 * Notas de mantenimiento: en móvil las acciones van debajo del texto y su primera letra queda en
 * la misma línea vertical que él (-ml-3 quita el relleno del botón de texto). En táctil todo
 * lo que se pulsa mide 44 px.
 * @author Frontend Team
 * @since 9.2.0
 */

import { ORG_PORTAL_META } from "./organizationPortalPresentation";

export const APPOINTMENT_GROUP = "flex flex-col gap-3 border-t border-border/60 pt-4";
export const APPOINTMENT_GROUP_TITLE =
    "text-sm font-medium text-foreground outline-none";
export const APPOINTMENT_LIST = "flex flex-col";
export const APPOINTMENT_ROW =
    "flex min-w-0 flex-col gap-3 border-t border-border/60 py-3 first:border-t-0 first:pt-0 last:pb-0";
export const APPOINTMENT_ROW_MAIN =
    "flex min-w-0 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3";
export const APPOINTMENT_TEXT = "flex min-w-0 flex-col gap-0.5 break-words";
export const APPOINTMENT_WHEN = "text-sm font-medium text-foreground";
export const APPOINTMENT_DETAIL = ORG_PORTAL_META;
export const APPOINTMENT_CLASH = "text-sm text-warning";
export const APPOINTMENT_CHANGE = "text-sm text-foreground";
export const APPOINTMENT_ERROR = "text-sm text-destructive";
export const APPOINTMENT_ACTIONS =
    "-ml-3 flex shrink-0 flex-wrap items-center sm:-mr-3 sm:-mt-2 sm:ml-0 [&_button]:min-h-touch sm:[&_button]:min-h-0";
export const APPOINTMENT_EDITOR = "flex flex-col gap-3";
export const APPOINTMENT_EDITOR_FIELDS =
    "grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 [&_button]:min-h-touch [&_select]:min-h-touch sm:[&_button]:min-h-0 sm:[&_select]:min-h-0";
export const APPOINTMENT_EDITOR_LABEL = "mb-1 block text-sm font-medium text-foreground";
export const APPOINTMENT_EDITOR_ACTIONS =
    "flex justify-end [&_button]:min-h-touch sm:[&_button]:min-h-0";

/** Más de estas y la lista de las que pasan se pliega. */
export const APPOINTMENTS_SHOWN = 5;
