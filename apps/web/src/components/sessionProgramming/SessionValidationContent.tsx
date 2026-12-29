/**
 * SessionValidationContent.tsx — Contenido de validación de sesión (presentación pura)
 *
 * Contexto:
 * - Lo usan la revisión y el detalle de validación. El cajón antiguo ya no existe.
 * - No contiene lógica de fetching ni contenedor SidePanel.
 * - Renderiza las 4 secciones de validación: Patrones, Volumen, Carga axial, Seguridad.
 * - Solo los patrones se juzgan. El volumen es un dato: cuántas series poner lo decide el entrenador.
 *
 * Responsabilidades:
 * - Mostrar estados de carga, error y datos de validación.
 * - Delegar fetching al consumidor (panel o página).
 *
 * Notas de mantenimiento: pasa de 400 líneas porque reúne las cuatro secciones de la
 * revisión y del panel; el volumen solo pinta las filas del constructor.
 *
 * @author Frontend Team
 * @since v6.5.0 — Fase A review page
 */

import React from "react";
import { Info } from "lucide-react";
import { NexiaSemanticIcon } from "@/components/ui/feedback";
import type { NexiaSemanticTone } from "@/components/ui/feedback/nexiaSemanticIconPresentation";

import {
    buildPatternReviewSummary,
    SESSION_VALIDATION_VOLUME_COPY,
} from "./sessionValidationPresentation";

import type {
    SessionValidationOut,
    SessionValidationOverallStatus,
    ValidationStatus,
} from "@nexia/shared/types/sessionValidation";
import { movementPatternNames } from "@nexia/shared/exercises/movementPatternDisplay";
import type { AxialScoreResponse } from "@nexia/shared/types/engineSafety";
import type { WeeklyVolumePanelRowModel } from "@nexia/shared";
import { VOLUME_CONSTRUCTOR_DRAFT_TITLE } from "@nexia/shared/training/weeklyVolumePanelPresentation";
import { ConstructorDayBody } from "./ConstructorDayBody";
import {
    SessionValidationNotApplicable,
    SessionValidationSafetyBlock,
    ValidationInsightCard,
} from "./SessionValidationCards";
import {
    SESSION_AXIAL_COPY,
    SESSION_AXIAL_NOTE,
    SESSION_AXIAL_PENDING_TAG,
} from "./sessionSafetySummaryPresentation";
import { VolumeNotesBlock } from "./VolumeNotesBlock";
import { SessionPanelShell } from "./SessionPanelShell";

import { LoadingSpinner, Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/buttons";
import { CollapsibleFormGroup } from "@/components/ui/forms/CollapsibleFormGroup";
import { PatternBadge } from "@/components/trainingPlans/periodization/PatternBadge";
import { cn } from "@/lib/utils";
import { NexiaProgressBar } from "@/components/ui/progress";
import {
    SESSION_VALIDATION_PATTERN_TILE,
    SESSION_VALIDATION_PATTERN_TILE_LABEL,
    SESSION_VALIDATION_REVIEW_GRID,
    SESSION_VALIDATION_VOLUME_FULL,
} from "./sessionValidationReviewPresentation";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STATUS_CONFIG: Record<
    ValidationStatus | "partially_aligned" | "not_applicable" | "null",
    {
    label: string;
    tone: NexiaSemanticTone | "neutral";
    container: string;
    text: string;
}> = {
    aligned: {
        label: "Alineado",
        tone: "success",
        container: "bg-success/10 border-success/30",
        text: "text-success",
    },
    misaligned: {
        label: "Desalineado",
        tone: "error",
        container: "bg-destructive/10 border-destructive/30",
        text: "text-destructive",
    },
    partially_aligned: {
        label: "Parcialmente alineado",
        tone: "info",
        container: "bg-primary/10 border-primary/30",
        text: "text-primary",
    },
    not_applicable: {
        label: "No aplicable",
        tone: "neutral",
        container: "bg-muted border-border/50",
        text: "text-muted-foreground",
    },
    null: {
        label: "No disponible",
        tone: "neutral",
        container: "bg-muted border-border/50",
        text: "text-muted-foreground",
    },
};

function statusBadgeIcon(tone: NexiaSemanticTone | "neutral"): React.ReactNode {
    if (tone === "neutral") {
        return <Info className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />;
    }
    return <NexiaSemanticIcon tone={tone} size="sm" />;
}

function getValidationStatusLabel(
    status: SessionValidationOverallStatus | null
): string {
    return STATUS_CONFIG[status ?? "null"].label;
}

export function StatusBadge({
    status,
}: {
    status: SessionValidationOverallStatus | null;
}) {
    const config = STATUS_CONFIG[status ?? "null"];
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
                config.container,
                config.text
            )}
        >
            {statusBadgeIcon(config.tone)}
            {config.label}
        </span>
    );
}

