/**
 * AthleteOnboardingHealthStep — lesiones + teléfono (paso 4).
 * Controles premium reutilizables (DESIGN_PREMIUM §5.3).
 */

import React from "react";
import type { HealthInfoStepProps } from "@nexia/shared/types/clientOnboarding";
import {
    sectionHeadingClass,
    sectionDividerClass,
} from "@/components/clients/shared/formFieldStyles";
import { FormField, Input, Textarea } from "@/components/ui/forms";

const FORM_VARIANT = "premium" as const;

export const AthleteOnboardingHealthStep: React.FC<HealthInfoStepProps> = ({
    formData,
    errors,
    updateField,
}) => {
    return (
        <div className="space-y-6">
            <div>
                <div className="mb-4 flex items-center gap-3">
                    <h3 className={sectionHeadingClass}>Contacto y salud</h3>
                    <div className={sectionDividerClass} />
                </div>
                <p className="mb-4 text-sm text-muted-foreground">
                    Opcional: ayuda a tu entrenador a adaptar tu plan si hay limitaciones o
                    preferencias de contacto.
                </p>
                <div className="space-y-4">
                    <FormField
                        label="Teléfono"
                        htmlFor="athlete-onboarding-telefono"
                        variant={FORM_VARIANT}
                    >
                        <Input
                            id="athlete-onboarding-telefono"
                            type="tel"
                            size="sm"
                            variant={FORM_VARIANT}
                            value={formData.telefono || ""}
                            onChange={(e) => updateField("telefono", e.target.value)}
                            placeholder="+34 600 000 000"
                            error={errors.telefono}
                        />
                    </FormField>
                    <FormField
                        label="Lesiones o limitaciones relevantes"
                        htmlFor="athlete-onboarding-lesiones"
                        variant={FORM_VARIANT}
                    >
                        <Textarea
                            id="athlete-onboarding-lesiones"
                            variant={FORM_VARIANT}
                            value={formData.lesiones_relevantes || ""}
                            onChange={(e) => updateField("lesiones_relevantes", e.target.value)}
                            className="min-h-[120px]"
                            placeholder="Ej: molestia en rodilla derecha, evitar impacto…"
                            error={errors.lesiones_relevantes}
                        />
                    </FormField>
                </div>
            </div>
        </div>
    );
};
