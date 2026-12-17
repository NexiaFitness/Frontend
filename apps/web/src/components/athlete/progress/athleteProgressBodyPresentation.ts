/**
 * athleteProgressBodyPresentation.ts — Copy y tokens C5 medidas/tests en V10.
 */

import { cn } from "@/lib/utils";
import { ATHLETE_SETTINGS_CARD } from "@/components/athlete/account/athleteSettingsPresentation";
import { ATHLETE_PROGRESS_EMPTY, ATHLETE_PROGRESS_RECORD_ROW } from "./athleteProgressViewPresentation";

export const ATHLETE_BODY_MEASUREMENTS_TITLE = "Medidas corporales";
export const ATHLETE_BODY_MEASUREMENTS_SUBTITLE = "Las registra tu entrenador en el centro";
export const ATHLETE_BODY_MEASUREMENTS_EMPTY =
    "Aún no hay medidas guardadas. Cuando tu entrenador las anote, las verás aquí con la fecha.";

export const ATHLETE_PHYSICAL_TESTS_TITLE = "Tests físicos";
export const ATHLETE_PHYSICAL_TESTS_SUBTITLE = "Resultados de las pruebas que hiciste";
export const ATHLETE_PHYSICAL_TESTS_EMPTY =
    "Todavía no hay tests registrados. Cuando hagas una prueba con tu entrenador, aparecerá aquí.";

export const ATHLETE_PROGRESS_BODY_SECTION = "space-y-3";

export const ATHLETE_PROGRESS_BODY_LIST = cn(
    ATHLETE_SETTINGS_CARD,
    "relative overflow-hidden divide-y divide-border/60",
);

export const ATHLETE_PROGRESS_BODY_ROW = ATHLETE_PROGRESS_RECORD_ROW;

export const ATHLETE_PROGRESS_BODY_EMPTY = ATHLETE_PROGRESS_EMPTY;