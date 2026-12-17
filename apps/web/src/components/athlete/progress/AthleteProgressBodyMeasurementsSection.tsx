/**
 * AthleteProgressBodyMeasurementsSection.tsx — Medidas corporales read-only (C5).
 */

import React from "react";
import { Ruler } from "lucide-react";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { AthleteSectionHeading } from "@/components/athlete/AthleteSectionHeading";
import type { AthleteBodyMeasurementRow } from "@nexia/shared/utils/athlete/athleteProgressBodyRead";
import { formatAthleteDateLong } from "@nexia/shared/utils/athlete/athleteSessionUtils";
import {
    ATHLETE_BODY_MEASUREMENTS_EMPTY,
    ATHLETE_BODY_MEASUREMENTS_SUBTITLE,
    ATHLETE_BODY_MEASUREMENTS_TITLE,
    ATHLETE_PROGRESS_BODY_EMPTY,
    ATHLETE_PROGRESS_BODY_LIST,
    ATHLETE_PROGRESS_BODY_ROW,
    ATHLETE_PROGRESS_BODY_SECTION,
} from "./athleteProgressBodyPresentation";

export interface AthleteProgressBodyMeasurementsSectionProps {
    rows: AthleteBodyMeasurementRow[];
}

export const AthleteProgressBodyMeasurementsSection: React.FC<
    AthleteProgressBodyMeasurementsSectionProps
> = ({ rows }) => (
    <section className={ATHLETE_PROGRESS_BODY_SECTION} aria-label={ATHLETE_BODY_MEASUREMENTS_TITLE}>
        <AthleteSectionHeading
            title={ATHLETE_BODY_MEASUREMENTS_TITLE}
            description={ATHLETE_BODY_MEASUREMENTS_SUBTITLE}
            icon={<Ruler className="size-3.5" aria-hidden />}
        />
        {rows.length === 0 ? (
            <p className={ATHLETE_PROGRESS_BODY_EMPTY}>{ATHLETE_BODY_MEASUREMENTS_EMPTY}</p>
        ) : (
            <ul className={ATHLETE_PROGRESS_BODY_LIST}>
                <NexiaGlassAccentRim />
                {rows.map((row) => (
                    <li key={row.id} className={ATHLETE_PROGRESS_BODY_ROW}>
                        <div className="relative min-w-0 flex-1 space-y-1">
                            <p className="text-sm font-semibold text-foreground">
                                {formatAthleteDateLong(row.dateIso)}
                            </p>
                            <p className="text-sm text-muted-foreground">{row.metricLine}</p>
                            {row.notes ? (
                                <p className="text-caption text-muted-foreground">{row.notes}</p>
                            ) : null}
                        </div>
                    </li>
                ))}
            </ul>
        )}
    </section>
);