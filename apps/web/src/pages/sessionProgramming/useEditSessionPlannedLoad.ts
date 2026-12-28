/**
 * useEditSessionPlannedLoad.ts — Foto de carga al editar: reponer, rellenar el día o conservar.
 *
 * Contexto: D-BLQ-3. En otra fecha, si no se tocó, se aplica el bloque de ese día. Al volver
 * a la fecha original se repone lo guardado, igual que el nombre.
 *
 * @author Frontend Team
 * @since 14.0.15
 */

import { useEffect } from "react";
import { shouldReapplyPlannedLoadPrefill, shouldRestoreSavedPlannedLoad } from "@nexia/shared";
import type { TrainingSession } from "@nexia/shared/types/trainingSessions";
import { toLoadLevel } from "./useSessionEditorForm";

export function useEditSessionPlannedLoad(input: {
    session: TrainingSession | undefined;
    originalSessionDate: string | null;
    sessionDate: string;
    isLoadTouched: boolean;
    hasSavedLoad: boolean;
    dayVolume: number;
    dayIntensity: number;
    isLoadingLoad: boolean;
    fillForm: (patch: { plannedVolume: string; plannedIntensity: string }) => void;
}): void {
    const {
        session,
        originalSessionDate,
        sessionDate,
        isLoadTouched,
        hasSavedLoad,
        dayVolume,
        dayIntensity,
        isLoadingLoad,
        fillForm,
    } = input;
    const shouldRestoreSavedLoad = shouldRestoreSavedPlannedLoad(
        isLoadTouched,
        originalSessionDate,
        sessionDate,
        hasSavedLoad,
    );
    const shouldApplyDayLoad =
        (originalSessionDate != null && !hasSavedLoad && !isLoadTouched) ||
        shouldReapplyPlannedLoadPrefill(isLoadTouched, originalSessionDate, sessionDate);

    useEffect(() => {
        if (shouldRestoreSavedLoad && session) {
            fillForm({
                plannedVolume: String(toLoadLevel(session.planned_volume)),
                plannedIntensity: String(toLoadLevel(session.planned_intensity)),
            });
            return;
        }
        if (!shouldApplyDayLoad || isLoadingLoad) return;
        fillForm({
            plannedVolume: String(dayVolume),
            plannedIntensity: String(dayIntensity),
        });
    }, [
        shouldRestoreSavedLoad,
        shouldApplyDayLoad,
        session,
        isLoadingLoad,
        dayVolume,
        dayIntensity,
        fillForm,
    ]);
}
