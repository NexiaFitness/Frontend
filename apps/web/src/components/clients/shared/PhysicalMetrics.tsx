/**
 * PhysicalMetrics.tsx — Paso del wizard de Onboarding: Métricas físicas
 *
 * Contexto:
 * - Step 2 del wizard de alta de clientes y paso 1 del onboarding atleta.
 * - Captura: peso y altura. El IMC se muestra aquí; lo calcula calculateBMI.
 * - El IMC va en su propia fila: en la card estrecha (max-w-lg) una tercera
 *   columna aplasta "Auto-calculado" contra el icono.
 * - Controles: FormField + Input variant="premium" (DESIGN_PREMIUM §5.3).
 * - El texto del input se guarda aparte del número: Number("75.") pierde el
 *   punto y Number("") convierte el vacío en 0, así que 75.5 no se podía teclear.
 *
 * @author Frontend
 * @since v2.4.0
 * @updated v2.4.1 - Props renombradas (data→formData, onChange→updateField)
 * @updated v2.4.2 - Campos premium reutilizables; IMC con control de solo lectura
 * @updated v2.4.3 - Peso y altura conservan el texto mientras se escribe el decimal
 */

import React, { useMemo, useState } from "react";
import { Info } from "lucide-react";
import type { PhysicalMetricsStepProps } from "@nexia/shared/types/clientOnboarding";
import { calculateBMI } from "@nexia/shared";
import {
    labelClass,
    errorClass,
    sectionHeadingClass,
    sectionDividerClass,
    displayFieldClass,
    metricsGridClass,
} from "./formFieldStyles";
import { FormField, Input } from "@/components/ui/forms";
import { cn } from "@/lib/utils";

interface PhysicalMetricsProps extends PhysicalMetricsStepProps {
    hideHeading?: boolean;
}

const FORM_VARIANT = "premium" as const;

function metricInputText(value: number | null | undefined): string {
    if (value == null || Number.isNaN(value)) return "";
    return String(value);
}

function parseMetricInput(raw: string): number | null {
    if (raw.trim() === "") return null;
    const parsed = Number(raw);
    return Number.isNaN(parsed) ? null : parsed;
}

export const PhysicalMetrics: React.FC<PhysicalMetricsProps> = ({
    formData,
    errors,
    updateField,
    hideHeading = false,
}) => {
    const [pesoText, setPesoText] = useState(() => metricInputText(formData.peso));
    const [alturaText, setAlturaText] = useState(() => metricInputText(formData.altura));

    const bmi = useMemo(() => {
        if (formData.peso && formData.altura) {
            const alturaEnMetros = formData.altura / 100;
            return calculateBMI(formData.peso, alturaEnMetros);
        }
        return null;
    }, [formData.peso, formData.altura]);

    return (
        <div>
            <div>
                {!hideHeading && (
                    <div className="mb-4 flex items-center gap-3">
                        <h3 className={sectionHeadingClass}>Datos Antropométricos</h3>
                        <div className={sectionDividerClass} />
                    </div>
                )}

                <div className="space-y-4">
                    <div className={metricsGridClass}>
                        <FormField
                            label="Peso"
                            htmlFor="physical-metrics-peso"
                            required
                            variant={FORM_VARIANT}
                        >
                            <div className="relative">
                                <Input
                                    id="physical-metrics-peso"
                                    type="number"
                                    size="sm"
                                    variant={FORM_VARIANT}
                                    step="0.1"
                                    value={pesoText}
                                    onChange={(e) => {
                                        const raw = e.target.value;
                                        setPesoText(raw);
                                        updateField("peso", parseMetricInput(raw));
                                    }}
                                    className={cn(
                                        "pr-16 max-sm:pr-20",
                                        errors.peso && "border-destructive",
                                    )}
                                    placeholder="Ej: 75.5"
                                />
                                <span className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-sm text-muted-foreground max-sm:right-12">
                                    kg
                                </span>
                            </div>
                            {errors.peso ? <p className={errorClass}>{errors.peso}</p> : null}
                        </FormField>
                        <FormField
                            label="Altura"
                            htmlFor="physical-metrics-altura"
                            required
                            variant={FORM_VARIANT}
                        >
                            <div className="relative">
                                <Input
                                    id="physical-metrics-altura"
                                    type="number"
                                    size="sm"
                                    variant={FORM_VARIANT}
                                    step="0.1"
                                    value={alturaText}
                                    onChange={(e) => {
                                        const raw = e.target.value;
                                        setAlturaText(raw);
                                        updateField("altura", parseMetricInput(raw));
                                    }}
                                    className={cn(
                                        "pr-16 max-sm:pr-20",
                                        errors.altura && "border-destructive",
                                    )}
                                    placeholder="Ej: 175"
                                />
                                <span className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-sm text-muted-foreground max-sm:right-12">
                                    cm
                                </span>
                            </div>
                            {errors.altura ? <p className={errorClass}>{errors.altura}</p> : null}
                        </FormField>
                    </div>
                    <div>
                        <p className={labelClass}>IMC</p>
                        <div
                            className={cn(
                                displayFieldClass,
                                "flex h-9 min-w-0 items-center gap-2 py-0",
                            )}
                        >
                            <span className="min-w-0 flex-1 truncate text-muted-foreground">
                                Auto-calculado
                            </span>
                            <span
                                className={cn(
                                    "shrink-0 tabular-nums",
                                    bmi === null && "text-muted-foreground",
                                )}
                            >
                                {bmi !== null ? bmi.toFixed(1) : "—"}
                            </span>
                            <Info
                                className="h-4 w-4 shrink-0 text-muted-foreground"
                                aria-hidden
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
