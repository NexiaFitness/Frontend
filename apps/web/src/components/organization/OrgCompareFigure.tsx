/**
 * OrgCompareFigure.tsx — Una cifra con su base debajo.
 * Contexto: tabla de Estadísticas y comparador, para que el mismo dato se lea igual en los dos.
 * @author Frontend Team
 * @since 2026-12-22
 */

import { cn } from "@/lib/utils";
import type { CompareCell } from "./orgCompareCopy";
import { orgSupervisionMetricValueClass } from "./orgSupervisionMetricPresentation";

export function OrgCompareFigure({ figure }: { figure: CompareCell }) {
    return (
        <span className="block tabular-nums">
            <span
                className={cn(
                    "font-medium",
                    figure.tone === "neutral" ? "text-foreground" : orgSupervisionMetricValueClass(figure.tone),
                )}
            >
                {figure.value}
            </span>
            {figure.detail != null ? (
                <span className="block text-xs font-normal text-muted-foreground">{figure.detail}</span>
            ) : null}
        </span>
    );
}
