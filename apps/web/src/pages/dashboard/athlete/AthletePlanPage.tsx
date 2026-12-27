/**
 * AthletePlanPage.tsx — Mi plan lectura (V08).
 */

import React from "react";
import { useReturnToOrigin } from "@/hooks/useReturnToOrigin";
import { AthletePlanOverview } from "@/components/athlete/plan/AthletePlanOverview";
import { AthleteEmptyState } from "@/components/athlete/empty/AthleteEmptyState";
import { AthletePageLoading } from "@/components/athlete/AthletePageLoading";
import { AthleteBackButton } from "@/components/athlete/feedback/AthleteBackButton";
import { AthleteQueryErrorState } from "@/components/athlete/feedback/AthleteQueryErrorState";
import { ATHLETE_QUERY_ERROR_COPY } from "@/components/athlete/feedback/athleteQueryErrorPresentation";
import { useAthletePlan } from "@/hooks/athlete/useAthletePlan";
import { ATHLETE_PAGE } from "@/components/athlete/layout/athleteLayoutClasses";

export const AthletePlanPage: React.FC = () => {
    const { goBack } = useReturnToOrigin({ fallbackPath: "/dashboard" });
    const plan = useAthletePlan();

    if (plan.isLoading) {
        return <AthletePageLoading variant="plan" />;
    }

    if (plan.isError) {
        return (
            <AthleteQueryErrorState
                title={ATHLETE_QUERY_ERROR_COPY.plan.title}
                body={ATHLETE_QUERY_ERROR_COPY.plan.body}
                onRetry={() => {
                    void plan.refetch();
                }}
                onBack={() => goBack()}
            />
        );
    }

    if (!plan.summary?.has_active_plan) {
        return (
            <div className={ATHLETE_PAGE}>
                <AthleteEmptyState
                    variant="plan"
                    action={<AthleteBackButton onClick={() => goBack()} />}
                />
            </div>
        );
    }

    return (
        <div className={ATHLETE_PAGE}>
            <AthletePlanOverview viewModel={plan} />
        </div>
    );
};
