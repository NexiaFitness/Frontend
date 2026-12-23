/**
 * orgClientHistoryPresentation.ts — Textos de la ficha cliente empresa (F5).
 */

import {
    TRAINING_SESSION_STATUS_LABELS,
    type TrainingSessionStatus,
} from "@nexia/shared/types/trainingSessions";
import { cn } from "@/lib/utils";
import { ORG_PORTAL_BLOCK_TITLE, ORG_PORTAL_META, ORG_PORTAL_SECTION } from "./organizationPortalPresentation";

export const ORG_CLIENT_HISTORY_BACK = "Volver a Clientes";
export const ORG_CLIENT_HISTORY_BACK_SHORT = "Clientes";
export const ORG_CLIENT_HISTORY_FIRST_SESSION = "Primera sesión";
export const ORG_CLIENT_HISTORY_TIMELINE = "Historial";
export const ORG_CLIENT_HISTORY_WEEKS = "Constancia";
export const ORG_CLIENT_HISTORY_WEEKS_HINT =
    "Cumplimiento por semana. Una semana con menos de 4 sesiones debidas queda sin dato.";
export const ORG_CLIENT_HISTORY_RATINGS = "Valoraciones";
export const ORG_CLIENT_HISTORY_UPCOMING = "Por delante";
export const ORG_CLIENT_HISTORY_UPCOMING_HINT =
    "Sesiones de entrenamiento de los próximos 14 días. Las citas van aparte.";
export const ORG_CLIENT_HISTORY_NO_UPCOMING =
    "No hay sesiones de entrenamiento en los próximos 14 días.";
export const ORG_CLIENT_HISTORY_NO_WEEKS = "Aún no hay semanas con 4 sesiones o más.";
export const ORG_CLIENT_HISTORY_NO_RATINGS = "Sin valoraciones.";
export const ORG_CLIENT_HISTORY_NO_EVENTS = "Sin cambios registrados.";
export const ORG_CLIENT_HISTORY_FOLLOWED = "Con seguimiento";
export const ORG_CLIENT_HISTORY_NOT_FOLLOWED = "Sin seguimiento aún";
export const ORG_CLIENT_HISTORY_ERROR = "No se pudo cargar la ficha de este cliente.";
export const ORG_CLIENT_HISTORY_MISSING = "Cliente no encontrado en esta empresa.";
export const ORG_CLIENT_HISTORY_PANEL_LINK = "Ver ficha completa";

export const ORG_CLIENT_HISTORY_SECTION_TITLE = ORG_PORTAL_BLOCK_TITLE;
export const ORG_CLIENT_HISTORY_META = ORG_PORTAL_META;

/** El entrenador es la columna derecha en escritorio; antes, va arriba. */
export const ORG_CLIENT_HISTORY_LAYOUT = "grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_21.25rem] lg:items-start lg:gap-6";
export const ORG_CLIENT_HISTORY_ROW =
    "flex items-baseline justify-between gap-3 border-t border-border/60 py-2.5 first:border-t-0 first:pt-0 last:pb-0";
export const ORG_CLIENT_HISTORY_EMPTY_ROW = ORG_CLIENT_HISTORY_ROW;

export const ORG_CLIENT_FIGURES = cn(ORG_PORTAL_SECTION, "grid grid-cols-2 gap-4 md:grid-cols-4");
export const ORG_CLIENT_FIGURE_LABEL = "text-xs text-muted-foreground";
export const ORG_CLIENT_FIGURE_VALUE = "mt-1 break-words text-base font-semibold text-foreground";

export function orgClientHistoryCount(count: number, one: string, many: string): string {
    return `${count} ${count === 1 ? one : many}`;
}

/** El estado de la sesión en español; uno desconocido no se enseña en código. */
export function orgClientHistorySessionStatus(status: string): string {
    return TRAINING_SESSION_STATUS_LABELS[status as TrainingSessionStatus] ?? "Programada";
}
