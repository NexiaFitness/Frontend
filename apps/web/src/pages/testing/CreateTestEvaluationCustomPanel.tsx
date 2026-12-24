/**
 * CreateTestEvaluationCustomPanel.tsx — Alta de un protocolo propio desde el catálogo.
 *
 * Contexto: lo abre CreateTestEvaluationCatalog cuando el entrenador no encuentra
 * la evaluación. El padre conserva el estado y el POST; este panel solo pinta.
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { FormCombobox, FormField, Input, Textarea } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    CREATE_EVAL_CREATE_TEST_SUBMIT,
    CREATE_EVAL_CUSTOM_DESCRIPTION,
    CREATE_EVAL_CUSTOM_FREQUENCY,
    CREATE_EVAL_CUSTOM_NAME,
    CREATE_EVAL_CUSTOM_PANEL,
    CREATE_EVAL_CUSTOM_UNIT,
    CREATE_EVAL_UNIT_PLACEHOLDER,
    unitSelectOptions,
} from "./createTestEvaluationPresentation";

const FORM_VARIANT = "premium" as const;

export interface CreateTestEvaluationCustomPanelProps {
    customName: string;
    customUnit: string;
    customFrequency: string;
    customDescription: string;
    isCreating: boolean;
    onNameChange: (value: string) => void;
    onUnitChange: (value: string) => void;
    onFrequencyChange: (value: string) => void;
    onDescriptionChange: (value: string) => void;
    onSubmit: () => void;
}

export const CreateTestEvaluationCustomPanel: React.FC<
    CreateTestEvaluationCustomPanelProps
> = ({
    customName,
    customUnit,
    customFrequency,
    customDescription,
    isCreating,
    onNameChange,
    onUnitChange,
    onFrequencyChange,
    onDescriptionChange,
    onSubmit,
}) => (
    <section className={CREATE_EVAL_CUSTOM_PANEL}>
        <NexiaGlassAccentRim />
        <FormField label={CREATE_EVAL_CUSTOM_NAME} required variant={FORM_VARIANT}>
            <Input
                variant={FORM_VARIANT}
                value={customName}
                onChange={(event) => onNameChange(event.target.value)}
                placeholder="Nombre visible en el catálogo"
            />
        </FormField>
        <FormField label={CREATE_EVAL_CUSTOM_UNIT} required variant={FORM_VARIANT}>
            <FormCombobox
                size="sm"
                variant={FORM_VARIANT}
                value={customUnit}
                options={unitSelectOptions(customUnit)}
                placeholder={CREATE_EVAL_UNIT_PLACEHOLDER}
                onChange={onUnitChange}
                ariaLabel={CREATE_EVAL_CUSTOM_UNIT}
            />
        </FormField>
        <FormField label={CREATE_EVAL_CUSTOM_FREQUENCY} variant={FORM_VARIANT}>
            <Input
                variant={FORM_VARIANT}
                type="number"
                min={1}
                value={customFrequency}
                onChange={(event) => onFrequencyChange(event.target.value)}
                placeholder="Semanas entre retests (opcional)"
            />
        </FormField>
        <Textarea
            variant={FORM_VARIANT}
            label={CREATE_EVAL_CUSTOM_DESCRIPTION}
            value={customDescription}
            onChange={(event) => onDescriptionChange(event.target.value)}
            rows={2}
        />
        <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isCreating}
            onClick={onSubmit}
        >
            {isCreating ? "Creando…" : CREATE_EVAL_CREATE_TEST_SUBMIT}
        </Button>
    </section>
);
