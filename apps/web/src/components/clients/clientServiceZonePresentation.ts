/**
 * clientServiceZonePresentation.ts — Zona de servicio (baja, pausa, desvincular).
 * Doc: DESIGN_PREMIUM.md §3 (destructive = zona peligro, no CTA rojo sólido salvo variant danger).
 */

import { cn } from "@/lib/utils";

export const CLIENT_SERVICE_ZONE_SHELL = cn(
    "rounded-lg border border-destructive/30 bg-destructive/5 p-5 sm:p-6",
);

export const CLIENT_SERVICE_ZONE_TITLE_CLASS = "mb-2 text-lg font-semibold text-destructive";

export const CLIENT_SERVICE_ZONE_BODY_STACK = "mb-4 space-y-3 text-sm text-muted-foreground";

export const CLIENT_SERVICE_ZONE_BODY_LINE = "leading-relaxed";

export const CLIENT_SERVICE_ZONE_RECOVERY_LINE = cn(
    "leading-relaxed text-muted-foreground",
    "border-l-2 border-primary/30 pl-3",
);

export const CLIENT_SERVICE_ZONE_ACTIONS = "flex flex-wrap justify-end gap-3";