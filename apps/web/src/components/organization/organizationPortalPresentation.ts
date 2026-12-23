/**
 * organizationPortalPresentation.ts — Textos y clases del portal de empresa.
 * Contexto: F1-P5b. El shell es el de la plataforma, a todo el ancho del main.
 * Notas de mantenimiento: la ceja reutiliza el token de portal. Las cuatro
 * cifras de Inicio son las de PD-DIR-01, no los cinco conteos del dashboard.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { cn } from "@/lib/utils";
import { NEXIA_PORTAL_PAGE_EYEBROW } from "@/components/athlete/account/athleteSettingsPresentation";
import { NEXIA_KPI_GRID, NEXIA_KPI_GRID_CELL } from "@/components/ui/cards/nexiaKpiCardPresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import { PLATFORM_PAGE_SHELL } from "@/components/ui/surface/platformPremiumPresentation";

export const ORG_PORTAL_PAGE = PLATFORM_PAGE_SHELL;

export const ORG_PORTAL_STACK = "flex w-full min-w-0 flex-col gap-6";

export const ORG_PORTAL_EYEBROW = NEXIA_PORTAL_PAGE_EYEBROW;

export const ORG_PORTAL_KPI_GRID = NEXIA_KPI_GRID;

/** Estadísticas: cuatro tarjetas según spec 19 §3.1. */
export const ORG_STATISTICS_KPI_GRID =
    "grid grid-cols-2 items-stretch gap-3 sm:gap-4 xl:grid-cols-4";

export const ORG_PORTAL_KPI_GRID_CELL = NEXIA_KPI_GRID_CELL;

export const ORG_HOME_SPLIT = "grid grid-cols-1 items-start gap-4 lg:grid-cols-3";

export const ORG_HOME_QUEUE = "lg:col-span-2";

export const ORG_PORTAL_SECTION = cn(NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP, "relative flex flex-col gap-3 p-4");

export const ORG_PORTAL_SECTION_HEAD = "flex items-start justify-between gap-3";

export const ORG_PORTAL_SECTION_TITLE = "m-0 text-sm font-medium leading-snug text-foreground";

/** Enlace de cabecera: mismo azul y misma línea que el título. No es un botón de 36 px. */
export const ORG_PORTAL_HEADER_LINK =
    "inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary";

/**
 * Bloque con cabecera + contenido sin un único envoltorio glass (p. ej. rejilla de tarjetas en Inicio).
 * gap-1.5 cabecera → hijos: las tarjetas ya llevan p-4; con gap-3 el título queda “flotando” frente a
 * ORG_PORTAL_SECTION, donde el título vive dentro del mismo glass que la lista (solo gap-3).
 */
export const ORG_PORTAL_BLOCK = "flex w-full min-w-0 flex-col gap-1.5";

export const ORG_PORTAL_BLOCK_HEAD = cn(ORG_PORTAL_SECTION_HEAD, "items-center");

export const ORG_PORTAL_BLOCK_BODY = "flex min-w-0 flex-col gap-3";

export const ORG_PORTAL_BLOCK_TITLE = ORG_PORTAL_SECTION_TITLE;

export const ORG_PORTAL_ROW = "flex min-w-0 flex-col gap-1 border-t border-border/60 py-3 first:border-t-0 first:pt-0";

export const ORG_PORTAL_ROW_MAIN = "flex min-w-0 items-start justify-between gap-3";

export const ORG_PORTAL_META = "text-sm text-muted-foreground";

export const ORG_PORTAL_TITLE = "mb-6";

export const ORG_PORTAL_EYEBROW_LABEL = "Empresa";

export const ORG_HOME_TITLE = "Inicio";

export const ORG_CLIENTS_TITLE = "Clientes";

export const ORG_TEAM_TITLE = "Equipo";

export const ORG_SETTINGS_TITLE = "Ajustes";

export const ORG_SETTINGS_TABS_LABEL = "Secciones de ajustes";

export const ORG_SETTINGS_TAB_COMPANY = "Empresa";

