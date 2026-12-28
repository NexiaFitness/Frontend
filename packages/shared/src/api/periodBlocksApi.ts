import { baseApi } from "./baseApi";
import { SESSION_BULK_CHANGE_INVALIDATION_TAGS } from "./trainingSessionsApi";
import type {
  BlockArchiveResult,
  BlockDeleteResult,
  BlockDeletionPreview,
  PlanPeriodBlock,
  PlanPeriodBlockCreate,
  PlanPeriodBlockUpdate,
  PlanPeriodBlockWithStructureCreate,
  PlanPeriodBlockWithStructureOut,
  PhaseEvaluationContextList,
} from "../types/planningCargas";
import type { WeeklyStructureWeekCreate } from "../types/weeklyStructure";
import type { SingleDayShareWeek } from "../training/singleDayShareNotice";

export const periodBlocksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPeriodBlocks: builder.query<PlanPeriodBlock[], number>({
      query: (planId) => ({
        url: `/training-plans/${planId}/period-blocks`,
        method: "GET",
      }),
      providesTags: (result, _error, planId) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "PlanPeriodBlock" as const,
                id,
              })),
              { type: "PlanPeriodBlock", id: `LIST-${planId}` },
            ]
          : [{ type: "PlanPeriodBlock", id: `LIST-${planId}` }],
    }),

    getPeriodBlock: builder.query<
      PlanPeriodBlock,
      { planId: number; blockId: number }
    >({
      query: ({ planId, blockId }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, { blockId }) => [
        { type: "PlanPeriodBlock", id: blockId },
      ],
    }),

    getPeriodBlockEvaluationContext: builder.query<
      PhaseEvaluationContextList,
      { planId: number; blockId: number; clientId?: number }
    >({
      query: ({ planId, blockId, clientId }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}/evaluation-context`,
        method: "GET",
        params: clientId != null ? { client_id: clientId } : undefined,
      }),
      providesTags: (_result, _error, { blockId }) => [
        { type: "PlanPeriodBlock", id: `EVAL-CTX-${blockId}` },
      ],
    }),

    createPeriodBlock: builder.mutation<
      PlanPeriodBlock,
      { planId: number; data: PlanPeriodBlockCreate }
    >({
      query: ({ planId, data }) => ({
        url: `/training-plans/${planId}/period-blocks`,
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),
      invalidatesTags: (_result, _error, { planId }) => [
        { type: "PlanPeriodBlock", id: `LIST-${planId}` },
        { type: "SessionRecommendations", id: "LIST" },
      ],
    }),

    createPeriodBlockWithStructure: builder.mutation<
      PlanPeriodBlockWithStructureOut,
      { planId: number; data: PlanPeriodBlockWithStructureCreate }
    >({
      query: ({ planId, data }) => ({
        url: `/training-plans/${planId}/period-blocks/with-recurring-structure`,
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),
      invalidatesTags: (result, _error, { planId }) => {
        const tags: Array<
          | { type: "PlanPeriodBlock"; id: number | string }
          | { type: "WeeklyStructure"; id: number | string }
          | { type: "SessionRecommendations"; id: string }
        > = [
          { type: "PlanPeriodBlock", id: `LIST-${planId}` },
          { type: "SessionRecommendations", id: "LIST" },
        ];
        const blockId = result?.block?.id;
        if (blockId != null) {
          tags.push({ type: "PlanPeriodBlock", id: blockId });
          tags.push({ type: "WeeklyStructure", id: `${planId}-${blockId}` });
        }
        return tags;
      },
    }),

    updatePeriodBlock: builder.mutation<
      PlanPeriodBlock,
      { planId: number; blockId: number; data: PlanPeriodBlockUpdate }
    >({
      query: ({ planId, blockId, data }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}`,
        method: "PUT",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),
      invalidatesTags: (_result, _error, { planId, blockId }) => [
        { type: "PlanPeriodBlock", id: blockId },
        { type: "PlanPeriodBlock", id: `LIST-${planId}` },
        { type: "WeeklyStructure", id: `${planId}-${blockId}` },
        { type: "SessionRecommendations", id: "LIST" },
      ],
    }),

    /** D-BLQ-2: recuento de sesiones y acción (borrar o archivar) antes de confirmar. */
    getPeriodBlockDeletionPreview: builder.query<
      BlockDeletionPreview,
      { planId: number; blockId: number }
    >({
      query: ({ planId, blockId }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}/deletion-preview`,
        method: "GET",
      }),
      providesTags: (_result, _error, { blockId }) => [
        { type: "PlanPeriodBlock", id: `DELETION-PREVIEW-${blockId}` },
      ],
      keepUnusedDataFor: 0,
    }),

    /** Borra el bloque y sus sesiones planificadas; 409 si alguna tiene registro. */
    deletePeriodBlock: builder.mutation<
      BlockDeleteResult,
      { planId: number; blockId: number }
    >({
      query: ({ planId, blockId }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { planId, blockId }) => [
        { type: "PlanPeriodBlock", id: blockId },
        { type: "PlanPeriodBlock", id: `LIST-${planId}` },
        { type: "PlanPeriodBlock", id: `DELETION-PREVIEW-${blockId}` },
        ...SESSION_BULK_CHANGE_INVALIDATION_TAGS,
      ],
    }),

    /** Archiva el bloque: borra planificadas, las entrenadas conservan la fase. */
    archivePeriodBlock: builder.mutation<
      BlockArchiveResult,
      { planId: number; blockId: number }
    >({
      query: ({ planId, blockId }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}/archive`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, { planId, blockId }) => [
        { type: "PlanPeriodBlock", id: blockId },
        { type: "PlanPeriodBlock", id: `LIST-${planId}` },
        { type: "PlanPeriodBlock", id: `ARCHIVED-${planId}` },
        ...SESSION_BULK_CHANGE_INVALIDATION_TAGS,
      ],
    }),

    /** D-BLQ-5: bloques archivados del plan (lista mínima con «Reactivar»). */
    getArchivedPeriodBlocks: builder.query<PlanPeriodBlock[], number>({
      query: (planId) => ({
        url: `/training-plans/${planId}/period-blocks/archived`,
        method: "GET",
      }),
      providesTags: (_result, _error, planId) => [
        { type: "PlanPeriodBlock", id: `ARCHIVED-${planId}` },
      ],
    }),

    /** Borrador del bloque: músculos que solo salen un día. No guarda nada. */
    getBlockDayShareWarnings: builder.query<
      { weekly_target: number; weeks: SingleDayShareWeek[] },
      { planId: number; volumeLevel: number; weeks: WeeklyStructureWeekCreate[] }
    >({
      query: ({ planId, volumeLevel, weeks }) => ({
        url: `/training-plans/${planId}/period-blocks/day-share-warnings`,
        method: "POST",
        body: { volume_level: volumeLevel, weeks },
      }),
    }),

    /** D-BLQ-5: reactiva (idempotente); 409 si solapa o queda fuera del plan. */
    reactivatePeriodBlock: builder.mutation<
      PlanPeriodBlock,
      { planId: number; blockId: number }
    >({
      query: ({ planId, blockId }) => ({
        url: `/training-plans/${planId}/period-blocks/${blockId}/reactivate`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, { planId, blockId }) => [
        { type: "PlanPeriodBlock", id: blockId },
        { type: "PlanPeriodBlock", id: `LIST-${planId}` },
        { type: "PlanPeriodBlock", id: `ARCHIVED-${planId}` },
        { type: "SessionRecommendations", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPeriodBlocksQuery,
  useGetPeriodBlockQuery,
  useGetPeriodBlockEvaluationContextQuery,
  useCreatePeriodBlockMutation,
  useCreatePeriodBlockWithStructureMutation,
  useUpdatePeriodBlockMutation,
  useDeletePeriodBlockMutation,
  useGetPeriodBlockDeletionPreviewQuery,
  useArchivePeriodBlockMutation,
  useGetArchivedPeriodBlocksQuery,
  useReactivatePeriodBlockMutation,
  useGetBlockDayShareWarningsQuery,
} = periodBlocksApi;
