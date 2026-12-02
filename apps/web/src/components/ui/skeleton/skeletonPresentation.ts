/**
 * skeletonPresentation.ts — Piezas de espera del portal: línea, bloque, fila y tarjeta.
 * Contexto: F1-UI0. La tarjeta conserva el cristal para que la carga no cambie de lenguaje visual.
 * Notas de mantenimiento: el esqueleto del atleta sigue en AthletePageSkeleton. Aquí no hay agenda ni variantes de ruta.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { cn } from "@/lib/utils";
import { NEXIA_GLASS_CARD } from "@/components/ui/surface/glassSurfacePresentation";

const NEXIA_SKELETON_SHIMMER = "animate-pulse motion-reduce:animate-none bg-muted/40";

export const NEXIA_SKELETON_LINE = cn(NEXIA_SKELETON_SHIMMER, "h-3 w-full rounded-md");

export const NEXIA_SKELETON_BLOCK = cn(NEXIA_SKELETON_SHIMMER, "h-24 w-full rounded-xl");

export const NEXIA_SKELETON_ROW = cn(NEXIA_SKELETON_SHIMMER, "h-12 w-full rounded-xl");

export const NEXIA_SKELETON_CARD = cn(NEXIA_GLASS_CARD, "relative space-y-3 p-4 pt-5");
