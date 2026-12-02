/**
 * organizationPortalPresentation.ts — Textos y clases del portal de empresa.
 * Contexto: F1-P5b. El shell es el de la plataforma, a todo el ancho del main.
 * Notas de mantenimiento: la ceja reutiliza el token de portal. Las cifras de
 * Inicio se nombran como las devuelve el dashboard, sin la cola de CF2.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { cn } from "@/lib/utils";
import { NEXIA_PORTAL_PAGE_EYEBROW } from "@/components/athlete/account/athleteSettingsPresentation";
import { PLATFORM_PAGE_SHELL } from "@/components/ui/surface/platformPremiumPresentation";
import type { OrgDashboardMetrics } from "@nexia/shared";

export const ORG_PORTAL_PAGE = PLATFORM_PAGE_SHELL;

export const ORG_PORTAL_STACK = "flex w-full min-w-0 flex-col gap-6";

export const ORG_PORTAL_EYEBROW = NEXIA_PORTAL_PAGE_EYEBROW;

export const ORG_PORTAL_KPI_GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5";

export const ORG_PORTAL_TITLE = "mb-6";

export const ORG_PORTAL_EYEBROW_LABEL = "Empresa";

export const ORG_HOME_TITLE = "Inicio";

export const ORG_CLIENTS_TITLE = "Clientes";

export const ORG_TEAM_TITLE = "Equipo";

export const ORG_SETTINGS_TITLE = "Ajustes";

export const ORG_SETTINGS_INTRO = "Centros de la empresa.";

export const ORG_CLIENTS_SEARCH_LABEL = "Buscar cliente";

export const ORG_CLIENTS_SEARCH_PLACEHOLDER = "Nombre o correo";

export const ORG_TEAM_SEARCH_LABEL = "Buscar entrenador";

export const ORG_TEAM_SEARCH_PLACEHOLDER = "Nombre";

export const ORG_SITE_FILTER_LABEL = "Sede";

export const ORG_SITE_FILTER_ALL = "Todas las sedes";

export const ORG_FILTER_CLEAR = "Limpiar filtros";

export const ORG_CLIENTS_CAPTION = "Clientes de la empresa";

export const ORG_TEAM_CAPTION = "Equipo de la empresa";

export const ORG_SETTINGS_CAPTION = "Centros de la empresa";

export const ORG_COLUMN_NAME = "Nombre";

export const ORG_COLUMN_LAST_NAME = "Apellidos";

export const ORG_COLUMN_EMAIL = "Correo";

export const ORG_COLUMN_SITE = "Centro";

export const ORG_COLUMN_CLIENTS = "Clientes";

export const ORG_COLUMN_PLANS = "Planes";

export const ORG_COLUMN_SESSIONS = "Sesiones";

export const ORG_COLUMN_ADDRESS = "Dirección";

export const ORG_EMPTY_CLIENTS_TITLE = "Todavía no hay clientes";

export const ORG_EMPTY_CLIENTS_BODY = "Cuando un entrenador tenga clientes, aparecerán aquí.";

export const ORG_EMPTY_CLIENTS_ACTION = "Ir a Equipo";

export const ORG_EMPTY_FILTER_TITLE = "Ningún resultado coincide";

export const ORG_EMPTY_FILTER_BODY = "Prueba con otro nombre o limpia los filtros.";

export const ORG_EMPTY_TEAM_TITLE = "Todavía no hay entrenadores";

export const ORG_EMPTY_TEAM_BODY = "El equipo de la empresa aparecerá aquí.";

export const ORG_EMPTY_GYMS_TITLE = "Todavía no hay centros";

export const ORG_EMPTY_GYMS_BODY = "Los centros de la empresa aparecerán aquí.";

export const ORG_NO_MAIL = "Sin correo";

export const ORG_NO_SITE = "Sin centro";

export const ORG_NO_NAME = "Sin nombre";

export const ORG_NO_ADDRESS = "Sin dirección";

export const ORG_HOME_METRICS: ReadonlyArray<{
    key: keyof Omit<OrgDashboardMetrics, "org_id">;
    label: string;
}> = [
    { key: "total_trainers", label: "Entrenadores" },
    { key: "total_clients", label: "Clientes" },
    { key: "total_training_plans", label: "Planes" },
    { key: "total_training_sessions", label: "Sesiones de plan" },
    { key: "total_standalone_sessions", label: "Sesiones sueltas" },
];

export function orgCountLabel(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
}

export function orgPersonName(nombre: string, apellidos: string): string {
    const name = `${nombre} ${apellidos}`.trim();
    return name.length > 0 ? name : ORG_NO_NAME;
}

export const ORG_PORTAL_INTRO = cn("text-sm text-muted-foreground");
