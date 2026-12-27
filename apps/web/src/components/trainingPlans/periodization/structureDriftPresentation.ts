/**
 * structureDriftPresentation.ts — Copy y tokens G26 (hub planificación / edit sesión).
 */

import { STRUCTURE_DRIFT_WARNING_COPY } from "@nexia/shared";
import { cn } from "@/lib/utils";
import { WARNING_NOTICE_SURFACE_CLASS } from "@/components/ui/feedback/alertPresentation";
import { NEXIA_GLASS_CARD } from "@/components/ui/surface/glassSurfacePresentation";

export const STRUCTURE_DRIFT_CALLOUT_SHELL = cn(
    NEXIA_GLASS_CARD,
    WARNING_NOTICE_SURFACE_CLASS,
    "relative p-4 pt-5",
);

export const STRUCTURE_DRIFT_CALLOUT_TITLE = "Sesiones en días sin entreno";

export const STRUCTURE_DRIFT_CALLOUT_BODY = STRUCTURE_DRIFT_WARNING_COPY;

export const STRUCTURE_DRIFT_CALLOUT_LIST_CLASS = "mt-3 space-y-2";

export const STRUCTURE_DRIFT_CALLOUT_LINK_CLASS =
    "text-sm font-medium text-primary underline-offset-2 hover:underline";

export const STRUCTURE_DRIFT_BADGE_CLASS =
    "ml-2 inline-flex items-center rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-semibold text-warning";

export function formatStructureDriftBadgeLabel(count: number): string {
    if (count <= 0) return "";
    return count === 1 ? "1 fuera de día" : `${count} fuera de día`;
}

export function structureDriftBadgeAriaLabel(count: number): string {
    if (count <= 0) return "";
    return count === 1
        ? "1 sesión planificada en un día sin entreno"
        : `${count} sesiones planificadas en días sin entreno`;
}

export function buildEditSessionPath(sessionId: number): string {
    return `/dashboard/session-programming/edit-session/${sessionId}`;
}

export const STRUCTURE_DRIFT_EDIT_BANNER_TITLE = "Este día no tiene entreno en el bloque";

export const STRUCTURE_DRIFT_EDIT_BANNER_BODY =
    "La semana tipo del bloque no tiene patrones este día. Puedes seguir así, cambiar la fecha o añadir el día a la semana tipo.";
