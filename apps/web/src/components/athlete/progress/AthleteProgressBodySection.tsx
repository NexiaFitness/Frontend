/**
 * AthleteProgressBodySection.tsx — Composición corporal read-only (C5).
 * Un solo bloque: foto de la última medición + evolución de peso si hay 2 o más pesos.
 * Sin mediciones no se renderiza.
 */

import React from "react";
import type { AthleteBodySnapshot } from "@nexia/shared/utils/athlete/athleteProgressBodyRead";
import { AthleteProgressChartPanel } from "./AthleteProgressChartPanel";
import { AthleteProgressWeightChart } from "./AthleteProgressWeightChart";
import {
    ATHLETE_BODY_LABEL,
    ATHLETE_BODY_METRIC_LABEL,
    ATHLETE_BODY_METRIC_TILE,
    ATHLETE_BODY_TITLE,
    ATHLETE_BODY_WEIGHT_TREND_TITLE,
    athleteBodyMetricGridClass,
    athleteBodyMetricTiles,
    athleteBodySubtitle,
} from "./athleteProgressBodyPresentation";
import {
    ATHLETE_PROGRESS_STAT_VALUE,
    ATHLETE_PROGRESS_STAT_VALUE_SUFFIX,
} from "./athleteProgressViewPresentation";

export interface AthleteProgressBodySectionProps {
    snapshot: AthleteBodySnapshot | null;
    weightChartData: Array<{ date: string; weight: number | null }>;
    weightTrendCaption: string;
}

export const AthleteProgressBodySection: React.FC<AthleteProgressBodySectionProps> = ({
    snapshot,
    weightChartData,
    weightTrendCaption,
}) => {
    const tiles = athleteBodyMetricTiles(snapshot);
    const weightPoints = weightChartData.filter((p) => p.weight != null).length;
    const showChart = weightPoints >= 2;
    if (tiles.length === 0 && !showChart) return null;

    return (
        <AthleteProgressChartPanel
            label={ATHLETE_BODY_LABEL}
            title={ATHLETE_BODY_TITLE}
            subtitle={athleteBodySubtitle(snapshot)}
        >
            <div className="space-y-5 px-1">
                {tiles.length > 0 && (
                    <dl className={athleteBodyMetricGridClass(tiles.length)}>
                        {tiles.map((tile) => (
                            <div key={tile.key} className={ATHLETE_BODY_METRIC_TILE}>
                                <dt className={ATHLETE_BODY_METRIC_LABEL}>{tile.label}</dt>
                                <dd className={ATHLETE_PROGRESS_STAT_VALUE}>
                                    {tile.value}
                                    {tile.suffix && (
                                        <span className={ATHLETE_PROGRESS_STAT_VALUE_SUFFIX}>
                                            {" "}
                                            {tile.suffix}
                                        </span>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                )}
                {showChart && (
                    <div className="space-y-2">
                        <div className="space-y-0.5">
                            <h3 className="text-sm font-semibold text-foreground">
                                {ATHLETE_BODY_WEIGHT_TREND_TITLE}
                            </h3>
                            <p className="text-caption text-muted-foreground">{weightTrendCaption}</p>
                        </div>
                        <div className="-mx-1">
                            <AthleteProgressWeightChart data={weightChartData} />
                        </div>
                    </div>
                )}
            </div>
        </AthleteProgressChartPanel>
    );
};
