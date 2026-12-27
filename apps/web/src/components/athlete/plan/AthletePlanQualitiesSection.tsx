/**
 * AthletePlanQualitiesSection.tsx — Enfoque del mes (gráfico premium + colores catálogo).
 */

import React, { useMemo } from "react";
import { useGetPhysicalQualitiesQuery } from "@nexia/shared/api/catalogsApi";
import type { TrainingPlanDistributionItem } from "@nexia/shared/types/trainingAnalytics";
import {
    getPhysicalQualityColor,
    resolvePhysicalQualitySlug,
} from "@nexia/shared/utils/physicalQualityColors";
import {
    AthletePlanQualityFocusChart,
    type AthletePlanQualityChartItem,
} from "./AthletePlanQualityFocusChart";

export interface AthletePlanQualitiesSectionProps {
    qualities: TrainingPlanDistributionItem[];
}

export const AthletePlanQualitiesSection: React.FC<AthletePlanQualitiesSectionProps> = ({
    qualities,
}) => {
    const { data: catalog = [] } = useGetPhysicalQualitiesQuery();

    const items = useMemo((): AthletePlanQualityChartItem[] => {
        return qualities
            .filter((q) => q.percentage > 0)
            .map((q) => {
                const slug = resolvePhysicalQualitySlug(q.name, catalog);
                const color = getPhysicalQualityColor(slug);
                return {
                    key: slug,
                    label: q.name,
                    shortLabel: q.name,
                    percentage: Math.round(q.percentage),
                    colorHex: color,
                };
            })
            .sort((a, b) => b.percentage - a.percentage);
    }, [qualities, catalog]);

    if (items.length === 0) return null;

    return (
        <section aria-label="Enfoque del mes">
            <AthletePlanQualityFocusChart items={items} />
        </section>
    );
};
