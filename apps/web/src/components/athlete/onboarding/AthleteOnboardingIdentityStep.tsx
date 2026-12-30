/**
 * AthleteOnboardingIdentityStep — sexo, birthdate + métricas físicas (paso 1).
 *
 * Sexo y fecha usan FormCombobox y DatePickerButton (DESIGN_PREMIUM §5.3).
 * El select y el input date nativos pintan el menú del sistema y un icono
 * de calendario que no sigue el tema oscuro.
 */

import React from "react";
import type { PhysicalMetricsStepProps } from "@nexia/shared/types/clientOnboarding";
import { GENDER_ENUM, type Gender } from "@nexia/shared";
import { PhysicalMetrics } from "@/components/clients/shared/PhysicalMetrics";
import {
    errorClass,
    sectionHeadingClass,
    sectionDividerClass,
} from "@/components/clients/shared/formFieldStyles";
import {
    DatePickerButton,
    FormCombobox,
    FormField,
    type ComboboxOption,
} from "@/components/ui/forms";

const FORM_VARIANT = "premium" as const;

const SEXO_OPTIONS: ComboboxOption[] = [
    { value: GENDER_ENUM.MASCULINO, label: "Masculino" },
    { value: GENDER_ENUM.FEMENINO, label: "Femenino" },
];

function isGender(value: string): value is Gender {
    return value === GENDER_ENUM.MASCULINO || value === GENDER_ENUM.FEMENINO;
}

/** Hoy en calendario local. toISOString() es UTC y desplaza el día en UTC+1. */
function todayIsoDate(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

export const AthleteOnboardingIdentityStep: React.FC<PhysicalMetricsStepProps> = (props) => {
    const { formData, errors, updateField } = props;

    return (
        <div className="space-y-8">
            <div>
                <div className="mb-4 flex items-center gap-3">
                    <h3 className={sectionHeadingClass}>Sobre ti</h3>
                    <div className={sectionDividerClass} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                        label="Sexo"
                        htmlFor="athlete-onboarding-sexo"
                        required
                        variant={FORM_VARIANT}
                    >
                        <FormCombobox
                            id="athlete-onboarding-sexo"
                            size="sm"
                            variant={FORM_VARIANT}
                            value={formData.sexo || ""}
                            onChange={(value) => {
                                if (isGender(value)) updateField("sexo", value);
                            }}
                            options={SEXO_OPTIONS}
                            placeholder="Selecciona una opción"
                            ariaLabel="Sexo"
                            invalid={Boolean(errors.sexo)}
                        />
                        {errors.sexo ? <p className={errorClass}>{errors.sexo}</p> : null}
                    </FormField>
                    <FormField
                        label="Fecha de nacimiento"
                        htmlFor="athlete-onboarding-birthdate"
                        required
                        variant={FORM_VARIANT}
                    >
                        <DatePickerButton
                            id="athlete-onboarding-birthdate"
                            label="dd/mm/aaaa"
                            aria-label="Fecha de nacimiento"
                            value={formData.birthdate || ""}
                            onChange={(value) => updateField("birthdate", value)}
                            variant="form"
                            controlVariant={FORM_VARIANT}
                            max={todayIsoDate()}
                            className={errors.birthdate ? "border-destructive" : undefined}
                        />
                        {errors.birthdate ? (
                            <p className={errorClass}>{errors.birthdate}</p>
                        ) : null}
                    </FormField>
                </div>
            </div>

            <PhysicalMetrics {...props} hideHeading />
        </div>
    );
};
