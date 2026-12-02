/**
 * tonePresentation.ts — Mapa único de tono a clase y a variante de Badge.
 * Contexto: F1-UI0. Evita que cada pantalla del portal elija su propio color.
 * Notas de mantenimiento: `neutral` usa `subtle-secondary` porque la variante `subtle` de Badge es tinte primary. El número de un indicador neutro no usa este mapa: se queda en primer plano.
 * @author Frontend Team
 * @since 2026-12-02
 */

import type { BadgeVariant } from "@/components/ui/Badge";
import type { NexiaTone } from "./nexiaTone";

export type { NexiaTone } from "./nexiaTone";

export const NEXIA_TONE_TEXT: Record<NexiaTone, string> = {
    neutral: "text-muted-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
};

export const NEXIA_TONE_BADGE_VARIANT: Record<NexiaTone, BadgeVariant> = {
    neutral: "subtle-secondary",
    primary: "subtle",
    success: "subtle-success",
    warning: "subtle-warning",
    destructive: "subtle-destructive",
};

/** Tinte del icono sobre cristal. Borde y trazo, sin disco relleno. */
export const NEXIA_TONE_ICON: Record<NexiaTone, string> = {
    neutral: "border-border/60 text-muted-foreground",
    primary: "border-primary/30 text-primary",
    success: "border-success/30 text-success",
    warning: "border-warning/30 text-warning",
    destructive: "border-destructive/30 text-destructive",
};
