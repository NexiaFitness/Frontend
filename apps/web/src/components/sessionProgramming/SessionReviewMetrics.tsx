/**
 * SessionReviewMetrics.tsx — Duración, volumen e intensidad en la revisión de una sesión.
 *
 * Contexto: compara lo programado con lo registrado. Lo usa SessionReviewPage.
 *
 * @author Frontend Team
 * @since 10.4.1
 */

import { BlockLevelMeter } from "@/components/trainingPlans/periodization/BlockLevelMeter";
import { cn } from "@/lib/utils";
import {
    SESSION_REVIEW_METRIC_CELL,
    SESSION_REVIEW_METRIC_DURATION,
    SESSION_REVIEW_METRIC_LABEL,
} from "./sessionReviewPresentation";

function formatDuration(min: number | null): string {
    if (min == null) return "—";
    return `${min} min`;
}

function formatMetric(v: number | null): string {
    if (v == null) return "—";
    return v.toLocaleString("es-ES", { maximumFractionDigits: 1 });
}

function TextMetric({
    label,
    planned,
    actual,
}: {
    label: string;
    planned: string;
    actual: string;
}) {
    const hasActual = actual !== "—";
    return (
        <div className={SESSION_REVIEW_METRIC_CELL}>
            <span className={SESSION_REVIEW_METRIC_LABEL}>{label}</span>
            <div className={SESSION_REVIEW_METRIC_DURATION}>
                <p>
                    Programado: <span className="font-medium text-foreground">{planned}</span>
                </p>
                <p className={hasActual ? "text-foreground" : undefined}>
                    Registrado:{" "}
                    <span className={cn("font-semibold", hasActual ? "text-foreground" : "")}>
                        {actual}
                    </span>
                </p>
            </div>
        </div>
    );
}

export function DurationMetric({ planned, actual }: { planned: number | null; actual: number | null }) {
    return <TextMetric label="Duración" planned={formatDuration(planned)} actual={formatDuration(actual)} />;
}

/** Sin carga fijada lo dice: un medidor a 5 parecería un dato puesto por el entrenador. */
export function LoadMetric({
    tone,
    label,
    planned,
    actual,
}: {
    tone: "volume" | "intensity";
    label: string;
    planned: number | null;
    actual: number | null;
}) {
    if (planned == null) return <TextMetric label={label} planned="Sin fijar" actual={formatMetric(actual)} />;
    return (
        <div className={SESSION_REVIEW_METRIC_CELL}>
            <BlockLevelMeter
                id={`review-planned-${tone}`}
                tone={tone}
                prefix={label}
                level={Math.min(10, Math.max(1, planned))}
                hint={`Registrado: ${formatMetric(actual)}`}
                qualitativeLabel
            />
        </div>
    );
}
