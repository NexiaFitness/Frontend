/**
 * AthleteProgressPhysicalTestsSection.tsx — Tests físicos read-only (C5).
 */

import React from "react";
import { Activity } from "lucide-react";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { AthleteSectionHeading } from "@/components/athlete/AthleteSectionHeading";
import type { AthletePhysicalTestRow } from "@nexia/shared/utils/athlete/athleteProgressBodyRead";
import { formatAthleteDateLong } from "@nexia/shared/utils/athlete/athleteSessionUtils";
import {
    ATHLETE_PHYSICAL_TESTS_EMPTY,
    ATHLETE_PHYSICAL_TESTS_SUBTITLE,
    ATHLETE_PHYSICAL_TESTS_TITLE,
    ATHLETE_PROGRESS_BODY_EMPTY,
    ATHLETE_PROGRESS_BODY_LIST,
    ATHLETE_PROGRESS_BODY_ROW,
    ATHLETE_PROGRESS_BODY_SECTION,
} from "./athleteProgressBodyPresentation";

export interface AthleteProgressPhysicalTestsSectionProps {
    rows: AthletePhysicalTestRow[];
}

export const AthleteProgressPhysicalTestsSection: React.FC<
    AthleteProgressPhysicalTestsSectionProps
> = ({ rows }) => (
    <section className={ATHLETE_PROGRESS_BODY_SECTION} aria-label={ATHLETE_PHYSICAL_TESTS_TITLE}>
        <AthleteSectionHeading
            title={ATHLETE_PHYSICAL_TESTS_TITLE}
            description={ATHLETE_PHYSICAL_TESTS_SUBTITLE}
            icon={<Activity className="size-3.5" aria-hidden />}
        />
        {rows.length === 0 ? (
            <p className={ATHLETE_PROGRESS_BODY_EMPTY}>{ATHLETE_PHYSICAL_TESTS_EMPTY}</p>
        ) : (
            <ul className={ATHLETE_PROGRESS_BODY_LIST}>
                <NexiaGlassAccentRim />
                {rows.map((row) => (
                    <li key={row.id} className={ATHLETE_PROGRESS_BODY_ROW}>
                        <div className="relative min-w-0 flex-1 space-y-1">
                            <p className="truncate font-medium text-foreground">{row.testName}</p>
                            <p className="text-sm font-semibold tabular-nums text-foreground">
                                {row.valueLine}
                            </p>
                            <p className="text-caption text-muted-foreground">
                                {formatAthleteDateLong(row.dateIso)}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        )}
    </section>
);