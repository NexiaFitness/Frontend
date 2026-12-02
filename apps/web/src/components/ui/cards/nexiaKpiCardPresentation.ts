/**
 * nexiaKpiCardPresentation.ts — Cristal, tipo y tono del indicador genérico.
 * Contexto: F1-UI0. Misma receta glass que el resto de la plataforma, sin la presentación del dashboard del entrenador.
 * Notas de mantenimiento: el número usa el techo del saludo (text-2xl, y text-3xl desde sm). En tono neutro el número se queda en primer plano.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { cn } from "@/lib/utils";
import {
    NEXIA_PORTAL_CARD_DESCRIPTION,
    NEXIA_PORTAL_PAGE_EYEBROW,
} from "@/components/athlete/account/athleteSettingsPresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import type { NexiaTone } from "@/components/ui/tone";

export const NEXIA_KPI_CARD = cn(NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP, "relative p-4 pt-5");

export const NEXIA_KPI_LABEL = NEXIA_PORTAL_PAGE_EYEBROW;

export const NEXIA_KPI_VALUE = "mt-1 text-2xl font-bold tabular-nums sm:text-3xl";

export const NEXIA_KPI_VALUE_TONE: Record<NexiaTone, string> = {
    neutral: "text-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
};

export const NEXIA_KPI_META = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "mt-1");

export const NEXIA_KPI_ICON_WRAP =
    "flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background/40";
