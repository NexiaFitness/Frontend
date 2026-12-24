/**
 * CreateTestEvaluationCatalogProtocol.tsx — Cliente, categoría y protocolo del catálogo.
 *
 * Contexto: primer bloque del formulario de CreateTestEvaluationCatalog.
 * El padre carga cliente y tests; este bloque solo pinta y avisa los cambios.
 */

import React from "react";
import type { TestCategory } from "@nexia/shared";
import { Button } from "@/components/ui/buttons";
import { FormCombobox, FormField, Input } from "@/components/ui/forms";
import {
    CREATE_EVAL_CATEGORY_LABEL,
    CREATE_EVAL_CLIENT_LABEL,
    CREATE_EVAL_CREATE_TEST_TOGGLE,
    CREATE_EVAL_CREATE_TOGGLE,
    CREATE_EVAL_EMPTY_HINT,
    CREATE_EVAL_SECTION,
    CREATE_EVAL_SECTION_TITLE,
    CREATE_EVAL_TEST_LABEL,
    CREATE_EVAL_TEST_PLACEHOLDER,
    TEST_CATEGORY_OPTIONS,
} from "./createTestEvaluationPresentation";

const FORM_VARIANT = "premium" as const;

export interface CreateTestEvaluationCatalogProtocolProps {
    clientLabel: string;
    filterCategory: TestCategory;
    selectedTestId: number | "";
    testOptions: { value: string; label: string }[];
    testsEmpty: boolean;
    onCategoryChange: (category: TestCategory) => void;
    onTestChange: (testId: number | "") => void;
    onToggleCustomForm: () => void;
}

export const CreateTestEvaluationCatalogProtocol: React.FC<
    CreateTestEvaluationCatalogProtocolProps
> = ({
    clientLabel,
    filterCategory,
    selectedTestId,
    testOptions,
    testsEmpty,
    onCategoryChange,
    onTestChange,
    onToggleCustomForm,
}) => (
    <section className={CREATE_EVAL_SECTION} aria-label="Protocolo">
        <p className={CREATE_EVAL_SECTION_TITLE}>Protocolo</p>

        <FormField label={CREATE_EVAL_CLIENT_LABEL} variant={FORM_VARIANT}>
            <Input
                variant={FORM_VARIANT}
                value={clientLabel}
                readOnly
                disabled
            />
        </FormField>

        <FormField label={CREATE_EVAL_CATEGORY_LABEL} variant={FORM_VARIANT}>
            <FormCombobox
                size="sm"
                variant={FORM_VARIANT}
                value={filterCategory}
                options={TEST_CATEGORY_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                }))}
                onChange={(next) => onCategoryChange(next as TestCategory)}
                ariaLabel={CREATE_EVAL_CATEGORY_LABEL}
            />
        </FormField>

        <FormField label={CREATE_EVAL_TEST_LABEL} variant={FORM_VARIANT}>
            <FormCombobox
                size="sm"
                variant={FORM_VARIANT}
                value={selectedTestId === "" ? "" : String(selectedTestId)}
                placeholder={CREATE_EVAL_TEST_PLACEHOLDER}
                options={testOptions}
                onChange={(next) => {
                    onTestChange(next ? Number.parseInt(next, 10) : "");
                }}
                ariaLabel={CREATE_EVAL_TEST_LABEL}
            />
            {testsEmpty && (
                <p className={CREATE_EVAL_EMPTY_HINT}>
                    No hay evaluaciones en esta categoría. Crea una nueva abajo.
                </p>
            )}
        </FormField>

        <div>
            <Button
                type="button"
                variant="ghost-primary"
                size="sm"
                className={CREATE_EVAL_CREATE_TOGGLE}
                onClick={onToggleCustomForm}
            >
                {CREATE_EVAL_CREATE_TEST_TOGGLE}
            </Button>
        </div>
    </section>
);
