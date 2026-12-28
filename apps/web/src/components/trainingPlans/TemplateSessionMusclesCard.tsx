/**
 * TemplateSessionMusclesCard.tsx — Series por músculo de la sesión de plantilla, sin objetivo.
 *
 * Contexto: el objetivo depende del cliente al que se asigne. La cuenta sale de GET /exercises/volume.
 */

import type { FC } from "react";
import { formatSetVolume } from "@nexia/shared/training/volumeDisplay";
import type { TemplateSessionMuscleRow } from "@nexia/shared/training/templateSessionMuscles";
import { Alert } from "@/components/ui/feedback";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NexiaGoalTile } from "@/components/ui/surface/NexiaGoalTile";
import {
    SESSION_EDITOR_CARD,
    SESSION_EDITOR_COPY,
    SESSION_EDITOR_DAY_TITLE,
    SESSION_EDITOR_LOADING,
    SESSION_EDITOR_MUSCLES,
    SESSION_EDITOR_MUTED,
} from "@/components/sessionProgramming/editor/sessionEditorPresentation";

export const TemplateSessionMusclesCard: FC<{
    rows: TemplateSessionMuscleRow[];
    isLoading: boolean;
    isError: boolean;
}> = ({ rows, isLoading, isError }) => (
    <section className={SESSION_EDITOR_CARD} aria-label={SESSION_EDITOR_COPY.muscles}>
        <NexiaGlassAccentRim />
        <h2 className={SESSION_EDITOR_DAY_TITLE}>{SESSION_EDITOR_COPY.muscles}</h2>
        <p className={`${SESSION_EDITOR_MUTED} mt-1`}>
            Series puestas. Sin objetivo: depende del cliente al que se asigne.
        </p>
        {isLoading ? (
            <p className={SESSION_EDITOR_LOADING}>Calculando las series del día…</p>
        ) : null}
        {isError ? (
            <Alert variant="error" title="No se pudieron cargar los músculos" />
        ) : null}
        {!isLoading && !isError && rows.length === 0 ? (
            <p className={`${SESSION_EDITOR_MUTED} mt-3`}>{SESSION_EDITOR_COPY.musclesEmpty}</p>
        ) : null}
        {!isLoading && !isError && rows.length > 0 ? (
            <ul className={`${SESSION_EDITOR_MUSCLES} mt-3`} aria-label={SESSION_EDITOR_COPY.muscles}>
                {rows.map((row) => (
                    <NexiaGoalTile
                        key={row.muscleGroupId}
                        label={row.name}
                        state="pending"
                        statusText={`${formatSetVolume(row.sets)} series`}
                        value={`${formatSetVolume(row.sets)} series`}
                    />
                ))}
            </ul>
        ) : null}
    </section>
);
