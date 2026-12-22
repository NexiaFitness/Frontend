/**
 * physicalTestsApi.ts — Alta de 1RM de catálogo.
 *
 * Endpoint: POST /api/v1/physical-tests/strength-rm-results
 * El sistema reutiliza o crea el protocolo compartido. El entrenador no crea el test.
 */

import { baseApi } from "./baseApi";
import type { StrengthRmResultCreate, StrengthRmResultOut } from "../types/testing";

export const physicalTestsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createStrengthRmResult: builder.mutation<
            StrengthRmResultOut,
            StrengthRmResultCreate
        >({
            query: (body) => ({
                url: "/physical-tests/strength-rm-results",
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _error, { client_id }) => [
                { type: "Client", id: client_id },
                { type: "Client", id: "TESTS" },
                { type: "Client", id: "TESTING_SUMMARY" },
                { type: "Client", id: `${client_id}-TESTING_AI_INSIGHT` },
                { type: "PhysicalTest", id: "LIST" },
            ],
        }),
    }),
});

export const { useCreateStrengthRmResultMutation } = physicalTestsApi;