export const ORG_SETTINGS_TAB_SITES = "Centros";

export const ORG_SETTINGS_COMPANY_INTRO = "Nombre y datos de la empresa.";

export const ORG_SETTINGS_INTRO = "Centros de la empresa.";

export const ORG_COMPANY_NAME = "Nombre";

export const ORG_COMPANY_DESCRIPTION = "Descripción";

export const ORG_COMPANY_BILLING_EMAIL = "Correo de facturación";

export const ORG_COMPANY_SAVE = "Guardar cambios";

export const ORG_COMPANY_SAVED = "Datos de la empresa guardados.";

export const ORG_COMPANY_FAILED = "No se pudieron guardar los datos de la empresa.";

export const ORG_COMPANY_EMAIL_INVALID = "El correo no es válido.";

export const ORG_GYM_ADD = "Añadir centro";

export const ORG_GYM_EDIT = "Editar";

export const ORG_GYM_CREATE_TITLE = "Nuevo centro";

export const ORG_GYM_EDIT_TITLE = "Editar centro";

export const ORG_GYM_NAME = "Nombre";

export const ORG_GYM_NAME_REQUIRED = "El nombre es obligatorio.";

export const ORG_GYM_ADDRESS = "Dirección";

export const ORG_GYM_CREATE = "Crear centro";

export const ORG_GYM_SAVE = "Guardar";

export const ORG_GYM_FAILED = "No se pudo guardar el centro.";

export const ORG_GYM_ARCHIVE = "Archivar";

export const ORG_GYM_ARCHIVE_TITLE = "Archivar centro";

export const ORG_GYM_ARCHIVE_BODY =
    "El centro dejará de aparecer en listados operativos. El histórico se conserva. Solo puedes archivarlo si no quedan clientes activos en él.";

export const ORG_GYM_ARCHIVE_CONFIRM = "Archivar centro";

export const ORG_GYM_ARCHIVE_FAILED = "No se pudo archivar el centro.";

export const ORG_GYM_ARCHIVE_BLOCKED_CLIENTS =
    "Aún hay clientes en este centro. Muévelos a otro centro antes de archivar.";

export const ORG_GYM_ONE_SITE =
    "Si abres otro centro, añádelo aquí: los clientes y el equipo se podrán filtrar por centro.";

export const ORG_COLUMN_ACTIONS = "Acciones";

export const ORG_CLIENTS_SEARCH_LABEL = "Buscar cliente";

export const ORG_CLIENTS_SEARCH_PLACEHOLDER = "Nombre del cliente";

export const ORG_TEAM_SEARCH_LABEL = "Buscar entrenador";

export const ORG_TEAM_SEARCH_PLACEHOLDER = "Nombre del entrenador";

export const ORG_CENTER_SELECTOR_LABEL = "Centro";

export const ORG_CENTER_SELECTOR_ALL = "Toda la empresa";

export const ORG_CENTER_SELECTOR_PLACEHOLDER = "Centro";

export const ORG_CENTER_SCOPE_SEE_ALL = "Ver toda la empresa";

export const ORG_CENTER_ACCESS_DENIED = "No tienes acceso a ese centro";

export const ORG_CENTER_SCOPE_BANNER_CLASS =
    "flex flex-col gap-3 rounded-lg border border-border/60 bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between";

export const ORG_FILTER_CLEAR = "Limpiar filtros";

export const ORG_CLIENTS_CAPTION = "Clientes de la empresa";

export const ORG_TEAM_CAPTION = "Equipo de la empresa";

export const ORG_SETTINGS_CAPTION = "Centros de la empresa";

export const ORG_COLUMN_NAME = "Nombre";

export const ORG_COLUMN_LAST_NAME = "Apellidos";

export const ORG_COLUMN_TRAINER = "Entrenador";

export const ORG_COLUMN_STATUS = "Estado";

export const ORG_COLUMN_ADHERENCE = "Cumplimiento 28 días";

