/**
 * CreateTestEvaluationCatalog.tsx — Formulario de protocolo (resto de categorías y 1RM genérico)
 *
 * Ruta: /dashboard/testing/register-evaluation
 * Query: clientId, category, testId (opcional)
 * El protocolo, el alta propia y el resultado viven en paneles hermanos.
 */

import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import {
    useCreateTestEvaluation,
    type PhysicalTestOut,
    type TestCategory,
} from "@nexia/shared";
import { useGetClientQuery, useGetPhysicalTestsQuery } from "@nexia/shared/api/clientsApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner, useToast } from "@/components/ui/feedback";
import { PageTitle, DashboardFixedFooter } from "@/components/dashboard/shared";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import { clientTestingTabPath } from "@/components/clients/detail/clientTestingPresentation";
import { CreateTestEvaluationCatalogProtocol } from "./CreateTestEvaluationCatalogProtocol";
import { CreateTestEvaluationCatalogResult } from "./CreateTestEvaluationCatalogResult";
import { CreateTestEvaluationCustomPanel } from "./CreateTestEvaluationCustomPanel";
import {
    CREATE_EVAL_BACK_LABEL,
    CREATE_EVAL_CANCEL,
    CREATE_EVAL_ERROR,
    CREATE_EVAL_FOOTER_ACTIONS,
    CREATE_EVAL_FOOTER_BTN,
    CREATE_EVAL_FORM_BODY,
    CREATE_EVAL_FORM_CARD,
    CREATE_EVAL_FORM_DIVIDER,
    CREATE_EVAL_GLOW,
    CREATE_EVAL_HEADER,
    CREATE_EVAL_INVALID_TIME,
    CREATE_EVAL_INVALID_VALUE,
    CREATE_EVAL_LOADING_ROW,
    CREATE_EVAL_MISSING_CLIENT,
    CREATE_EVAL_MISSING_TRAINER,
    CREATE_EVAL_PAGE,
    CREATE_EVAL_PAGE_SUBTITLE,
    CREATE_EVAL_PAGE_SUBTITLE_RETEST,
    CREATE_EVAL_PAGE_TITLE,
    CREATE_EVAL_SELECT_TEST,
    CREATE_EVAL_SUBMIT,
    CREATE_EVAL_SUBMIT_CTA,
    CREATE_EVAL_SUCCESS,
    CREATE_EVAL_TITLE_WRAP,
    isStrengthRmUnit,
    parseEvaluationValue,
} from "./createTestEvaluationPresentation";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";

const VALID_CATEGORIES = new Set<string>([
    "strength",
    "power",
    "speed",
    "aerobic",
    "anaerobic",
    "mobility",
]);

function parseCategory(value: string | null): TestCategory {
    if (value && VALID_CATEGORIES.has(value)) {
        return value as TestCategory;
    }
    return "mobility";
}

function todayIsoDate(): string {
    return toLocalISO(new Date());
}

