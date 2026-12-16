/**
 * OrgClientComplianceWeeks.tsx — Ocho semanas de cumplimiento (F5).
 */

import React from "react";
import type { OrgClientHistoryWeek } from "@nexia/shared";
import { orgClientWeekCompliancePercent } from "@nexia/shared";
import { windowRangeShort } from "./orgWindowCopy";
import { ORG_CLIENT_HISTORY_META } from "./orgClientHistoryPresentation";

type OrgClientComplianceWeeksProps = {
    weeks: OrgClientHistoryWeek[];
};

export const OrgClientComplianceWeeks: React.FC<OrgClientComplianceWeeksProps> = ({ weeks }) => {
    return (
        <ol className="flex flex-col gap-3">
            {weeks.map((week) => {
                const label =
                    windowRangeShort(week.start, week.end) ?? `${week.start} – ${week.end}`;
                const percent = orgClientWeekCompliancePercent(week);
                const ratio =
                    week.compliance_completed != null &&
                    week.compliance_due != null &&
                    week.compliance_due > 0
                        ? week.compliance_completed / week.compliance_due
                        : null;
                return (
                    <li key={`${week.start}-${week.end}`} className="flex flex-col gap-1">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="text-foreground">{label}</span>
                            <span className={ORG_CLIENT_HISTORY_META}>
                                {percent ?? "Sin sesiones debidas"}
                            </span>
                        </div>
                        <div
                            className="h-2 w-full overflow-hidden rounded-full bg-muted/60"
                            role="presentation"
                        >
                            {ratio != null ? (
                                <div
                                    className="h-full rounded-full bg-primary transition-[width]"
                                    style={{ width: `${Math.min(100, Math.round(ratio * 100))}%` }}
                                />
                            ) : (
                                <div className="h-full w-full border border-dashed border-muted-foreground/30 bg-transparent" />
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
};