export const ORG_COLUMN_LAST_SESSION = "Última sesión";

export const ORG_COLUMN_NEXT_SESSION = "Próxima sesión";

export const ORG_COLUMN_ROLE = "Puesto";

export const ORG_COLUMN_UPCOMING = "Sesiones en 7 días";

export const ORG_COLUMN_WITHOUT_NEXT = "Sin próxima sesión";

export const ORG_COLUMN_SITE = "Centro";

export const ORG_COLUMN_CLIENTS = "Clientes";

export const ORG_COLUMN_ADDRESS = "Dirección";

export const ORG_EMPTY_CLIENTS_TITLE = "Todavía no hay clientes";

export const ORG_EMPTY_CLIENTS_BODY = "Invita a un atleta. Aparece aquí y entra cuando acepta.";

export const ORG_EMPTY_CLIENTS_ACTION = "Invitar atleta";

export const ORG_INVITE_ATHLETE = "Invitar atleta";

export const ORG_INVITE_ATHLETE_TITLE = "Invitar atleta";

export const ORG_INVITE_ATHLETE_BODY = "Entra en la empresa cuando acepta. Si no eliges entrenador, queda sin responsable.";

export const ORG_INVITE_NAME = "Nombre";

export const ORG_INVITE_LAST_NAME = "Apellidos";

export const ORG_INVITE_EMAIL = "Correo";

export const ORG_INVITE_SEND = "Enviar invitación";

export const ORG_INVITE_CANCEL = "Cancelar";

export const ORG_INVITE_NAME_REQUIRED = "El nombre es obligatorio.";

export const ORG_INVITE_EMAIL_REQUIRED = "El correo no es válido.";

export const ORG_INVITE_SENT = "Invitación enviada.";

export const ORG_INVITE_LINK = "En este entorno el enlace también sale aquí.";

export const ORG_INVITE_FAILED = "No se pudo enviar la invitación.";
export const ORG_INVITE_TEAM = "Invitar al equipo";
export const ORG_INVITE_TEAM_TITLE = "Invitar al equipo";
export const ORG_INVITE_TEAM_BODY = "Entra en la empresa cuando acepta. No crea un cliente.";
export const ORG_INVITE_ROLE = "Puesto";
export const ORG_INVITE_GYMS = "Centros";
export const ORG_INVITE_GYMS_REQUIRED = "Elige al menos un centro.";
export const ORG_INVITE_PENDING = "Invitaciones pendientes";
export const ORG_INVITE_RESEND = "Reenviar";
export const ORG_INVITE_RESEND_FAILED = "No se pudo reenviar la invitación.";
export const ORG_INVITE_CANCEL_FAILED = "No se pudo cancelar la invitación.";
export const ORG_ACCESS_EDIT = "Editar acceso";
export const ORG_ACCESS_TITLE = "Editar acceso";
export const ORG_ACCESS_SAVE = "Guardar";
export const ORG_ACCESS_ALL = "Todos los centros";
export const ORG_ACCESS_FAILED = "No se pudo guardar el acceso.";
export const ORG_EMPTY_TEAM_ACTION = "Invitar al equipo";

export const ORG_EMPTY_FILTER_TITLE = "Ningún resultado coincide";

export const ORG_EMPTY_FILTER_BODY = "Prueba con otro nombre o limpia los filtros.";

export const ORG_EMPTY_TEAM_TITLE = "Todavía no hay entrenadores";

export const ORG_EMPTY_TEAM_BODY = "Invita a tu primer entrenador para empezar a repartir clientes.";

export const ORG_EMPTY_GYMS_TITLE = "Todavía no hay centros";

export const ORG_EMPTY_GYMS_BODY = "Los centros de la empresa aparecerán aquí.";

export const ORG_NO_SITE = "Sin centro";

export const ORG_NO_NAME = "Sin nombre";

export const ORG_NO_ADDRESS = "Sin dirección";

export const ORG_HOME_ATTENTION = "Requieren atención";

export const ORG_HOME_ACTIVE = "Clientes activos";

