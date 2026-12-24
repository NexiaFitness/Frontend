/**
 * clientServiceZonePresentation.ts — Zona de servicio (baja, pausa, desvincular).
 * Doc: DESIGN_PREMIUM.md §3 (destructive = zona peligro, no CTA rojo sólido salvo variant danger).
 */

import { NEXIA_FOCUS_HOME } from "@/components/ui/surface/layerPresentation";
import { cn } from "@/lib/utils";

/** `left`: de baja solo se puede volver, así que no va en rojo. */
export function clientServiceZoneShell(left: boolean): string {
    return cn(
        "rounded-lg border p-5 sm:p-6",
        left ? "border-border bg-surface" : "border-destructive/30 bg-destructive/5",
    );
}

export function clientServiceZoneTitle(left: boolean): string {
    return cn("mb-2 text-lg font-semibold", NEXIA_FOCUS_HOME, left ? "text-foreground" : "text-destructive");
}

export const CLIENT_SERVICE_ZONE_BODY_STACK = "mb-4 space-y-3 text-sm text-muted-foreground";

export const CLIENT_SERVICE_ZONE_BODY_LINE = "leading-relaxed";

export const CLIENT_SERVICE_ZONE_RECOVERY_LINE = cn(
    "leading-relaxed text-muted-foreground",
    "border-l-2 border-primary/30 pl-3",
);

export const CLIENT_SERVICE_ZONE_ACTIONS = "flex flex-wrap justify-end gap-3";