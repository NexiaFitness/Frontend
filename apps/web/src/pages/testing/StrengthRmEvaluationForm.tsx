/**
 * StrengthRmEvaluationForm.tsx — Alta corta de 1RM de catálogo.
 *
 * El entrenador elige ejercicio y resultado en kg. El sistema reutiliza o crea el protocolo.
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMutationErrorMessage, type PhysicalTestOut } from "@nexia/shared";
import { useCreateStrengthRmResult } from "@nexia/shared/hooks/clients/useCreateStrengthRmResult";
import type { ExercisePickerOut } from "@nexia/shared/hooks/exercises";
import { Button } from "@/components/ui/buttons";
import { Alert, useToast } from "@/components/ui/feedback";
import {
    Checkbox,
    DatePickerButton,
    FormField,
    Input,
    Textarea,
} from "@/components/ui/forms";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { ExercisePickerPanel } from "@/components/exercises/ExercisePickerPanel";
import { cn } from "@/lib/utils";
import {
    CREATE_EVAL_BASELINE_LABEL,
    CREATE_EVAL_CANCEL,
    CREATE_EVAL_CLIENT_LABEL,
    CREATE_EVAL_CONDITIONS_LABEL,
    CREATE_EVAL_CONDITIONS_PLACEHOLDER,
    CREATE_EVAL_DATE_LABEL,
    CREATE_EVAL_ERROR,
    CREATE_EVAL_EXERCISE_CHANGE,
    CREATE_EVAL_EXERCISE_LABEL,
    CREATE_EVAL_EXERCISE_NAME,
    CREATE_EVAL_EXERCISE_PLACEHOLDER,
    CREATE_EVAL_EXERCISE_REQUIRED,
    CREATE_EVAL_EXERCISE_ROW,
    CREATE_EVAL_FOOTER_ACTIONS,
    CREATE_EVAL_FOOTER_BTN,
    CREATE_EVAL_FORM_BODY,
    CREATE_EVAL_FORM_CARD,
    CREATE_EVAL_FORM_DIVIDER,
    CREATE_EVAL_INVALID_VALUE,
    CREATE_EVAL_KG_SUFFIX,
    CREATE_EVAL_NOTES_LABEL,
    CREATE_EVAL_NOTES_PLACEHOLDER,
    CREATE_EVAL_OPTIONAL_BLOCK,
    CREATE_EVAL_RM_GRID,
    CREATE_EVAL_RM_LAYOUT,
    CREATE_EVAL_SECTION,
    CREATE_EVAL_SECTION_TITLE,
    CREATE_EVAL_STRENGTH_PR_HINT,
    CREATE_EVAL_SUBMIT,
    CREATE_EVAL_SUBMIT_CTA,
    CREATE_EVAL_SUCCESS,
    CREATE_EVAL_SURFACE_LABEL,
    CREATE_EVAL_SURFACE_PLACEHOLDER,
    CREATE_EVAL_USE_CATALOG,
    CREATE_EVAL_VALUE_LABEL,
    CREATE_EVAL_VALUE_PLACEHOLDER,
    parseEvaluationValue,
} from "./createTestEvaluationPresentation";

const FORM_VARIANT = "premium" as const;

interface StrengthRmEvaluationFormProps {
    clientId: number;
    clientName: string;
    trainerId: number;
    returnPath: string;
    lockedTest?: PhysicalTestOut;
    onUseCatalog: () => void;
}

function todayIsoDate(): string {
    return new Date().toISOString().slice(0, 10);
}

export const StrengthRmEvaluationForm: React.FC<StrengthRmEvaluationFormProps> = ({
    clientId,
    clientName,
    trainerId,
    returnPath,
    lockedTest,
    onUseCatalog,
}) => {
    const navigate = useNavigate();
    const { showSuccess, showError } = useToast();
    const { recordStrengthRm, isRecording } = useCreateStrengthRmResult();

    const lockedExerciseId = lockedTest?.primary_exercise_id ?? null;
    const [exerciseId, setExerciseId] = useState<number | null>(lockedExerciseId);
    const [exerciseName, setExerciseName] = useState(
        lockedTest?.name?.replace(/\s+1RM$/i, "") ?? "",
    );
    const [pickerOpen, setPickerOpen] = useState(false);
    const [value, setValue] = useState("");
    const [testDate, setTestDate] = useState(todayIsoDate());
    const [isBaseline, setIsBaseline] = useState(false);
    const [surface, setSurface] = useState("");
    const [conditions, setConditions] = useState("");
    const [notes, setNotes] = useState("");
    const [formError, setFormError] = useState<string | null>(null);

    const exerciseLocked = lockedExerciseId != null;

    const exerciseLabel = exerciseName || CREATE_EVAL_EXERCISE_PLACEHOLDER;

    const handleSelect = (exercise: ExercisePickerOut) => {
        setExerciseId(exercise.id);
        setExerciseName(exercise.nombre);
        setPickerOpen(false);
        setFormError(null);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setFormError(null);
        if (exerciseId == null) {
            setFormError(CREATE_EVAL_EXERCISE_REQUIRED);
            return;
        }
        if (!trainerId) {
            setFormError("No se pudo cargar el perfil del entrenador.");
            return;
        }
        const parsed = parseEvaluationValue(value, "kg");
        if (!parsed.ok || parsed.value <= 0) {
            setFormError(CREATE_EVAL_INVALID_VALUE);
            return;
        }
        try {
            await recordStrengthRm({
                client_id: clientId,
                exercise_id: exerciseId,
                trainer_id: trainerId,
                test_date: testDate,
                value: parsed.value,
                is_baseline: isBaseline,
                notes: notes.trim() || null,
                surface: surface.trim() || null,
                conditions: conditions.trim() || null,
            });
            showSuccess(CREATE_EVAL_SUCCESS);
            navigate(returnPath);
        } catch (error) {
            showError(getMutationErrorMessage(error) || CREATE_EVAL_ERROR);
        }
    };

    return (
        <div className={CREATE_EVAL_RM_LAYOUT}>
            <form onSubmit={handleSubmit} className="min-w-0 flex-1">
                <div className={CREATE_EVAL_FORM_CARD}>
                    <NexiaGlassAccentRim />
                    <div className={CREATE_EVAL_FORM_DIVIDER} aria-hidden />
                    <div className={CREATE_EVAL_FORM_BODY}>
                        {formError && <Alert variant="error">{formError}</Alert>}

                        <section className={CREATE_EVAL_SECTION} aria-label="1RM">
                            <p className={CREATE_EVAL_SECTION_TITLE}>1RM</p>
                            <FormField label={CREATE_EVAL_CLIENT_LABEL} variant={FORM_VARIANT}>
                                <Input
                                    variant={FORM_VARIANT}
                                    value={clientName}
                                    readOnly
                                    disabled
                                />
                            </FormField>

                            <FormField
                                label={CREATE_EVAL_EXERCISE_LABEL}
                                required
                                variant={FORM_VARIANT}
                            >
                                <div className={CREATE_EVAL_EXERCISE_ROW}>
                                    <p className={CREATE_EVAL_EXERCISE_NAME}>{exerciseLabel}</p>
                                    {!exerciseLocked && (
                                        <Button
                                            type="button"
                                            variant="ghost-primary"
                                            size="sm"
                                            onClick={() => setPickerOpen(true)}
                                        >
                                            {exerciseId == null
                                                ? CREATE_EVAL_EXERCISE_PLACEHOLDER
                                                : CREATE_EVAL_EXERCISE_CHANGE}
                                        </Button>
                                    )}
                                </div>
                            </FormField>

                            <div className={CREATE_EVAL_RM_GRID}>
                                <FormField
                                    label={`${CREATE_EVAL_VALUE_LABEL} (${CREATE_EVAL_KG_SUFFIX})`}
                                    required
                                    variant={FORM_VARIANT}
                                >
                                    <Input
                                        variant={FORM_VARIANT}
                                        type="text"
                                        inputMode="decimal"
                                        value={value}
                                        onChange={(event) => setValue(event.target.value)}
                                        placeholder={CREATE_EVAL_VALUE_PLACEHOLDER}
                                    />
                                </FormField>
                                <FormField label={CREATE_EVAL_DATE_LABEL} variant={FORM_VARIANT}>
                                    <DatePickerButton
                                        label="Elegir fecha del test"
                                        variant="form"
                                        controlVariant={FORM_VARIANT}
                                        value={testDate}
                                        onChange={setTestDate}
                                    />
                                </FormField>
                            </div>

                            <Checkbox
                                label={CREATE_EVAL_BASELINE_LABEL}
                                checked={isBaseline}
                                onChange={(event) => setIsBaseline(event.target.checked)}
                            />
                        </section>

                        <div className={CREATE_EVAL_OPTIONAL_BLOCK}>
                            <p className={CREATE_EVAL_SECTION_TITLE}>Contexto (opcional)</p>
                            <FormField label={CREATE_EVAL_SURFACE_LABEL} variant={FORM_VARIANT}>
                                <Input
                                    variant={FORM_VARIANT}
                                    value={surface}
                                    onChange={(event) => setSurface(event.target.value)}
                                    placeholder={CREATE_EVAL_SURFACE_PLACEHOLDER}
                                />
                            </FormField>
                            <FormField
                                label={CREATE_EVAL_CONDITIONS_LABEL}
                                variant={FORM_VARIANT}
                            >
                                <Input
                                    variant={FORM_VARIANT}
                                    value={conditions}
                                    onChange={(event) => setConditions(event.target.value)}
                                    placeholder={CREATE_EVAL_CONDITIONS_PLACEHOLDER}
                                />
                            </FormField>
                            <Textarea
                                variant={FORM_VARIANT}
                                label={CREATE_EVAL_NOTES_LABEL}
                                value={notes}
                                onChange={(event) => setNotes(event.target.value)}
                                placeholder={CREATE_EVAL_NOTES_PLACEHOLDER}
                                rows={3}
                            />
                        </div>

                        <Alert variant="info">{CREATE_EVAL_STRENGTH_PR_HINT}</Alert>

                        {!exerciseLocked && (
                            <Button
                                type="button"
                                variant="ghost-primary"
                                size="sm"
                                onClick={onUseCatalog}
                            >
                                {CREATE_EVAL_USE_CATALOG}
                            </Button>
                        )}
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
                            disabled={isRecording || !trainerId}
                        >
                            {isRecording ? "Guardando…" : CREATE_EVAL_SUBMIT}
                        </Button>
                    </div>
                </DashboardFixedFooter>
            </form>

            <ExercisePickerPanel
                isOpen={pickerOpen}
                onClose={() => setPickerOpen(false)}
                onSelect={handleSelect}
                clientId={clientId}
                mode="sidebar"
            />
        </div>
    );
};