export const ORG_HOME_COMPLIANCE = "Cumplimiento 28 días";

export const ORG_HOME_SATISFACTION = "Satisfacción 28 días";

export const ORG_HOME_QUEUE_TITLE = "Requiere atención";

export const ORG_HOME_TEAM_TITLE = "Tu equipo esta semana";

export const ORG_HOME_SEE_ALL = "Ver todos";

export const ORG_HOME_SEE_TEAM = "Ver equipo";

export const ORG_HOME_COL_CLIENT = "Cliente";

export const ORG_HOME_COL_REASON = "Motivo";

export const ORG_HOME_COL_TRAINER = "Entrenador";

export const ORG_HOME_COL_CENTER = "Centro";

export const ORG_QUEUE_YOU = "Tú";

export const ORG_TRAINER_UNASSIGNED = "Sin asignar";

export const ORG_QUEUE_TRAINER_CLASS = {
    unassigned: ORG_PORTAL_META,
    self: "font-medium",
    named: "",
} as const;

export const ORG_COACHING_OFFER = "También entreno clientes en esta empresa";

export const ORG_COACHING_LATER = "Ahora no";

export const ORG_COACHING_FAILED = "No se ha podido guardar. Inténtalo de nuevo.";

export const ORG_COACHING_STOP = "Dejar de entrenar en esta empresa";

export const ORG_COACHING_STOP_TITLE = "Dejar de entrenar";

export const ORG_COACHING_STOP_NONE =
    "El puesto sigue. Dejas de entrenar clientes aquí. Las sesiones hechas se conservan.";

export const ORG_COACHING_STOP_CONFIRM = "Dejar de entrenar";

export const ORG_COACHING_STOP_FAILED = "No se ha podido dejar de entrenar.";

export const ORG_HOME_EMPTY_QUEUE_TITLE = "Todo en orden";

export const ORG_HOME_EMPTY_QUEUE_BODY = "Ningún cliente necesita atención ahora.";

export const ORG_HOME_EMPTY_TEAM_BODY = "Cuando un entrenador tenga clientes, aparecerá aquí.";

export const ORG_HOME_IDLE_TEAM_CENTER = "Nadie de este centro tiene clientes.";

export const ORG_HOME_IDLE_TEAM_COMPANY = "Nadie de la empresa tiene clientes.";

export const ORG_NO_DATA = "Sin datos";

export const ORG_NO_PREVIOUS_PERIOD = "Sin periodo anterior";

export const ORG_NO_TRAINER = "Sin entrenador";

export const ORG_STATUS_OK = "Al día";

export const ORG_STATUS_INACTIVE = "Inactivo";

export const ORG_NO_SESSION = "Sin sesión";

export const ORG_NO_UPCOMING = "Sin programar";

export const ORG_CLIENT_VIEW_ALL = "Todos";

export const ORG_CLIENT_VIEW_ATTENTION = "Requieren atención";

export const ORG_CLIENT_VIEW_NO_TRAINER = "Sin entrenador";

export const ORG_CLIENT_VIEW_INACTIVE_14D = "Sin entrenar 14 días";

export const ORG_CLIENT_VIEW_LABEL = "Vista de clientes";

export const ORG_TRAINER_FILTER_LABEL = "Entrenador";

export const ORG_TRAINER_FILTER_ALL = "Todos los entrenadores";

export const ORG_ROLE_FILTER_LABEL = "Puesto";

export const ORG_ROLE_FILTER_ALL = "Todos los puestos";

export const ORG_CENTER_FILTER_ALL = "Todos los centros";

/** A cell with no person. Not the same absence as a figure under the floor. */
export const ORG_CELL_EMPTY = "—";

