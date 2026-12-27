/**
 * AthleteSessionSummaryPage.tsx — V06 resumen post-sesión (F2 + F3d-FE-01).
 * Celebración premium + nota IA condicional. Sin cambios en V01 dashboard.
 */

import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/buttons";
import { AthletePageLoading } from "@/components/athlete/AthletePageLoading";
import { AthleteQueryErrorState } from "@/components/athlete/feedback/AthleteQueryErrorState";
import { ATHLETE_QUERY_ERROR_COPY } from "@/components/athlete/feedback/athleteQueryErrorPresentation";
import { PostSessionAiInsightCard } from "@/components/athlete/postSession/PostSessionAiInsightCard";
import { PostSessionCelebrationHero } from "@/components/athlete/postSession/PostSessionCelebrationHero";
import { PostSessionExercisesPanel } from "@/components/athlete/postSession/PostSessionExercisesPanel";
import { PostSessionHighlightsStrip } from "@/components/athlete/postSession/PostSessionHighlightsStrip";
import { AthleteFixedFooter } from "@/components/athlete/layout/AthleteFixedFooter";
import { ATHLETE_PAGE_X } from "@/components/athlete/layout/athleteLayoutClasses";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";
import { NexiaPremiumDivider } from "@/components/ui/surface/NexiaPremiumDivider";
import { cn } from "@/lib/utils";
import { useAthletePostSessionCelebration } from "@/hooks/athlete/useAthletePostSessionCelebration";
import { useAthleteSessionShare } from "@/hooks/athlete/useAthleteSessionShare";
import { useDashboardScreenBack } from "@/hooks/useDashboardScreenBack";

export const AthleteSessionSummaryPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const sessionId = Number(id);
    const navigate = useNavigate();
    const goBack = useDashboardScreenBack(`/dashboard/sessions/${sessionId}`, true);

    const {
        report,
        celebration,
        completionPercent,
        aiInsight,
        showAiInsight,
        isAiLoading,
        isLoading,
        isError,
        refetch,
    } = useAthletePostSessionCelebration(sessionId);

    const { canShare, isSharing, share } = useAthleteSessionShare(report);

    if (isLoading) {
        return <AthletePageLoading variant="session-summary" />;
    }

    if (isError || !report || !celebration) {
        return (
            <AthleteQueryErrorState
                title={ATHLETE_QUERY_ERROR_COPY.summary.title}
                body={ATHLETE_QUERY_ERROR_COPY.summary.body}
                onRetry={() => {
                    void refetch();
                }}
                onBack={() => navigate("/dashboard/sessions")}
                backLabel={ATHLETE_QUERY_ERROR_COPY.sessionsCta}
            />
        );
    }

    return (
        <div className={`flex min-h-full flex-col ${ATHLETE_PAGE_X} pt-4 lg:pb-8`}>
            <div className="flex-1 space-y-5">
                <PostSessionCelebrationHero
                    celebration={celebration}
                    completionPercent={completionPercent}
                    actualSets={report.total_actual_sets}
                    plannedSets={report.total_planned_sets}
                    completionUnitsLabel={report.completion_units_label}
                    canShare={canShare}
                    isSharing={isSharing}
                    onShare={() => void share()}
                />

                <NexiaPremiumDivider className="w-full" />

                <PostSessionHighlightsStrip highlights={report.highlights} />

                {showAiInsight && (
                    <PostSessionAiInsightCard insight={aiInsight} isLoading={isAiLoading} />
                )}

                <PostSessionExercisesPanel
                    exercises={report.exercises}
                    timedBlocks={report.timed_blocks}
                />
            </div>

            <AthleteFixedFooter size={report.has_feedback ? "double" : "single"}>
                <Button
                    variant="primary"
                    className={cn(ATHLETE_PRIMARY_CTA, "font-semibold")}
                    onClick={() => goBack()}
                >
                    Volver
                </Button>
                {report.has_feedback && (
                    <Button
                        variant="ghost-primary"
                        className="min-h-touch-athlete w-full"
                        onClick={() => navigate("/dashboard/feedback")}
                    >
                        Ver mis notas
                    </Button>
                )}
            </AthleteFixedFooter>
        </div>
    );
};