export const CreateTestEvaluationCatalog: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { showSuccess, showError } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);

    const clientIdParam = searchParams.get("clientId");
    const clientId = clientIdParam ? Number.parseInt(clientIdParam, 10) : NaN;
    const categoryParam = parseCategory(searchParams.get("category"));
    const testIdParam = searchParams.get("testId");
    const preselectedTestId = testIdParam ? Number.parseInt(testIdParam, 10) : null;

    const returnPath = useMemo(() => {
        const state = location.state as { from?: string } | null;
        if (state?.from) return state.from;
        if (Number.isFinite(clientId)) {
            return clientTestingTabPath(clientId, categoryParam);
        }
        return "/dashboard";
    }, [categoryParam, clientId, location.state]);

    const { data: client, isLoading: isLoadingClient } = useGetClientQuery(clientId, {
        skip: !Number.isFinite(clientId),
    });

    const { data: trainerProfile, isLoading: isLoadingTrainer } =
        useGetCurrentTrainerProfileQuery(undefined, {
            skip: !user || user.role !== "trainer",
        });
    const trainerId = trainerProfile?.id ?? 0;

    const [filterCategory, setFilterCategory] = useState<TestCategory>(categoryParam);
    const { data: tests = [], isLoading: isLoadingTests, refetch: refetchTests } =
        useGetPhysicalTestsQuery({ category: filterCategory });

    const { registerEvaluation, createCustomTest, isRegistering, isCreatingTest } =
        useCreateTestEvaluation();

    const [selectedTestId, setSelectedTestId] = useState<number | "">("");
    const [value, setValue] = useState("");
    const [unit, setUnit] = useState("");
    const [testDate, setTestDate] = useState(todayIsoDate());
    const [isBaseline, setIsBaseline] = useState(false);
    const [surface, setSurface] = useState("");
    const [conditions, setConditions] = useState("");
    const [notes, setNotes] = useState("");
    const [formError, setFormError] = useState<string | null>(null);

    const [showCustomForm, setShowCustomForm] = useState(false);
    const [customName, setCustomName] = useState("");
    const [customUnit, setCustomUnit] = useState("");
    const [customFrequency, setCustomFrequency] = useState("");
    const [customDescription, setCustomDescription] = useState("");
    const [isCreatingCustom, setIsCreatingCustom] = useState(false);

    useEffect(() => {
        setFilterCategory(categoryParam);
    }, [categoryParam]);

    useEffect(() => {
        if (preselectedTestId != null && Number.isFinite(preselectedTestId)) {
            setSelectedTestId(preselectedTestId);
        }
    }, [preselectedTestId]);

    const selectedTest: PhysicalTestOut | undefined = useMemo(() => {
        if (selectedTestId === "") return undefined;
        return tests.find((test) => test.id === selectedTestId);
    }, [selectedTestId, tests]);

    useEffect(() => {
        if (selectedTest?.unit) {
            setUnit(selectedTest.unit);
        }
    }, [selectedTest?.id, selectedTest?.unit]);

    const testOptions = useMemo(
        () =>
            tests.map((test) => ({
                value: String(test.id),
                label: test.is_standard ? test.name : `${test.name} (custom)`,
            })),
        [tests],
    );

    const showStrengthPrHint =
        selectedTest != null &&
        isStrengthRmUnit(selectedTest.category as TestCategory, unit) &&
        (selectedTest.primary_exercise_id != null ||
            selectedTest.linked_exercise_id != null);

    const clientLabel = client
        ? `${client.nombre} ${client.apellidos ?? ""}`.trim()
        : `Cliente #${clientId}`;

    const handleCreateCustomTest = async () => {
        setFormError(null);
        const name = customName.trim();
        const customUnitValue = customUnit.trim();
        if (!name || !customUnitValue) {
            setFormError("Nombre y unidad son obligatorios para crear una evaluación.");
            return;
        }

        const frequency = customFrequency.trim()
            ? Number.parseInt(customFrequency, 10)
            : null;
        if (customFrequency.trim() && (!Number.isFinite(frequency) || frequency! <= 0)) {
            setFormError("La frecuencia debe ser un número entero positivo.");
            return;
        }

        setIsCreatingCustom(true);
        try {
            const created = await createCustomTest({
                name,
                category: filterCategory,
                unit: customUnitValue,
                description: customDescription.trim() || null,
                default_frequency_weeks: frequency,
            });
            await refetchTests();
            setSelectedTestId(created.id);
            setUnit(created.unit);
            setShowCustomForm(false);
            setCustomName("");
            setCustomUnit("");
            setCustomFrequency("");
            setCustomDescription("");
        } catch {
            showError(CREATE_EVAL_ERROR);
        } finally {
            setIsCreatingCustom(false);
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setFormError(null);

        if (!Number.isFinite(clientId)) {
            setFormError(CREATE_EVAL_MISSING_CLIENT);
            return;
        }
        if (!trainerId) {
            setFormError(CREATE_EVAL_MISSING_TRAINER);
            return;
        }
        if (selectedTestId === "") {
            setFormError(CREATE_EVAL_SELECT_TEST);
            return;
        }

        const parsed = parseEvaluationValue(value, unit.trim() || selectedTest?.unit || "");
        if (!parsed.ok) {
            setFormError(
                parsed.timeExpected ? CREATE_EVAL_INVALID_TIME : CREATE_EVAL_INVALID_VALUE,
            );
            return;
        }

        const resolvedUnit = unit.trim() || selectedTest?.unit || "";
        if (!resolvedUnit) {
            setFormError("Indica la unidad del resultado.");
            return;
        }

        try {
            await registerEvaluation({
                client_id: clientId,
                trainer_id: trainerId,
                test_id: selectedTestId,
                test_date: testDate,
                value: parsed.value,
                unit: resolvedUnit,
                is_baseline: isBaseline,
                notes: notes.trim() || null,
                surface: surface.trim() || null,
                conditions: conditions.trim() || null,
            });
            showSuccess(CREATE_EVAL_SUCCESS);
            navigate(returnPath);
        } catch {
            showError(CREATE_EVAL_ERROR);
        }
    };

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

    const isPageLoading = isLoadingClient || isLoadingTrainer || isLoadingTests;
    const pageSubtitle =
        preselectedTestId != null && Number.isFinite(preselectedTestId)
            ? CREATE_EVAL_PAGE_SUBTITLE_RETEST
            : CREATE_EVAL_PAGE_SUBTITLE;

    return (
        <div className={CREATE_EVAL_PAGE}>
            <div className={CREATE_EVAL_GLOW} aria-hidden />

            <div className={CREATE_EVAL_HEADER}>
                <PageTitle
                    title={CREATE_EVAL_PAGE_TITLE}
                    subtitle={pageSubtitle}
                    className={CREATE_EVAL_TITLE_WRAP}
                />
                <PlatformHeaderBackButton
                    onClick={() => navigate(returnPath)}
                    label={CREATE_EVAL_BACK_LABEL}
                />
            </div>

            {isPageLoading ? (
                <div className={CREATE_EVAL_LOADING_ROW}>
                    <LoadingSpinner size="lg" />
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className={CREATE_EVAL_FORM_CARD}>
                        <NexiaGlassAccentRim />
                        <div className={CREATE_EVAL_FORM_DIVIDER} aria-hidden />
                        <div className={CREATE_EVAL_FORM_BODY}>
                            {formError && <Alert variant="error">{formError}</Alert>}

                            <CreateTestEvaluationCatalogProtocol
                                clientLabel={clientLabel}
                                filterCategory={filterCategory}
                                selectedTestId={selectedTestId}
                                testOptions={testOptions}
                                testsEmpty={tests.length === 0}
                                onCategoryChange={(next) => {
                                    setFilterCategory(next);
                                    setSelectedTestId("");
                                }}
                                onTestChange={setSelectedTestId}
                                onToggleCustomForm={() =>
                                    setShowCustomForm((prev) => !prev)
                                }
                            />

                            {showCustomForm && (
                                <CreateTestEvaluationCustomPanel
                                    customName={customName}
                                    customUnit={customUnit}
                                    customFrequency={customFrequency}
                                    customDescription={customDescription}
                                    isCreating={isCreatingCustom || isCreatingTest}
                                    onNameChange={setCustomName}
                                    onUnitChange={setCustomUnit}
                                    onFrequencyChange={setCustomFrequency}
                                    onDescriptionChange={setCustomDescription}
                                    onSubmit={() => void handleCreateCustomTest()}
                                />
                            )}

                            <CreateTestEvaluationCatalogResult
                                value={value}
                                unit={unit}
                                testDate={testDate}
                                isBaseline={isBaseline}
                                surface={surface}
                                conditions={conditions}
                                notes={notes}
                                selectedTest={selectedTest}
                                showStrengthPrHint={showStrengthPrHint}
                                onValueChange={setValue}
                                onUnitChange={setUnit}
                                onDateChange={setTestDate}
                                onBaselineChange={setIsBaseline}
                                onSurfaceChange={setSurface}
                                onConditionsChange={setConditions}
                                onNotesChange={setNotes}
                            />
                        </div>
                    </div>

                    <DashboardFixedFooter>
                        <div className={CREATE_EVAL_FOOTER_ACTIONS}>
                            <Button
                                type="button"
                                variant="outline-primary"
                                size="sm"
                                className={CREATE_EVAL_FOOTER_BTN}
                                onClick={() => navigate(returnPath)}
                            >
                                {CREATE_EVAL_CANCEL}
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                size="sm"
                                className={cn(CREATE_EVAL_FOOTER_BTN, CREATE_EVAL_SUBMIT_CTA)}
                                disabled={isRegistering || isCreatingTest || !trainerId}
                            >
                                {isRegistering ? "Guardando…" : CREATE_EVAL_SUBMIT}
                            </Button>
                        </div>
                    </DashboardFixedFooter>
                </form>
            )}
        </div>
    );
};
