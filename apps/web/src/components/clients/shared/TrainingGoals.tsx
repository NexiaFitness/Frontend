/**
 * TrainingGoals.tsx — Paso del wizard de Onboarding: Objetivos
 *
 * Contexto:
 * - Step 3 del wizard de alta de clientes y paso 2 del onboarding atleta.
 * - Captura: objetivo principal de entrenamiento.
 * - Campo obligatorio: objetivo_entrenamiento.
 * - Controles: FormCombobox, DatePickerButton y Textarea premium (DESIGN_PREMIUM §5.3).
 *
 * @author Frontend
 * @since v2.4.0
 * @updated v2.4.1 - Props renombradas (data→formData, onChange→updateField)
 * @updated v2.4.2 - Controles premium reutilizables; sin select ni date nativos
 */

import React from "react";
import type { TrainingGoalsStepProps } from "@nexia/shared/types/clientOnboarding";
import { TRAINING_GOAL_ENUM, type TrainingGoal } from "@nexia/shared";
import { errorClass, helperClass, sectionHeadingClass, sectionDividerClass } from "./formFieldStyles";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import {
    DatePickerButton,
    FormCombobox,
    FormField,
    Textarea,
    type ComboboxOption,
} from "@/components/ui/forms";

interface TrainingGoalsProps extends TrainingGoalsStepProps {
    hideHeading?: boolean;
}

const FORM_VARIANT = "premium" as const;

const TRAINING_GOAL_OPTIONS: ComboboxOption[] = [
    { value: TRAINING_GOAL_ENUM.HIPERTROFIA, label: "Hipertrofia muscular" },
    { value: TRAINING_GOAL_ENUM.FUERZA, label: "Fuerza máxima" },
    { value: TRAINING_GOAL_ENUM.POTENCIA, label: "Potencia / explosividad" },
    { value: TRAINING_GOAL_ENUM.RESISTENCIA, label: "Resistencia cardiovascular" },
    { value: TRAINING_GOAL_ENUM.PERDIDA_PESO, label: "Pérdida de peso / definición" },
    { value: TRAINING_GOAL_ENUM.REHABILITACION, label: "Rehabilitación / readaptación" },
    { value: TRAINING_GOAL_ENUM.FITNESS_GENERAL, label: "Fitness general / salud" },
    { value: TRAINING_GOAL_ENUM.RENDIMIENTO_DEPORTIVO, label: "Rendimiento deportivo" },
];

function isTrainingGoal(value: string): value is TrainingGoal {
    return TRAINING_GOAL_OPTIONS.some((option) => option.value === value);
}

export const TrainingGoals: React.FC<TrainingGoalsProps> = ({
    formData,
    errors,
    updateField,
    hideHeading = false,
}) => {
    return (
        <div>
            <div>
                {!hideHeading && (
                    <div className="mb-4 flex items-center gap-3">
                        <h3 className={sectionHeadingClass}>Parámetros de Entrenamiento</h3>
                        <div className={sectionDividerClass} />
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                        label="Objetivo"
                        htmlFor="training-goals-objetivo"
                        required
                        variant={FORM_VARIANT}
                    >
                        <FormCombobox
                            id="training-goals-objetivo"
                            size="sm"
                            variant={FORM_VARIANT}
                            value={formData.objetivo_entrenamiento || ""}
                            onChange={(value) => {
                                if (isTrainingGoal(value)) {
                                    updateField("objetivo_entrenamiento", value);
                                }
                            }}
                            options={TRAINING_GOAL_OPTIONS}
                            placeholder="Selecciona un objetivo"
                            ariaLabel="Objetivo"
                            invalid={Boolean(errors.objetivo_entrenamiento)}
                        />
                        {errors.objetivo_entrenamiento ? (
                            <p className={errorClass}>{errors.objetivo_entrenamiento}</p>
                        ) : null}
                    </FormField>
                    <FormField
                        label="Fecha de definición del objetivo (opcional)"
                        htmlFor="training-goals-fecha"
                        variant={FORM_VARIANT}
                    >
                        <DatePickerButton
                            id="training-goals-fecha"
                            label="dd/mm/aaaa"
                            aria-label="Fecha de definición del objetivo"
                            value={formData.fecha_definicion_objetivo || ""}
                            onChange={(value) => updateField("fecha_definicion_objetivo", value)}
                            variant="form"
                            controlVariant={FORM_VARIANT}
                            max={toLocalISO(new Date())}
                            className={
                                errors.fecha_definicion_objetivo ? "border-destructive" : undefined
                            }
                        />
                        {errors.fecha_definicion_objetivo ? (
                            <p className={errorClass}>{errors.fecha_definicion_objetivo}</p>
                        ) : null}
                    </FormField>
                </div>

                <div className="mt-4">
                    <FormField
                        label="Descripción detallada de objetivos (opcional)"
                        htmlFor="training-goals-descripcion"
                        variant={FORM_VARIANT}
                    >
                        <Textarea
                            id="training-goals-descripcion"
                            variant={FORM_VARIANT}
                            value={formData.descripcion_objetivos || ""}
                            onChange={(e) => updateField("descripcion_objetivos", e.target.value)}
                            placeholder="Describe con más detalle tus objetivos..."
                            rows={4}
                            maxLength={1000}
                            error={errors.descripcion_objetivos}
                        />
                        {formData.descripcion_objetivos ? (
                            <p className={helperClass}>
                                {formData.descripcion_objetivos.length}/1000 caracteres
                            </p>
                        ) : null}
                    </FormField>
                </div>
            </div>
        </div>
    );
};
