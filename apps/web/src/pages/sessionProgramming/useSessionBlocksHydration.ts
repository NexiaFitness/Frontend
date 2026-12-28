/**
 * useSessionBlocksHydration.ts — Carga en el constructor los bloques guardados de una sesión.
 *
 * Contexto: solo EditSession. Usa `loadRows`, así que hidratar no cuenta como cambio del entrenador.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { sessionProgrammingApi, useGetSessionBlocksQuery } from "@nexia/shared/api/sessionProgrammingApi";
import { useExerciseNamesByIds } from "@nexia/shared/hooks/exercises";
import type { AppDispatch } from "@nexia/shared/store";
import type { SessionBlockExercise, SessionBlockExerciseHydrationLine } from "@nexia/shared/types/sessionProgramming";
import { applyConstructorExerciseNames } from "@/components/sessionProgramming/constructor/utils/applyConstructorExerciseNames";
import type { SessionConstructorEditor } from "@/components/sessionProgramming/editor/sessionEditorTypes";
import { hydrateSessionBlocksToConstructorRows } from "./hydrateSessionBlocksToConstructorRows";

export function useSessionBlocksHydration(
    sessionId: number,
    loadRows: SessionConstructorEditor["loadRows"],
): boolean {
    const dispatch = useDispatch<AppDispatch>();
    const { data: blocks = [], isLoading: isLoadingSessionBlocks } = useGetSessionBlocksQuery(
        sessionId,
        {
            skip: !sessionId || isNaN(sessionId),
        },
    );

    /** Ids guardados en la sesión; lo que se añade con el selector ya trae su nombre. */
    const [savedExerciseIds, setSavedExerciseIds] = useState<number[]>([]);
    const [hydrated, setHydrated] = useState(false);
    const { namesById: exerciseNameById } = useExerciseNamesByIds(savedExerciseIds);

    const exerciseNameByIdRef = useRef(exerciseNameById);
    exerciseNameByIdRef.current = exerciseNameById;

    /** Al cambiar de sesión, vaciar constructor hasta que lleguen los bloques (evita mezclar sesiones). */
    useEffect(() => {
        loadRows([]);
        setSavedExerciseIds([]);
        setHydrated(false);
    }, [sessionId, loadRows]);

    /**
     * Hidratar constructor desde API: orden de bloques y ejercicios como en backend.
     * Si la sesión no tiene bloques, el constructor queda vacío (p. ej. sesión solo con cabecera).
     */
    useEffect(() => {
        if (!sessionId || isNaN(sessionId)) return;
        if (isLoadingSessionBlocks) return;

        if (blocks.length === 0) {
            loadRows([]);
            setHydrated(true);
            return;
        }

        const sortedBlocks = [...blocks].sort((a, b) => a.order_in_session - b.order_in_session);

        let cancelled = false;

        const load = async () => {
            const exercisesByBlock: Record<number, SessionBlockExercise[]> = {};

            for (const b of sortedBlocks) {
                const result = await dispatch(
                    sessionProgrammingApi.endpoints.getSessionBlockExercises.initiate(b.id),
                );
                if ("data" in result && result.data) {
                    exercisesByBlock[b.id] = [...result.data].sort(
                        (x, y) => x.order_in_block - y.order_in_block,
                    );
                }
            }

            if (cancelled) return;

            const hydrationByBlock: Record<number, SessionBlockExerciseHydrationLine[]> = {};
            for (const [blockId, exs] of Object.entries(exercisesByBlock)) {
                hydrationByBlock[Number(blockId)] = exs.map((ex) => ({
                    id: ex.id,
                    exercise_id: ex.exercise_id,
                    order_in_block: ex.order_in_block,
                    planned_sets: ex.planned_sets,
                    planned_reps: ex.planned_reps,
                    planned_weight: ex.planned_weight,
                    planned_assistance_kg: ex.planned_assistance_kg,
                    planned_duration: ex.planned_duration,
                    planned_rest: ex.planned_rest,
                    effort_character: ex.effort_character,
                    effort_value: ex.effort_value,
                    notes: ex.notes,
                    superset_group_id: ex.superset_group_id,
                    dropset_sequence: ex.dropset_sequence,
                    constructor_row_key: ex.constructor_row_key ?? null,
                }));
            }

            const rows = hydrateSessionBlocksToConstructorRows(sortedBlocks, hydrationByBlock);

            setSavedExerciseIds(
                Object.values(exercisesByBlock).flatMap((exs) => exs.map((ex) => ex.exercise_id)),
            );
            loadRows(
                applyConstructorExerciseNames(rows, exerciseNameByIdRef.current),
            );
            setHydrated(true);
        };

        void load();
        return () => {
            cancelled = true;
        };
    }, [sessionId, blocks, isLoadingSessionBlocks, dispatch, loadRows]);

    /** Nombres en caché o tardíos: resolverlos sin re-hidratar bloques. */
    useEffect(() => {
        if (exerciseNameById.size === 0) return;

        loadRows((prev) =>
            applyConstructorExerciseNames(prev, exerciseNameById),
        );
    }, [exerciseNameById, loadRows]);

    return !hydrated;
}