// ---------------------------------------------------------------------------
// Sub-components per section
// ---------------------------------------------------------------------------

const PatternsSection: React.FC<{
    data: SessionValidationOut["patterns"];
    variant?: "stack" | "review";
}> = ({ data, variant = "stack" }) => {
    if (!data) return <p className="text-sm text-muted-foreground">Sin datos de patrones.</p>;

    if (variant === "review") {
        const summary = buildPatternReviewSummary(data);
        return (
            <div className="space-y-3">
                {summary ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>
                ) : null}
                {(data.missing.length > 0 || data.extra.length > 0) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {data.missing.length > 0 ? (
                            <div className={cn(SESSION_VALIDATION_PATTERN_TILE, "border-destructive/25 bg-destructive/[0.06]")}>
                                <p className={cn(SESSION_VALIDATION_PATTERN_TILE_LABEL, "text-destructive")}>
                                    Faltantes
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {data.missing.map((p) => (
                                        <PatternBadge key={p} name={movementPatternNames([p])} uiBucket="accessory" />
                                    ))}
                                </div>
                            </div>
                        ) : null}
                        {data.extra.length > 0 ? (
                            <div className={cn(SESSION_VALIDATION_PATTERN_TILE, "border-primary/25 bg-primary/[0.06]")}>
                                <p className={cn(SESSION_VALIDATION_PATTERN_TILE_LABEL, "text-primary")}>
                                    Extra
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {data.extra.map((p) => (
                                        <PatternBadge key={p} name={movementPatternNames([p])} uiBucket="accessory" />
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
                {data.expected.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                        <div className={SESSION_VALIDATION_PATTERN_TILE}>
                            <p className={SESSION_VALIDATION_PATTERN_TILE_LABEL}>Esperados</p>
                            <p className="text-foreground leading-snug">{movementPatternNames(data.expected, " · ")}</p>
                        </div>
                        <div className={SESSION_VALIDATION_PATTERN_TILE}>
                            <p className={SESSION_VALIDATION_PATTERN_TILE_LABEL}>Actuales</p>
                            <p className="text-foreground leading-snug">{movementPatternNames(data.actual, " · ")}</p>
                        </div>
                    </div>
                ) : null}
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <StatusBadge status={data.status} />
            </div>
            {data.missing.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Patrones faltantes</p>
                    <div className="flex flex-wrap gap-1.5">
                        {data.missing.map((p) => (
                            <PatternBadge key={p} name={movementPatternNames([p])} uiBucket="accessory" />
                        ))}
                    </div>
                </div>
            )}
            {data.extra.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Patrones extra</p>
                    <div className="flex flex-wrap gap-1.5">
                        {data.extra.map((p) => (
                            <PatternBadge key={p} name={movementPatternNames([p])} uiBucket="accessory" />
                        ))}
                    </div>
                </div>
            )}
            {data.expected.length > 0 && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-md bg-muted/50 p-2">
                        <p className="font-medium text-muted-foreground mb-1">Esperados</p>
                        <p className="text-foreground">{movementPatternNames(data.expected)}</p>
                    </div>
                    <div className="rounded-md bg-muted/50 p-2">
                        <p className="font-medium text-muted-foreground mb-1">Actuales</p>
                        <p className="text-foreground">{movementPatternNames(data.actual)}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

/** Una sola fuente: las filas de validate-draft, las mismas que el constructor. */
const VolumeSection: React.FC<{
    muscleVolumeRows?: WeeklyVolumePanelRowModel[] | null;
    muscleVolumeLoading?: boolean;
    muscleVolumeError?: boolean;
    onRetryMuscleVolume?: () => void;
    missingDayPatterns?: import("@nexia/shared").MissingDayPatternOut[];
}> = ({
    muscleVolumeRows,
    muscleVolumeLoading = false,
    muscleVolumeError = false,
    onRetryMuscleVolume,
    missingDayPatterns = [],
}) => {
    if (muscleVolumeLoading) {
        return (
            <div className="flex items-center gap-2 py-4" role="status">
                <LoadingSpinner size="sm" />
                <span className="text-sm text-muted-foreground">{SESSION_VALIDATION_VOLUME_COPY.loading}</span>
            </div>
        );
    }
    if (muscleVolumeError) {
        return (
            <Alert
                variant="error"
                title={SESSION_VALIDATION_VOLUME_COPY.error}
                description={SESSION_VALIDATION_VOLUME_COPY.errorHint}
                action={
                    onRetryMuscleVolume ? (
                        <Button type="button" variant="ghost-primary" size="sm" onClick={onRetryMuscleVolume}>
                            {SESSION_VALIDATION_VOLUME_COPY.retry}
                        </Button>
                    ) : undefined
                }
            />
        );
    }
    const rows = muscleVolumeRows ?? [];
    if (rows.length === 0 && missingDayPatterns.length === 0) {
        return <p className="text-sm text-muted-foreground">{SESSION_VALIDATION_VOLUME_COPY.empty}</p>;
    }
    return <ConstructorDayBody rows={rows} missingPatterns={missingDayPatterns} />;
};

const AxialLoadSection: React.FC<{ data: AxialScoreResponse | undefined }> = ({ data }) => {
    if (!data) return <p className="text-sm text-muted-foreground">Sin datos de carga axial.</p>;
    const { total_score, threshold, exceeds_threshold, exercises_breakdown } = data;
    const axialTone = exceeds_threshold ? "text-destructive" : "text-success";
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <span className={cn("text-sm tabular-nums text-foreground")}>
                    {total_score} / {threshold}
                </span>
                <span className={cn("text-xs font-normal", axialTone)}>
                    {exceeds_threshold ? "Excede umbral" : "Dentro del umbral"}
                </span>
            </div>
            <NexiaProgressBar
                value={Math.min((total_score / Math.max(threshold, 1)) * 100, 100)}
                tone={exceeds_threshold ? "destructive" : "success"}
                aria-label={`Carga axial ${total_score} de ${threshold}`}
            />
            {data.unverifiable_count > 0 ? (
                <p className={SESSION_AXIAL_NOTE}>{SESSION_AXIAL_COPY.unverifiable(data.unverifiable_count)}</p>
            ) : null}
            {exercises_breakdown.length > 0 && (
                <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Desglose por ejercicio</p>
                    {exercises_breakdown.map((item) => (
                        <div key={item.exercise_id} className="flex items-center justify-between text-xs">
                            <span className="text-foreground truncate flex-1">
                                {item.exercise_name}
                                {item.axial_load_review === "pending_review" ? (
                                    <span className={SESSION_AXIAL_PENDING_TAG}>({SESSION_AXIAL_COPY.pendingReview})</span>
                                ) : null}
                            </span>
                            <span className="text-muted-foreground tabular-nums w-16 text-right">
                                {item.verifiable ? `${item.score} pts` : SESSION_AXIAL_COPY.unknown}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface SessionValidationContentProps {
    data: SessionValidationOut | null;
    isLoading: boolean;
    error: unknown | null;
    /** `stack`: collapsibles (drawer). `review`: grid de tarjetas en página de revisión. */
    layout?: "stack" | "review";
    /** Filas validate-draft: las mismas que enseña el constructor. */
    muscleVolumeRows?: WeeklyVolumePanelRowModel[] | null;
    muscleVolumeLoading?: boolean;
    muscleVolumeError?: boolean;
    onRetryMuscleVolume?: () => void;
    missingDayPatterns?: import("@nexia/shared").MissingDayPatternOut[];
    /** Etiqueta corta del día («mar 17») cuando la tarjeta muestra la superficie de hoy. */
    dayLabel?: string;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export const SessionValidationContent: React.FC<SessionValidationContentProps> = ({
    data,
    isLoading,
    error,
    layout = "stack",
    muscleVolumeRows,
    muscleVolumeLoading,
    muscleVolumeError,
    onRetryMuscleVolume,
    missingDayPatterns,
    dayLabel,
}) => {
    const overallStatus = data?.overall_status ?? null;

    const reviewBody = (
        <>
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : null}

            {error != null ? (
                <Alert
                    variant="error"
                    title="No se pudo validar la alineación con el plan"
                    description="Ha ocurrido un error al consultar la validación. Inténtalo de nuevo en unos instantes."
                />
            ) : null}

            {data?.overall_status === "not_applicable" ? (
                <>
                    <SessionValidationNotApplicable
                        reason={data.block_resolution_reason}
                        framed
                    />
                    <SessionValidationSafetyBlock
                        summary={data.safety_summary}
                        layout="review"
                    />
                </>
            ) : null}

            {data && data.overall_status !== "not_applicable" ? (
                <div className="space-y-5 md:space-y-6">
                    <div className={SESSION_VALIDATION_REVIEW_GRID}>
                        <ValidationInsightCard
                            title="Patrones de movimiento"
                            badge={<StatusBadge status={data.patterns?.status ?? null} />}
                        >
                            <PatternsSection data={data.patterns} variant="review" />
                        </ValidationInsightCard>

                        <div className="flex flex-col gap-4 md:gap-5">
                            <ValidationInsightCard title="Carga axial">
                                <AxialLoadSection data={data.axial_score} />
                            </ValidationInsightCard>

                            <SessionValidationSafetyBlock
                                summary={data.safety_summary}
                                layout="review"
                            />
                        </div>

                        <ValidationInsightCard
                            className={SESSION_VALIDATION_VOLUME_FULL}
                            title={
                                dayLabel
                                    ? `${VOLUME_CONSTRUCTOR_DRAFT_TITLE} · ${dayLabel}`
                                    : VOLUME_CONSTRUCTOR_DRAFT_TITLE
                            }
                        >
                            <VolumeSection
                                muscleVolumeRows={muscleVolumeRows}
                                muscleVolumeLoading={muscleVolumeLoading}
                                muscleVolumeError={muscleVolumeError}
                                onRetryMuscleVolume={onRetryMuscleVolume}
                                missingDayPatterns={missingDayPatterns}
                            />
                            <VolumeNotesBlock notes={data.volume_notes} />
                        </ValidationInsightCard>
                    </div>
                </div>
            ) : null}
        </>
    );

    if (layout === "review") {
        return (
            <SessionPanelShell
                title="Alineación con el plan"
                subtitle="Coherencia de patrones, volumen, carga axial y seguridad frente al bloque activo."
                headerAccessory={data ? <StatusBadge status={overallStatus} /> : undefined}
            >
                {reviewBody}
            </SessionPanelShell>
        );
    }

    return (
        <div className="space-y-4">
            {isLoading && (
                <div className="flex items-center justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            )}

            {error != null && (
                <Alert
                    variant="error"
                    title="No se pudo validar la alineación con el plan"
                    description="Ha ocurrido un error al consultar la validación. Inténtalo de nuevo en unos instantes."
                />
            )}

            {data?.overall_status === "not_applicable" && layout === "stack" ? (
                <>
                    <SessionValidationNotApplicable
                        reason={data.block_resolution_reason}
                        framed={false}
                    />
                    <SessionValidationSafetyBlock
                        summary={data.safety_summary}
                        layout="stack"
                    />
                </>
            ) : null}

            {data && data.overall_status !== "not_applicable" && layout === "stack" && (
                <>
                    <CollapsibleFormGroup
                        title="Patrones de movimiento"
                        badge={getValidationStatusLabel(data.patterns?.status ?? null)}
                        defaultOpen
                    >
                        <PatternsSection data={data.patterns} />
                    </CollapsibleFormGroup>

                    <CollapsibleFormGroup title="Volumen" defaultOpen>
                        <VolumeSection
                            muscleVolumeRows={muscleVolumeRows}
                            muscleVolumeLoading={muscleVolumeLoading}
                            muscleVolumeError={muscleVolumeError}
                            onRetryMuscleVolume={onRetryMuscleVolume}
                            missingDayPatterns={missingDayPatterns}
                        />
                        <VolumeNotesBlock notes={data.volume_notes} />
                    </CollapsibleFormGroup>

                    <CollapsibleFormGroup title="Carga axial">
                        <AxialLoadSection data={data.axial_score} />
                    </CollapsibleFormGroup>

                    <SessionValidationSafetyBlock
                        summary={data.safety_summary}
                        layout="stack"
                    />
                </>
            )}
        </div>
    );
};
