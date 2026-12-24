/**
 * CreateTestEvaluationCatalogResult.tsx — Resultado, fecha y contexto opcional.
 *
 * Contexto: segundo bloque del formulario de CreateTestEvaluationCatalog.
 * El parseo del valor y el POST siguen en el padre.
 */

import React from "react";
import { TEST_CATEGORIES, type PhysicalTestOut, type TestCategory } from "@nexia/shared";
import { Alert } from "@/components/ui/feedback";
import {
    Checkbox,
    CollapsibleFormGroup,
    DatePickerButton,
    FormCombobox,
    FormField,
    Input,
    Textarea,
} from "@/components/ui/forms";
import {
    CREATE_EVAL_BASELINE_LABEL,
    CREATE_EVAL_CONDITIONS_LABEL,
    CREATE_EVAL_CONDITIONS_PLACEHOLDER,
    CREATE_EVAL_DATE_LABEL,
    CREATE_EVAL_EMPTY_HINT,
    CREATE_EVAL_FORM_DIVIDER,
    CREATE_EVAL_NOTES_LABEL,
    CREATE_EVAL_NOTES_PLACEHOLDER,
    CREATE_EVAL_OPTIONAL_TITLE,
    CREATE_EVAL_SECTION,
    CREATE_EVAL_SECTION_TITLE,
    CREATE_EVAL_STRENGTH_PR_HINT,
    CREATE_EVAL_SURFACE_LABEL,
    CREATE_EVAL_SURFACE_PLACEHOLDER,
    CREATE_EVAL_UNIT_LABEL,
    CREATE_EVAL_UNIT_PLACEHOLDER,
    CREATE_EVAL_VALUE_GRID,
    CREATE_EVAL_VALUE_LABEL,
    CREATE_EVAL_VALUE_PLACEHOLDER,
    CREATE_EVAL_VALUE_PLACEHOLDER_TIME,
    CREATE_EVAL_VALUE_TIME_HINT,
    isTimeUnit,
    unitSelectOptions,
} from "./createTestEvaluationPresentation";

const FORM_VARIANT = "premium" as const;

export interface CreateTestEvaluationCatalogResultProps {
    value: string;
    unit: string;
    testDate: string;
    isBaseline: boolean;
    surface: string;
    conditions: string;
    notes: string;
    selectedTest: PhysicalTestOut | undefined;
    showStrengthPrHint: boolean;
    onValueChange: (value: string) => void;
    onUnitChange: (unit: string) => void;
    onDateChange: (value: string) => void;
    onBaselineChange: (value: boolean) => void;
    onSurfaceChange: (value: string) => void;
    onConditionsChange: (value: string) => void;
    onNotesChange: (value: string) => void;
}

export const CreateTestEvaluationCatalogResult: React.FC<
    CreateTestEvaluationCatalogResultProps
> = ({
    value,
    unit,
    testDate,
    isBaseline,
    surface,
    conditions,
    notes,
    selectedTest,
    showStrengthPrHint,
    onValueChange,
    onUnitChange,
    onDateChange,
    onBaselineChange,
    onSurfaceChange,
    onConditionsChange,
    onNotesChange,
}) => (
    <>
        <div className={CREATE_EVAL_FORM_DIVIDER} aria-hidden />

        <section className={CREATE_EVAL_SECTION} aria-label="Resultado">
            <p className={CREATE_EVAL_SECTION_TITLE}>Resultado</p>

            <div className={CREATE_EVAL_VALUE_GRID}>
                <FormField label={CREATE_EVAL_VALUE_LABEL} required variant={FORM_VARIANT}>
                    <Input
                        variant={FORM_VARIANT}
                        type="text"
                        inputMode={isTimeUnit(unit) ? "text" : "decimal"}
                        value={value}
                        onChange={(event) => onValueChange(event.target.value)}
                        placeholder={
                            isTimeUnit(unit)
                                ? CREATE_EVAL_VALUE_PLACEHOLDER_TIME
                                : CREATE_EVAL_VALUE_PLACEHOLDER
                        }
                        helperText={
                            isTimeUnit(unit) ? CREATE_EVAL_VALUE_TIME_HINT : undefined
                        }
                    />
                </FormField>
                <FormField label={CREATE_EVAL_UNIT_LABEL} required variant={FORM_VARIANT}>
                    <FormCombobox
                        size="sm"
                        variant={FORM_VARIANT}
                        value={unit}
                        options={unitSelectOptions(unit)}
                        placeholder={CREATE_EVAL_UNIT_PLACEHOLDER}
                        onChange={onUnitChange}
                        ariaLabel={CREATE_EVAL_UNIT_LABEL}
                    />
                </FormField>
            </div>

            <FormField label={CREATE_EVAL_DATE_LABEL} variant={FORM_VARIANT}>
                <DatePickerButton
                    label="Elegir fecha del test"
                    variant="form"
                    controlVariant={FORM_VARIANT}
                    value={testDate}
                    onChange={onDateChange}
                />
            </FormField>

            <Checkbox
                label={CREATE_EVAL_BASELINE_LABEL}
                checked={isBaseline}
                onChange={(event) => onBaselineChange(event.target.checked)}
            />
        </section>

        <CollapsibleFormGroup title={CREATE_EVAL_OPTIONAL_TITLE}>
            <FormField label={CREATE_EVAL_SURFACE_LABEL} variant={FORM_VARIANT}>
                <Input
                    variant={FORM_VARIANT}
                    value={surface}
                    onChange={(event) => onSurfaceChange(event.target.value)}
                    placeholder={CREATE_EVAL_SURFACE_PLACEHOLDER}
                />
            </FormField>

            <FormField label={CREATE_EVAL_CONDITIONS_LABEL} variant={FORM_VARIANT}>
                <Input
                    variant={FORM_VARIANT}
                    value={conditions}
                    onChange={(event) => onConditionsChange(event.target.value)}
                    placeholder={CREATE_EVAL_CONDITIONS_PLACEHOLDER}
                />
            </FormField>

            <Textarea
                variant={FORM_VARIANT}
                label={CREATE_EVAL_NOTES_LABEL}
                value={notes}
                onChange={(event) => onNotesChange(event.target.value)}
                placeholder={CREATE_EVAL_NOTES_PLACEHOLDER}
                rows={3}
            />
        </CollapsibleFormGroup>

        {showStrengthPrHint && (
            <Alert variant="info">{CREATE_EVAL_STRENGTH_PR_HINT}</Alert>
        )}

        {selectedTest && (
            <p className={CREATE_EVAL_EMPTY_HINT}>
                Categoría:{" "}
                {TEST_CATEGORIES[selectedTest.category as TestCategory]?.label ??
                    selectedTest.category}
            </p>
        )}
    </>
);
