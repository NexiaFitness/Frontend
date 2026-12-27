/**
 * EditTemplateSessionPage.tsx — Editor de una sesión dentro de una plantilla de plan.
 *
 * Contexto: las filas, el buscador y la validación son los de Crear y Editar sesión
 * (useSessionConstructorEditor + SessionConstructorSection); se guarda en la API de plantillas.
 * Notas de mantenimiento: lo que llega del servidor entra con `loadRows` y no marca cambios; lo que
 * toca el entrenador pasa por `editForm` o el constructor y activa la pregunta al salir.
 *
 * @author Frontend Team
 * @since PR5
 * @updated 10.5.0 — piezas comunes del constructor y aviso de cambios sin guardar
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";

import {
    useGetTemplateProgramSessionQuery,
    useReplaceTemplateProgramSessionBlocksMutation,
    useUpdateTemplateProgramSessionMutation,
} from "@nexia/shared/api/templateProgramApi";
import { useExerciseNamesByIds } from "@nexia/shared/hooks/exercises";
import { getMutationErrorMessage } from "@nexia/shared";
import { useScrollDashboardWhenReady } from "@/hooks/useScrollDashboardWhenReady";
import { useUnsavedLeaveGuard } from "@/hooks/useUnsavedLeaveGuard";
import { Button } from "@/components/ui/buttons";
import { LoadingSpinner, Alert, useToast } from "@/components/ui/feedback";
import { Input, FormSelect, Textarea } from "@/components/ui/forms";
import { PageTitle } from "@/components/dashboard/shared";
import { SessionConstructorSection } from "@/components/sessionProgramming/editor/SessionConstructorSection";
import { applyConstructorExerciseNames } from "@/components/sessionProgramming/constructor/utils/applyConstructorExerciseNames";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import { DASHBOARD_FIXED_FOOTER_PADDING_CLASS } from "@/lib/dashboardScroll";
import { cn } from "@/lib/utils";
import { SESSION_TYPES } from "@/pages/sessionProgramming/sessionFormConstants";
import { useSessionConstructorEditor } from "@/pages/sessionProgramming/useSessionConstructorEditor";
import { constructorRowsToSessionContentContract } from "./constructorRowsToSessionContentContract";
import { templateSessionBlocksToConstructorRows } from "./templateSessionBlocksToConstructorRows";

function sliderDisplay1to10(raw: string, fallback: number): number {
    const n = Number(raw);
    return Number.isFinite(n) && n >= 1 && n <= 10 ? n : fallback;
}

const DAY_OPTIONS = [
    { value: "1", label: "Lunes" },
    { value: "2", label: "Martes" },
    { value: "3", label: "Miércoles" },
    { value: "4", label: "Jueves" },
    { value: "5", label: "Viernes" },
    { value: "6", label: "Sábado" },
    { value: "7", label: "Domingo" },
];

function dayLabel(day: number): string {
    return (DAY_OPTIONS.find((option) => option.value === String(day))?.label ?? "").toLowerCase();
}

export const EditTemplateSessionPage: React.FC = () => {
    const navigate = useNavigate();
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

    const { data: session, isLoading, isError } = useGetTemplateProgramSessionQuery(
        { templateId, sessionId },
        { skip: !templateId || !sessionId },
    );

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
        navigate(`/dashboard/training-plans/templates/${templateId}/edit`);
    }, [navigate, templateId]);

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
                        ? sliderDisplay1to10(formData.plannedIntensity, 5)
                        : null,
                    planned_volume: formData.plannedVolume
                        ? sliderDisplay1to10(formData.plannedVolume, 5)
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
    const subtitle = useMemo(
        () =>
            session
                ? `Semana ${session.program_week} · ${dayLabel(session.day_of_week)}`
                : undefined,
        [session],
    );

    if (!templateId || !sessionId) {
        return <Alert variant="error">Ruta de sesión no válida.</Alert>;
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isError || !session) {
        return <Alert variant="error">No se pudo cargar la sesión de plantilla.</Alert>;
    }

    return (
        <div className={cn("space-y-6 px-4 py-6 lg:px-8", DASHBOARD_FIXED_FOOTER_PADDING_CLASS)}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <PageTitle title="Editar sesión de plantilla" subtitle={subtitle} />
                <PlatformHeaderBackButton onClick={handleBack} label="Volver al editor" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-lg border border-border bg-card p-6 shadow">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-semibold">Nombre *</label>
                            <Input
                                value={formData.sessionName}
                                onChange={(e) =>
                                    editForm({ sessionName: e.target.value })
                                }
                            />
                            {formErrors.sessionName ? (
                                <p className="mt-1 text-xs text-destructive">{formErrors.sessionName}</p>
                            ) : null}
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-semibold">Tipo *</label>
                            <FormSelect
                                value={formData.sessionType}
                                onChange={(e) =>
                                    editForm({ sessionType: e.target.value })
                                }
                                options={SESSION_TYPES}
                            />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-semibold">Semana programa</label>
                            <Input
                                type="number"
                                min={1}
                                value={formData.programWeek}
                                onChange={(e) =>
                                    editForm({ programWeek: e.target.value })
                                }
                            />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-semibold">Día</label>
                            <FormSelect
                                value={formData.dayOfWeek}
                                onChange={(e) =>
                                    editForm({ dayOfWeek: e.target.value })
                                }
                                options={DAY_OPTIONS}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold">Notas</label>
                            <Textarea
                                rows={2}
                                value={formData.notes}
                                onChange={(e) => editForm({ notes: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                <SessionConstructorSection
                    editor={editor}
                    blockQualitySlugs={[]}
                    axialScore={null}
                    clientId={null}
                    activeInjuries={[]}
                />

                <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={handleBack} disabled={isSaving}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="primary" isLoading={isSaving} disabled={isSaving}>
                        Guardar sesión
                    </Button>
                </div>
            </form>
            <DiscardUnsavedChangesModal
                isOpen={leaveGuard.isAsking}
                onConfirm={leaveGuard.discard}
                onCancel={leaveGuard.stay}
            />
        </div>
    );
};
