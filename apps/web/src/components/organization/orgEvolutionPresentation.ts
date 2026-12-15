/**
 * orgEvolutionPresentation.ts — Colocación de los rangos y de las líneas.
 * Los ejes son los del gráfico de progreso. No hay un color de subida ni de bajada.
 */

export {
    ATHLETE_CHART_AXIS,
    ATHLETE_CHART_GRID_STROKE,
    ATHLETE_CHART_MARGIN,
    ATHLETE_PROGRESS_CHART_HEIGHT,
    ATHLETE_PROGRESS_EMPTY as ORG_EVOLUTION_EMPTY,
} from "@/components/athlete/progress/athleteProgressViewPresentation";

export const ORG_EVOLUTION_STROKE = "hsl(var(--primary))";

export const ORG_EVOLUTION_DATES = "flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end";

export const ORG_EVOLUTION_DATE = "w-full min-w-0 sm:w-44";

export const ORG_EVOLUTION_CHART = "w-full min-w-0";
