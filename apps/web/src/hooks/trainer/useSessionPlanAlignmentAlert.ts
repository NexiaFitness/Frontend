/**
 * useSessionPlanAlignmentAlert.ts — Orquesta plan vigente y fases para el aviso del detalle.
 *
 * Contexto: SessionAlertsPanel solo pinta; la decisión vive en @nexia/shared.
 *
 * @author Frontend Team
 * @since v10.1.0
 */

import {
    resolveSessionPlanAlignmentAlert,
    type SessionPlanAlignmentAlertKind,
} from "@nexia/shared";
import { useGetActivePlanByClientQuery } from "@nexia/shared/api/trainingPlansApi";
import { useGetPeriodBlocksQuery } from "@nexia/shared/api/periodBlocksApi";
import { useGetTrainingSessionQuery } from "@nexia/shared/api/trainingSessionsApi";
import type { PlanPeriodBlock } from "@nexia/shared/types/planningCargas";

const EMPTY_BLOCKS: PlanPeriodBlock[] = [];

export function useSessionPlanAlignmentAlert(input: {
    sessionId: number;
    clientId: number;
    trainingPlanId?: number | null;
    periodBlockId: number | null;
}): SessionPlanAlignmentAlertKind {
    const trainingPlanId = input.trainingPlanId ?? null;
    const linkedToPlan = trainingPlanId != null && trainingPlanId > 0;
    const hasBlock = input.periodBlockId != null && input.periodBlockId > 0;
    const skipSession = !input.sessionId || !linkedToPlan || hasBlock;

    const { data: session } = useGetTrainingSessionQuery(input.sessionId, {
        skip: skipSession,
    });

    const sessionDate = session?.session_date ?? "";
    const trainerId = session?.trainer_id ?? 0;
    const skipPlan =
        skipSession ||
        !input.clientId ||
        input.clientId <= 0 ||
        !sessionDate ||
        trainerId <= 0;

    const {
        data: activePlan,
        isLoading: isLoadingPlan,
        isFetching: isFetchingPlan,
        isError: isPlanError,
    } = useGetActivePlanByClientQuery(
        {
            clientId: input.clientId,
            sessionDate,
            trainerId,
        },
        { skip: skipPlan },
    );

    const {
        data: periodBlocks = EMPTY_BLOCKS,
        isLoading: isLoadingBlocks,
        isFetching: isFetchingBlocks,
        isError: isBlocksError,
    } = useGetPeriodBlocksQuery(trainingPlanId ?? 0, {
        skip: skipPlan,
    });

    const ready =
        !skipPlan &&
        !isLoadingPlan &&
        !isFetchingPlan &&
        !isPlanError &&
        !isLoadingBlocks &&
        !isFetchingBlocks &&
        !isBlocksError &&
        sessionDate.length > 0;

    return resolveSessionPlanAlignmentAlert({
        trainingPlanId,
        periodBlockId: input.periodBlockId,
        sessionDate,
        currentPlanId: activePlan?.id ?? null,
        periodBlocks,
        ready: linkedToPlan && !hasBlock ? ready : true,
    });
}
