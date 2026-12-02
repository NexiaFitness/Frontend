/**
 * nexiaEmptyStatePresentation.ts — Cristal y tipo del vacío genérico.
 * Contexto: F1-UI0. Título, texto y acción los pone quien llama. Aquí solo está la superficie.
 * Notas de mantenimiento: EmptyState, EmptyStateCard y AthleteEmptyState siguen en sus sitios. La densidad compacta es la de un bloque dentro de la página, no la de una pantalla entera.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { cn } from "@/lib/utils";
import {
    NEXIA_PORTAL_CARD_DESCRIPTION,
    NEXIA_PORTAL_CARD_TITLE,
} from "@/components/athlete/account/athleteSettingsPresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";

export const NEXIA_EMPTY_STATE = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex flex-col items-center px-4 pb-8 pt-7 text-center sm:px-6 sm:pb-10",
);

export const NEXIA_EMPTY_STATE_COMPACT = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex flex-col items-center px-4 pb-5 pt-6 text-center sm:px-5",
);

export const NEXIA_EMPTY_STATE_TITLE = NEXIA_PORTAL_CARD_TITLE;

export const NEXIA_EMPTY_STATE_DESCRIPTION = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "mt-1 max-w-sm");

export const NEXIA_EMPTY_STATE_ACTION = "mt-4";
