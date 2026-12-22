/**
 * useCreateStrengthRmResult.ts — Registro de 1RM de catálogo.
 *
 * Delega en POST /physical-tests/strength-rm-results. Sin estado de pantalla.
 */

import { useCallback } from "react";
import { useCreateStrengthRmResultMutation } from "../../api/physicalTestsApi";
import type {
    StrengthRmResultCreate,
    StrengthRmResultOut,
} from "../../types/testing";

interface UseCreateStrengthRmResultReturn {
    recordStrengthRm: (
        payload: StrengthRmResultCreate,
    ) => Promise<StrengthRmResultOut>;
    isRecording: boolean;
    error: unknown;
}

export const useCreateStrengthRmResult = (): UseCreateStrengthRmResultReturn => {
    const [mutate, state] = useCreateStrengthRmResultMutation();

    const recordStrengthRm = useCallback(
        async (payload: StrengthRmResultCreate): Promise<StrengthRmResultOut> => {
            return mutate(payload).unwrap();
        },
        [mutate],
    );

    return {
        recordStrengthRm,
        isRecording: state.isLoading,
        error: state.error,
    };
};
