/**
 * athleteRunDraftResume.ts — Señal para reponer logger o cierre de bloque desde el borrador.
 *
 * Contexto: las fases del run viven en hooks que se reinician al montar. El borrador
 * publica aquí si hay que volver a logging_rest o al cierre de AMRAP/EMOM/FOR TIME.
 * Notas de mantenimiento: no guarda el reloj en marcha; si el bloque no había cerrado, empieza de nuevo.
 *
 * @author Frontend Team
 * @since v14.0.21
 */

import { useSyncExternalStore } from "react";

export interface AthleteRunDraftResume {
    stepKey: string;
    loggingRest: boolean;
    timedClose: boolean;
    emomFinishedEarly: boolean;
    emomIntervalIndex: number;
    forTimeElapsedSeconds: number | null;
}

let resume: AthleteRunDraftResume | null = null;
const listeners = new Set<() => void>();

export function setAthleteRunDraftResume(next: AthleteRunDraftResume | null): void {
    resume = next;
    for (const listener of listeners) listener();
}

export function getAthleteRunDraftResume(): AthleteRunDraftResume | null {
    return resume;
}

export function subscribeAthleteRunDraftResume(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function useAthleteRunDraftResume(): AthleteRunDraftResume | null {
    return useSyncExternalStore(
        subscribeAthleteRunDraftResume,
        getAthleteRunDraftResume,
        getAthleteRunDraftResume
    );
}

export function draftResumeMatchesStep(
    current: AthleteRunDraftResume | null,
    stepKey: string | null
): current is AthleteRunDraftResume {
    return current != null && stepKey != null && current.stepKey === stepKey;
}

export interface AthleteRunLiveEmomClose {
    finishedEarly: boolean;
    intervalIndex: number;
}

let liveEmomClose: AthleteRunLiveEmomClose = {
    finishedEarly: false,
    intervalIndex: 0,
};

export function setAthleteRunLiveEmomClose(next: AthleteRunLiveEmomClose): void {
    liveEmomClose = next;
}

export function getAthleteRunLiveEmomClose(): AthleteRunLiveEmomClose {
    return liveEmomClose;
}
