/**
 * SessionReviewMetrics.tsx — Duración, volumen e intensidad en la revisión de una sesión.
 *
 * Contexto: lo programado y, si la sesión se ha hecho, lo que pasó. Lo usa SessionReviewPage.
 * Las frases de lo hecho vienen de `resolveSessionOutcome` (@nexia/shared).
 *
 * @author Frontend Team
 * @since 10.4.1
 */

import { BlockLevelMeter } from "@/components/trainingPlans/periodization/BlockLevelMeter";
import {
    SESSION_REVIEW_METRIC_CELL,
    SESSION_REVIEW_METRIC_DURATION,
    SESSION_REVIEW_METRIC_LABEL,
} from "./sessionReviewPresentation";

function formatDuration(min: number | null): string {
    if (min == null) return "—";
    return `${min} min`;
}

function TextMetric({
    label,
    planned,
    outcome,
}: {
    label: string;
    planned: string;
    outcome: string | null;
}) {
    return (
        <div className={SESSION_REVIEW_METRIC_CELL}>
            <span className={SESSION_REVIEW_METRIC_LABEL}>{label}</span>
            <div className={SESSION_REVIEW_METRIC_DURATION}>
                <p>
                    Programado: <span className="font-medium text-foreground">{planned}</span>
                </p>
                {outcome ? <p className="font-semibold text-foreground">{outcome}</p> : null}
            </div>
        </div>
    );
}

export function DurationMetric({ planned, actual }: { planned: number | null; actual: number | null }) {
    return (
        <TextMetric
            label="Duración"
            planned={formatDuration(planned)}
            outcome={actual == null ? null : `Hecho: ${formatDuration(actual)}`}
        />
    );
}

/** Sin carga fijada lo dice: un medidor a 5 parecería un dato puesto por el entrenador. */
export function LoadMetric({
    tone,
    label,
    planned,
    outcome,
}: {
    tone: "volume" | "intensity";
    label: string;
    planned: number | null;
    /** Frase de lo hecho; null si la sesión está sin empezar. */
    outcome: string | null;
}) {
    if (planned == null) return <TextMetric label={label} planned="Sin fijar" outcome={outcome} />;
    return (
        <div className={SESSION_REVIEW_METRIC_CELL}>
            <BlockLevelMeter
                id={`review-planned-${tone}`}
                tone={tone}
                prefix={label}
                level={Math.min(10, Math.max(1, planned))}
                hint={outcome}
                qualitativeLabel
            />
        </div>
    );
}
