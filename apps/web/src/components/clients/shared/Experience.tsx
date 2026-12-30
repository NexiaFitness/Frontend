/**
 * Experience.tsx — Paso del wizard: Experiencia y disponibilidad de entrenamiento
 *
 * Contexto:
 * - Captura: nivel de experiencia, duración de sesión y días de entrenamiento.
 * - training_days es la fuente de verdad; exact_training_frequency y frecuencia_semanal
 *   se derivan en backend al guardar.
 *
 * @author Frontend
 * @since v2.4.0
 * @updated v2.4.1 - Props renombradas (data→formData, onChange→updateField)
 * @updated v2.4.2 - Labels con FormField premium
 * @updated v2.4.3 - Duración de sesión en columna bajo sm para que el copy no se parta
 */

import React from "react";
import type { ExperienceStepProps } from "@nexia/shared/types/clientOnboarding";
import {
    EXPERIENCE_ENUM,
    SESSION_DURATION_ENUM,
    TRAINING_DAY_VALUES,
    TRAINING_DAY_LABELS,
    type TrainingDayValue,
} from "@nexia/shared";
import { SegmentButton } from "@/components/ui/buttons";
import { FormField } from "@/components/ui/forms";
import { errorClass } from "./formFieldStyles";

const FORM_VARIANT = "premium" as const;

export const Experience: React.FC<ExperienceStepProps> = ({
    formData,
    errors,
    updateField,
}) => {
    return (
        <div className="space-y-8">
            {/* Nivel de experiencia con botones segmentados */}
            <FormField label="Nivel de Experiencia" required variant={FORM_VARIANT}>
                <div className="flex gap-2">
                    <SegmentButton
                        selected={formData.experiencia === EXPERIENCE_ENUM.BAJA}
                        onClick={() => updateField("experiencia", EXPERIENCE_ENUM.BAJA)}
                        size="md"
                    >
                        Baja
                    </SegmentButton>
                    <SegmentButton
                        selected={formData.experiencia === EXPERIENCE_ENUM.MEDIA}
                        onClick={() => updateField("experiencia", EXPERIENCE_ENUM.MEDIA)}
                        size="md"
                    >
                        Media
                    </SegmentButton>
                    <SegmentButton
                        selected={formData.experiencia === EXPERIENCE_ENUM.ALTA}
                        onClick={() => updateField("experiencia", EXPERIENCE_ENUM.ALTA)}
                        size="md"
                    >
                        Alta
                    </SegmentButton>
                </div>
                {errors.experiencia && <p className={errorClass}>{errors.experiencia}</p>}
            </FormField>

            {/* Duración de sesión con botones segmentados */}
            <FormField label="Duración de Sesiones" required variant={FORM_VARIANT}>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <SegmentButton
                        selected={formData.session_duration === SESSION_DURATION_ENUM.SHORT_LT_1H}
                        onClick={() => updateField("session_duration", SESSION_DURATION_ENUM.SHORT_LT_1H)}
                        size="md"
                    >
                        Corta (&lt;1h)
                    </SegmentButton>
                    <SegmentButton
                        selected={formData.session_duration === SESSION_DURATION_ENUM.MEDIUM_1H_TO_1H30}
                        onClick={() => updateField("session_duration", SESSION_DURATION_ENUM.MEDIUM_1H_TO_1H30)}
                        size="md"
                    >
                        Media (1h-1h30&apos;)
                    </SegmentButton>
                    <SegmentButton
                        selected={formData.session_duration === SESSION_DURATION_ENUM.LONG_GT_1H30}
                        onClick={() => updateField("session_duration", SESSION_DURATION_ENUM.LONG_GT_1H30)}
                        size="md"
                    >
                        Larga (&gt;1h30&apos;)
                    </SegmentButton>
                </div>
                {errors.session_duration && <p className={errorClass}>{errors.session_duration}</p>}
            </FormField>

            {/* Días de entrenamiento (L-D) — alineado con backend training_days */}
            <FormField label="Días de entrenamiento" required variant={FORM_VARIANT}>
                <div className="flex flex-wrap gap-2">
                    {TRAINING_DAY_VALUES.map((day) => {
                        const current = formData.training_days ?? [];
                        const isSelected = current.includes(day);
                        const toggle = () => {
                            if (isSelected) {
                                updateField(
                                    "training_days",
                                    current.filter((d) => d !== day)
                                );
                            } else {
                                updateField("training_days", [...current, day]);
                            }
                        };
                        return (
                            <SegmentButton
                                key={day}
                                selected={isSelected}
                                onClick={toggle}
                                size="sm"
                            >
                                {TRAINING_DAY_LABELS[day as TrainingDayValue]}
                            </SegmentButton>
                        );
                    })}
                </div>
                {errors.training_days && <p className={errorClass}>{errors.training_days}</p>}
            </FormField>
        </div>
    );
};
