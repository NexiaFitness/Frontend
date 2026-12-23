/**
 * orgClientHistoryPresentation.ts — Textos de la ficha cliente empresa (F5).
 */

import {
    TRAINING_SESSION_STATUS_LABELS,
    type TrainingSessionStatus,
} from "@nexia/shared/types/trainingSessions";
import { ORG_PORTAL_BLOCK_TITLE, ORG_PORTAL_META } from "./organizationPortalPresentation";

export const ORG_CLIENT_HISTORY_BACK = "Volver a Clientes";
export const ORG_CLIENT_HISTORY_WITH_COMPANY = "Con la empresa";
export const ORG_CLIENT_HISTORY_SINCE = "Desde";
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
/** En la ficha conviven con las citas: aquí se dice cuál de las dos es. */
export const ORG_CLIENT_HISTORY_NEXT_TRAINING = "Próxima sesión de entrenamiento";
export const ORG_CLIENT_HISTORY_FOLLOWED = "Con seguimiento";
export const ORG_CLIENT_HISTORY_NOT_FOLLOWED = "Sin seguimiento aún";
export const ORG_CLIENT_HISTORY_LOADING = "Cargando ficha…";
export const ORG_CLIENT_HISTORY_ERROR = "No se pudo cargar la ficha de este cliente.";
export const ORG_CLIENT_HISTORY_MISSING = "Cliente no encontrado en esta empresa.";
export const ORG_CLIENT_HISTORY_PANEL_LINK = "Ver ficha completa";

export const ORG_CLIENT_HISTORY_SECTION_TITLE = ORG_PORTAL_BLOCK_TITLE;
export const ORG_CLIENT_HISTORY_META = ORG_PORTAL_META;

/** El estado de la sesión en español; uno desconocido no se enseña en código. */
export function orgClientHistorySessionStatus(status: string): string {
    return TRAINING_SESSION_STATUS_LABELS[status as TrainingSessionStatus] ?? "Programada";
}
