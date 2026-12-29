/**
 * SessionReviewPlanTable.tsx — Lo previsto y lo hecho, en una tabla.
 *
 * Contexto: sustituye las casillas de duración, intensidad y volumen de la revisión.
 */

import React from "react";

import type { SessionOutcomeCopy } from "@nexia/shared";
import { completedSessionPerformedOn, formatCalendarDate, labelSessionType } from "@nexia/shared";

import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";

import {
    SESSION_REVIEW_META_CHIP,
    SESSION_REVIEW_SUMMARY_BODY,
    SESSION_REVIEW_SUMMARY_CARD,
    SESSION_REVIEW_SUMMARY_HEADER,
    SESSION_REVIEW_SUMMARY_TITLE,
    SESSION_REVIEW_TYPE_CHIP,
    sessionReviewHechoCell,
} from "./sessionReviewPresentation";

function levelLabel(value: number | null): string {
    if (value == null) return "Sin dato";
    if (value <= 3) return `Bajo, ${value} de 10`;
    if (value <= 6) return `Medio, ${value} de 10`;
    return `Alto, ${value} de 10`;
}

export const SessionReviewPlanTable: React.FC<{
    session: {
        session_date: string | null;
        performed_on?: string | null;
        status: string;
        session_time?: string | null;
        session_type: string;
        planned_duration: number | null;
        actual_duration: number | null;
        planned_intensity: number | null;
        planned_volume: number | null;
    };
    outcome: SessionOutcomeCopy | null;
    outcomePending?: boolean;
    outcomeFailed?: boolean;
    qualitiesLine: string | null;
}> = ({ session, outcome, outcomePending = false, outcomeFailed = false, qualitiesLine }) => {
    const performedOn = completedSessionPerformedOn(session);

    return (
        <section className={SESSION_REVIEW_SUMMARY_CARD} aria-label="Lo previsto y lo hecho">
            <NexiaGlassAccentRim />
            <div className={SESSION_REVIEW_SUMMARY_HEADER}>
                <p className={SESSION_REVIEW_SUMMARY_TITLE}>Lo previsto y lo hecho</p>
            </div>
            <div className={SESSION_REVIEW_SUMMARY_BODY}>
                <div className="flex flex-wrap gap-2">
                    <span className={SESSION_REVIEW_META_CHIP}>
                        <span className="mr-1.5 text-muted-foreground">Fecha</span>
                        {formatCalendarDate(session.session_date)}
                        {performedOn
                            ? ` · Hecha el ${formatCalendarDate(performedOn)}`
                            : ""}
                        {session.session_time ? ` · ${session.session_time.slice(0, 5)}` : ""}
                    </span>
                    <span className={SESSION_REVIEW_TYPE_CHIP}>
                        {labelSessionType(session.session_type)}
                    </span>
                </div>
                {qualitiesLine ? (
                    <p className="text-sm text-muted-foreground">{qualitiesLine}</p>
                ) : null}
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="text-xs text-muted-foreground">
                            <th className="py-2 font-medium"> </th>
                            <th className="py-2 font-medium">Previsto</th>
                            <th className="py-2 font-medium">Hecho</th>
                        </tr>
                    </thead>
                    <tbody className="text-foreground">
                        <tr className="border-t border-border/50">
                            <td className="py-2 text-muted-foreground">Volumen</td>
                            <td className="py-2">{levelLabel(session.planned_volume)}</td>
                            <td className="py-2 font-medium">
                                {sessionReviewHechoCell(outcome?.completed, outcomePending, outcomeFailed)}
                            </td>
                        </tr>
                        <tr className="border-t border-border/50">
                            <td className="py-2 text-muted-foreground">Intensidad</td>
                            <td className="py-2">{levelLabel(session.planned_intensity)}</td>
                            <td className="py-2 font-medium">
                                {sessionReviewHechoCell(outcome?.effort, outcomePending, outcomeFailed)}
                            </td>
                        </tr>
                        <tr className="border-t border-border/50">
                            <td className="py-2 text-muted-foreground">Duración</td>
                            <td className="py-2">
                                {session.planned_duration != null
                                    ? `${session.planned_duration} min`
                                    : "Sin dato"}
                            </td>
                            <td className="py-2 font-medium">
                                {session.actual_duration != null
                                    ? `${session.actual_duration} min`
                                    : "Sin dato"}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    );
};
