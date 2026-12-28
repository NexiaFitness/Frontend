/**
 * EditTemplateSessionPage.tsx — Editor de una sesión dentro de una plantilla de plan.
 *
 * Contexto: mismos datos, orden y pie que Crear y Editar sesión. Los músculos no tienen
 * objetivo porque aún no hay cliente. Se guarda en la API de plantillas.
 * Notas de mantenimiento: lo que llega del servidor entra con `loadRows` y no marca cambios.
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
    useGetTemplateProgramSessionQuery,
    useReplaceTemplateProgramSessionBlocksMutation,
    useUpdateTemplateProgramSessionMutation,
} from "@nexia/shared/api/templateProgramApi";
import { useGetTrainingPlanTemplateQuery } from "@nexia/shared/api/trainingPlansApi";
import { useExerciseNamesByIds } from "@nexia/shared/hooks/exercises";
import { getMutationErrorMessage } from "@nexia/shared";
import { useScrollDashboardWhenReady } from "@/hooks/useScrollDashboardWhenReady";
import { useUnsavedLeaveGuard } from "@/hooks/useUnsavedLeaveGuard";
import { Button } from "@/components/ui/buttons";
import { LoadingSpinner, Alert, useToast } from "@/components/ui/feedback";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { SessionConstructorSection } from "@/components/sessionProgramming/editor/SessionConstructorSection";
import { SessionEditorHeader } from "@/components/sessionProgramming/editor/SessionEditorHeader";
import { SessionNotesSection } from "@/components/sessionProgramming/editor/SessionNotesSection";
import { applyConstructorExerciseNames } from "@/components/sessionProgramming/constructor/utils/applyConstructorExerciseNames";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import { TemplateSessionDataCard } from "@/components/trainingPlans/TemplateSessionDataCard";
import { TemplateSessionMusclesCard } from "@/components/trainingPlans/TemplateSessionMusclesCard";
import { labelTemplateProgramDay } from "@/components/trainingPlans/templateEditorPresentation";
import {
    SESSION_PROGRAMMING_FOOTER_ACTIONS,
    SESSION_PROGRAMMING_FOOTER_CANCEL,
    SESSION_PROGRAMMING_FOOTER_PRIMARY,
    SESSION_PROGRAMMING_FOOTER_ROW,
    SESSION_PROGRAMMING_FOOTER_SHELL,
    SESSION_PROGRAMMING_FORM_STACK,
    SESSION_PROGRAMMING_GLOW,
    SESSION_PROGRAMMING_LOADING_ROW,
    SESSION_PROGRAMMING_PAGE,
    SESSION_PROGRAMMING_STACK,
} from "@/components/sessionProgramming/sessionProgrammingPresentation";
import { SESSION_TYPES } from "@/pages/sessionProgramming/sessionFormConstants";
import { useSessionConstructorEditor } from "@/pages/sessionProgramming/useSessionConstructorEditor";
import { constructorRowsToSessionContentContract } from "./constructorRowsToSessionContentContract";
import { templateSessionBlocksToConstructorRows } from "./templateSessionBlocksToConstructorRows";
import { useTemplateSessionMuscles } from "./useTemplateSessionMuscles";
import { navigateDashboardBack } from "@/lib/sessionDetailNavigation";

export const EditTemplateSessionPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { templateId: templateIdParam, sessionId: sessionIdParam } = useParams<{
        templateId: string;
        sessionId: string;
    }>();
    const templateId = parseInt(templateIdParam || "0", 10);
    const sessionId = parseInt(sessionIdParam || "0", 10);

    const { showSuccess, showError } = useToast();
    const [hasUserEdits, setHasUserEdits] = useState(false);
    const leaveGuard = useUnsavedLeaveGuard(hasUserEdits);
    const markEdited = useCallback(() => setHasUserEdits(true), []);
    const editor = useSessionConstructorEditor(markEdited);
    const { rows: constructorRows, loadRows } = editor;
    const muscles = useTemplateSessionMuscles(constructorRows, editor.blockTypes);

    const { data: session, isLoading, isError } = useGetTemplateProgramSessionQuery(
        { templateId, sessionId },
        { skip: !templateId || !sessionId },
    );
    const { data: template } = useGetTrainingPlanTemplateQuery(templateId, {
        skip: !templateId,
    });

    const savedExerciseIds = useMemo(
        () =>
            (session?.blocks ?? []).flatMap((block) =>
                block.exercises.map((exercise) => exercise.exercise_id),
            ),
        [session?.blocks],
    );
    const { namesById: exerciseNameById } = useExerciseNamesByIds(savedExerciseIds);

    const [updateSession, { isLoading: isUpdatingMeta }] = useUpdateTemplateProgramSessionMutation();
    const [replaceBlocks, { isLoading: isReplacingBlocks }] =
        useReplaceTemplateProgramSessionBlocksMutation();

    const [formData, setFormData] = useState({
        sessionName: "",
        sessionType: "training",
        programWeek: "1",
        dayOfWeek: "1",
        plannedDuration: "",
        plannedIntensity: "",
        plannedVolume: "",
        notes: "",
    });
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const editForm = (patch: Partial<typeof formData>) => {
        markEdited();
        setFormData((prev) => ({ ...prev, ...patch }));
    };

    useScrollDashboardWhenReady(!isLoading && !!session);

    useEffect(() => {
        if (!session) return;
        setFormData({
            sessionName: session.session_name,
            sessionType: session.session_type,
            programWeek: String(session.program_week),
            dayOfWeek: String(session.day_of_week),
            plannedDuration:
                session.planned_duration != null ? String(session.planned_duration) : "",
            plannedIntensity:
                session.planned_intensity != null ? String(session.planned_intensity) : "",
            plannedVolume: session.planned_volume != null ? String(session.planned_volume) : "",
            notes: session.notes ?? "",
        });
        loadRows(templateSessionBlocksToConstructorRows(session.blocks ?? []));
    }, [session, loadRows]);

    useEffect(() => {
        loadRows((prev) => applyConstructorExerciseNames(prev, exerciseNameById));
    }, [exerciseNameById, session, loadRows]);

    const handleBack = useCallback(() => {
        navigateDashboardBack(
            navigate,
            location.state,
            `/dashboard/training-plans/templates/${templateId}/edit`,
        );
    }, [navigate, location.state, templateId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});

        const errors: Record<string, string> = {};
        if (!formData.sessionName.trim()) errors.sessionName = "El nombre es obligatorio";
        if (!formData.sessionType) errors.sessionType = "El tipo es obligatorio";

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        if (!editor.checkRows()) return;

        try {
            await updateSession({
                templateId,
                sessionId,
                data: {
                    session_name: formData.sessionName.trim(),
                    session_type: formData.sessionType,
                    program_week: Number(formData.programWeek),
                    day_of_week: Number(formData.dayOfWeek),
                    planned_duration: formData.plannedDuration
                        ? Number(formData.plannedDuration)
                        : null,
                    planned_intensity: formData.plannedIntensity
                        ? Number(formData.plannedIntensity)
                        : null,
                    planned_volume: formData.plannedVolume
                        ? Number(formData.plannedVolume)
                        : null,
                    notes: formData.notes.trim() || null,
                },
            }).unwrap();

            await replaceBlocks({
                templateId,
                sessionId,
                data: { blocks: constructorRowsToSessionContentContract(constructorRows) },
            }).unwrap();

            showSuccess("Sesión de plantilla guardada.");
            leaveGuard.leaveWithoutAsking(handleBack);
        } catch (err) {
            showError(getMutationErrorMessage(err));
        }
    };

    const isSaving = isUpdatingMeta || isReplacingBlocks;
    const contextLine = session
        ? `${template?.name ?? "Plantilla"} · Semana ${session.program_week}, ${labelTemplateProgramDay(session.day_of_week).toLowerCase()}`
        : "";

    if (!templateId || !sessionId) {
        return <Alert variant="error">Ruta de sesión no válida.</Alert>;
    }

    if (isLoading) {
        return (
            <div className={SESSION_PROGRAMMING_LOADING_ROW}>
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isError || !session) {
        return <Alert variant="error">No se pudo cargar la sesión de plantilla.</Alert>;
    }

    return (
        <>
            <div className={SESSION_PROGRAMMING_PAGE}>
                <div className={SESSION_PROGRAMMING_GLOW} aria-hidden />
                <div className={SESSION_PROGRAMMING_STACK}>
                    <SessionEditorHeader
                        title="Sesión de plantilla"
                        client={null}
                        contextLine={contextLine}
                        onBack={handleBack}
                    />
                    <form
                        id="edit-template-session-form"
                        onSubmit={handleSubmit}
                        className={SESSION_PROGRAMMING_FORM_STACK}
                    >
                        <TemplateSessionDataCard
                            form={formData}
                            types={SESSION_TYPES}
                            nameError={formErrors.sessionName}
                            onChange={editForm}
                        />
                        <TemplateSessionMusclesCard
                            rows={muscles.rows}
                            isLoading={muscles.isLoading}
                            isError={muscles.isError}
                        />
                        <SessionConstructorSection
                            editor={editor}
                            blockQualitySlugs={[]}
                            axialScore={null}
                            clientId={null}
                            activeInjuries={[]}
                        />
                        <SessionNotesSection
                            id="edit-template-session-notes"
                            value={formData.notes}
                            onChange={(notes) => editForm({ notes })}
                        />
                    </form>
                </div>
            </div>
            <DashboardFixedFooter className={SESSION_PROGRAMMING_FOOTER_SHELL}>
                <div className={SESSION_PROGRAMMING_FOOTER_ROW}>
                    <span className="hidden sm:block sm:flex-1" aria-hidden />
                    <div className={SESSION_PROGRAMMING_FOOTER_ACTIONS}>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_CANCEL}
                            onClick={handleBack}
                            disabled={isSaving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="edit-template-session-form"
                            variant="primary"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_PRIMARY}
                            isLoading={isSaving}
                            disabled={isSaving}
                        >
                            Guardar sesión
                        </Button>
                    </div>
                </div>
            </DashboardFixedFooter>
            <DiscardUnsavedChangesModal
                isOpen={leaveGuard.isAsking}
                onConfirm={leaveGuard.discard}
                onCancel={leaveGuard.stay}
            />
        </>
    );
};