export const ORG_PANEL_CLOSE = "Cerrar";
export const ORG_RESPONSIBLE_PICK = "Elegir entrenador";
export const ORG_RESPONSIBLE_CHANGE = "Elegir otro entrenador";
export const ORG_RESPONSIBLE_SEARCH = "Nombre del entrenador";
export const ORG_RESPONSIBLE_EMPTY = "No hay entrenadores con ese nombre.";
export const ORG_RESPONSIBLE_REQUIRED = "Elige un entrenador.";
export const ORG_RESPONSIBLE_FAILED = "No se pudo cambiar el responsable.";
export const ORG_RESPONSIBLE_CHOSEN = "Entrenador";
export const ORG_REMOVE = "Quitar";
export const ORG_REMOVE_TITLE = "Quitar de la empresa";
export const ORG_REMOVE_FAILED = "No se pudo quitar de la empresa.";
export const ORG_REMOVE_NONE = "Se quita el puesto. Las sesiones hechas se conservan.";
export function orgReleaseLabel(clients: number): string {
    return clients === 1
        ? "Dejarlo sin entrenador. Nadie edita su plan hasta que le asignes otro."
        : "Dejarlos sin entrenador. Nadie edita su plan hasta que les asignes otro.";
}
export const ORG_NO_COMPANY = "No perteneces a ninguna empresa.";
export function orgDestinationPrompt(clients: number): string {
    return clients === 1 ? "Elige quién se queda con su cliente." : "Elige quién se queda con sus clientes.";
}
export const ORG_REMOVE_GYMS =
    "Estos centros se quedan sin responsable. No impide quitarlo.";

export function orgRemovalClientLabel(count: number): string {
    return count === 1 ? "Lleva 1 cliente." : `Lleva ${count} clientes.`;
}

export function orgOwnClientLabel(count: number): string {
    return count === 1 ? "Llevas 1 cliente." : `Llevas ${count} clientes.`;
}

export const ORG_PANEL_MISSING = "Este cliente no está en los centros que ves.";

export const ORG_PANEL_SATISFACTION = "Valoración del atleta";

export type OrgCenterScopeAudience = "company" | "visible_centers";

export function orgCenterScopeBannerText(
    centerName: string,
    fraction: string,
    audience: OrgCenterScopeAudience,
): string {
    const scope = audience === "company" ? "la empresa" : "tus centros";
    return `Estás viendo solo ${centerName}: ${fraction} clientes activos de ${scope}.`;
}

export function orgCountLabel(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
}

export function orgPersonName(nombre: string, apellidos: string): string {
    const name = `${nombre} ${apellidos}`.trim();
    return name.length > 0 ? name : ORG_NO_NAME;
}

export const ORG_PORTAL_INTRO = cn("text-sm text-muted-foreground");

export const ORG_CONTEXT_PERSONAL = "Mi espacio";

export const ORG_CONTEXT_PLACEHOLDER = "Contexto";

export const ORG_CONTEXT_CREATE = "Crear empresa";

/** En el menú del nombre, estando ya dentro de una empresa. El formulario sigue diciendo «Crear empresa». */
export const ORG_CONTEXT_CREATE_ANOTHER = "Crear otra empresa";

export const ORG_CONTEXT_NAME = "Nombre de la empresa";

export const ORG_CONTEXT_NAME_REQUIRED = "Escribe el nombre de la empresa.";

export const ORG_CONTEXT_CANCEL = "Cancelar";

export const ORG_CONTEXT_SWITCH_FAILED = "No se ha podido cambiar de contexto.";

export const ORG_CONTEXT_CREATE_FAILED = "No se ha podido crear la empresa.";

export const ORG_CONTEXT_LIST_FAILED = "No se han podido cargar los contextos.";

/** Lo que se dice al guardar: quién lleva ahora al cliente, y quién ya no está. */
export function orgResponsibleSaved(clientName: string, trainerName: string): string {
    return `${clientName} entrena ahora con ${trainerName}.`;
}

export function orgAccessSaved(personName: string): string {
    return `Acceso de ${personName} guardado.`;
}

export function orgRemovedLabel(personName: string): string {
    return `${personName} ya no está en el equipo.`;
}

export const ORG_COACHING_STOPPED = "Ya no entrenas en esta empresa.";
