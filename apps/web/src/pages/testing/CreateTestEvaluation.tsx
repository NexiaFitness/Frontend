/**
 * CreateTestEvaluation.tsx — Flujo alta evaluación física (Spec 01 §5.3)
 *
 * Ruta: /dashboard/testing/register-evaluation
 * Query: clientId, category, testId (opcional)
 * Fuerza sin retest genérico usa el alta corta por ejercicio.
 */

import React, { useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { type TestCategory } from "@nexia/shared";
import {
    useGetClientQuery,
    useGetPhysicalTestsQuery,
} from "@nexia/shared/api/clientsApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner, ResourceQueryState } from "@/components/ui/feedback";
import { PageTitle } from "@/components/dashboard/shared";
import { cn } from "@/lib/utils";
import { clientTestingTabPath } from "@/components/clients/detail/clientTestingPresentation";
import { CreateTestEvaluationCatalog } from "./CreateTestEvaluationCatalog";
import { StrengthRmEvaluationForm } from "./StrengthRmEvaluationForm";
import {
    CREATE_EVAL_BACK_LABEL,
    CREATE_EVAL_GLOW,
    CREATE_EVAL_HEADER,
    CREATE_EVAL_LOADING_ROW,
    CREATE_EVAL_MISSING_CLIENT,
    CREATE_EVAL_MISSING_TRAINER,
    CREATE_EVAL_PAGE,
    CREATE_EVAL_PAGE_TITLE,
    CREATE_EVAL_STRENGTH_SUBTITLE,
    CREATE_EVAL_TITLE_WRAP,
} from "./createTestEvaluationPresentation";

const VALID_CATEGORIES = new Set<string>([
    "strength",
    "power",
    "speed",
    "aerobic",
    "anaerobic",
    "mobility",
]);

function isTestCategory(value: string): value is TestCategory {
    return VALID_CATEGORIES.has(value);
}

function parseCategory(value: string | null): TestCategory {
    if (value && isTestCategory(value)) {
        return value;
    }
    return "mobility";
}

export const CreateTestEvaluation: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { user } = useSelector((state: RootState) => state.auth);

    const clientIdParam = searchParams.get("clientId");
    const clientId = clientIdParam ? Number.parseInt(clientIdParam, 10) : NaN;
    const categoryParam = parseCategory(searchParams.get("category"));
    const testIdParam = searchParams.get("testId");
    const preselectedTestId = testIdParam ? Number.parseInt(testIdParam, 10) : null;

    const [useCatalog, setUseCatalog] = useState(false);

    const returnPath = useMemo(() => {
        const state = location.state as { from?: string } | null;
        if (state?.from) return state.from;
        if (Number.isFinite(clientId)) {
            return clientTestingTabPath(clientId, categoryParam);
        }
        return "/dashboard";
    }, [categoryParam, clientId, location.state]);

    const {
        data: client,
        isLoading: isLoadingClient,
        isError: isClientError,
        error: clientError,
        refetch: refetchClient,
    } = useGetClientQuery(clientId, {
        skip: !Number.isFinite(clientId),
    });
    const {
        data: trainerProfile,
        isLoading: isLoadingTrainer,
        isError: isTrainerError,
    } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });
    const { data: tests = [], isLoading: isLoadingTests } = useGetPhysicalTestsQuery(
        { category: "strength" },
        { skip: categoryParam !== "strength" },
    );

    const preselected = useMemo(() => {
        if (preselectedTestId == null || !Number.isFinite(preselectedTestId)) {
            return undefined;
        }
        return tests.find((test) => test.id === preselectedTestId);
    }, [preselectedTestId, tests]);

    const genericRetest =
        preselected != null && preselected.primary_exercise_id == null;
    const showStrengthRm =
        categoryParam === "strength" && !useCatalog && !genericRetest;

    if (!Number.isFinite(clientId)) {
        return (
            <div className={cn(CREATE_EVAL_PAGE, "space-y-4")}>
                <Alert variant="error">{CREATE_EVAL_MISSING_CLIENT}</Alert>
                <Button variant="outline" onClick={() => navigate("/dashboard")}>
                    Volver al panel
                </Button>
            </div>
        );
    }

    if (isLoadingClient) {
        return (
            <div className={CREATE_EVAL_LOADING_ROW}>
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isClientError || !client) {
        return (
            <ResourceQueryState
                error={clientError ?? { status: 404 }}
                resource="client"
                onRetry={() => {
                    void refetchClient();
                }}
                fallbackPath="/dashboard/clients"
                layout="page"
            />
        );
    }

    if (!showStrengthRm) {
        return <CreateTestEvaluationCatalog />;
    }

    const clientName = `${client.nombre} ${client.apellidos ?? ""}`.trim();
    const loading = isLoadingTrainer || isLoadingTests;
    const trainerMissing =
        user?.role === "trainer" && (isTrainerError || !trainerProfile);

    return (
        <div className={CREATE_EVAL_PAGE}>
            <div className={CREATE_EVAL_GLOW} aria-hidden />
            <div className={CREATE_EVAL_HEADER}>
                <PageTitle
                    title={CREATE_EVAL_PAGE_TITLE}
                    subtitle={CREATE_EVAL_STRENGTH_SUBTITLE}
                    className={CREATE_EVAL_TITLE_WRAP}
                />
                <PlatformHeaderBackButton
                    onClick={() => navigate(returnPath)}
                    label={CREATE_EVAL_BACK_LABEL}
                />
            </div>
            {loading ? (
                <div className={CREATE_EVAL_LOADING_ROW}>
                    <LoadingSpinner size="lg" />
                </div>
            ) : trainerMissing ? (
                <Alert variant="error">{CREATE_EVAL_MISSING_TRAINER}</Alert>
            ) : (
                <StrengthRmEvaluationForm
                    clientId={clientId}
                    clientName={clientName}
                    trainerId={trainerProfile?.id ?? 0}
                    returnPath={returnPath}
                    lockedTest={
                        preselected?.primary_exercise_id != null
                            ? preselected
                            : undefined
                    }
                    onUseCatalog={() => setUseCatalog(true)}
                />
            )}
        </div>
    );
};
