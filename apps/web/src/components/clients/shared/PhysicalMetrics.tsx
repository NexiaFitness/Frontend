/**
 * PhysicalMetrics.tsx — Paso del wizard de Onboarding: Métricas físicas
 *
 * Contexto:
 * - Step 2 del wizard de alta de clientes y paso 1 del onboarding atleta.
 * - Captura: peso y altura. El IMC se muestra aquí; lo calcula calculateBMI.
 * - El IMC va en su propia fila: en la card estrecha (max-w-lg) una tercera
 *   columna aplasta "Auto-calculado" contra el icono.
 *
 * @author Frontend
 * @since v2.4.0
 * @updated v2.4.1 - Props renombradas (data→formData, onChange→updateField)
 */

import React, { useMemo } from "react";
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
import { Input } from "@/components/ui/forms";
import { cn } from "@/lib/utils";

interface PhysicalMetricsProps extends PhysicalMetricsStepProps {
    hideHeading?: boolean;
}

export const PhysicalMetrics: React.FC<PhysicalMetricsProps> = ({
    formData,
    errors,
    updateField,
    hideHeading = false,
}) => {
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
                        <div>
                            <label className={labelClass} htmlFor="physical-metrics-peso">
                                Peso <span className="text-destructive">*</span>
                            </label>
                            <div className="relative">
                                <Input
                                    id="physical-metrics-peso"
                                    type="number"
                                    size="sm"
                                    step="0.1"
                                    value={formData.peso ?? ""}
                                    onChange={(e) => updateField("peso", Number(e.target.value))}
                                    className="pr-12"
                                    placeholder="Ej: 75.5"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                                    kg
                                </span>
                            </div>
                            {errors.peso && <p className={errorClass}>{errors.peso}</p>}
                        </div>
                        <div>
                            <label className={labelClass} htmlFor="physical-metrics-altura">
                                Altura <span className="text-destructive">*</span>
                            </label>
                            <div className="relative">
                                <Input
                                    id="physical-metrics-altura"
                                    type="number"
                                    size="sm"
                                    step="0.1"
                                    value={formData.altura ?? ""}
                                    onChange={(e) => updateField("altura", Number(e.target.value))}
                                    className="pr-12"
                                    placeholder="Ej: 175"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                                    cm
                                </span>
                            </div>
                            {errors.altura && <p className={errorClass}>{errors.altura}</p>}
                        </div>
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
