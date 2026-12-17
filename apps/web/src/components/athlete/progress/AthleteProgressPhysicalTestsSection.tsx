/**
 * AthleteProgressPhysicalTestsSection.tsx — Tests físicos read-only (C5).
 * Una fila por prueba: último valor, cambio frente al anterior y línea si hay histórico.
 * En pruebas de tiempo el eje va invertido: la línea sube cuando mejoras.
 * Sin tests no se renderiza.
 */

import React from "react";
import { Activity } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { AthleteSectionHeading } from "@/components/athlete/AthleteSectionHeading";
import { cn } from "@/lib/utils";
import type { AthletePhysicalTestCard } from "@nexia/shared/utils/athlete/athleteProgressBodyRead";
import { formatAthleteDateLong } from "@nexia/shared/utils/athlete/athleteSessionUtils";
import {
    ATHLETE_PHYSICAL_TESTS_LIST,
    ATHLETE_PHYSICAL_TESTS_SUBTITLE,
    ATHLETE_PHYSICAL_TESTS_TITLE,
    ATHLETE_PHYSICAL_TEST_ROW,
    ATHLETE_PHYSICAL_TEST_SPARKLINE,
    ATHLETE_PHYSICAL_TEST_UNIT,
    ATHLETE_PHYSICAL_TEST_VALUE,
    ATHLETE_PROGRESS_BODY_SECTION,
    athletePhysicalTestDeltaCopy,
    athleteTestDeltaToneClass,
} from "./athleteProgressBodyPresentation";

export interface AthleteProgressPhysicalTestsSectionProps {
    cards: AthletePhysicalTestCard[];
}

const TestSparkline: React.FC<{ card: AthletePhysicalTestCard }> = ({ card }) => (
    <div className={ATHLETE_PHYSICAL_TEST_SPARKLINE} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={card.history} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                <YAxis hide domain={["dataMin", "dataMax"]} reversed={card.lowerIsBetter} />
                <Line
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                />
            </LineChart>
        </ResponsiveContainer>
    </div>
);

export const AthleteProgressPhysicalTestsSection: React.FC<
    AthleteProgressPhysicalTestsSectionProps
> = ({ cards }) => {
    if (cards.length === 0) return null;

    return (
        <section className={ATHLETE_PROGRESS_BODY_SECTION} aria-label={ATHLETE_PHYSICAL_TESTS_TITLE}>
            <AthleteSectionHeading
                title={ATHLETE_PHYSICAL_TESTS_TITLE}
                description={ATHLETE_PHYSICAL_TESTS_SUBTITLE}
                icon={<Activity className="size-3.5" aria-hidden />}
            />
            <div className={ATHLETE_PHYSICAL_TESTS_LIST}>
                <NexiaGlassAccentRim />
                <ul className="relative divide-y divide-border/60">
                    {cards.map((card) => {
                        const delta = athletePhysicalTestDeltaCopy(card);
                        return (
                            <li key={card.testKey} className={ATHLETE_PHYSICAL_TEST_ROW}>
                                <div className="min-w-0 flex-1 space-y-1">
                                    <p className="truncate font-medium text-foreground">
                                        {card.testName}
                                    </p>
                                    <p className={ATHLETE_PHYSICAL_TEST_VALUE}>
                                        {card.latestValue}
                                        {card.unit && (
                                            <span className={ATHLETE_PHYSICAL_TEST_UNIT}>
                                                {" "}
                                                {card.unit}
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-caption">
                                        <span className={cn("font-medium", athleteTestDeltaToneClass(delta.tone))}>
                                            {delta.text}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {" · "}
                                            {formatAthleteDateLong(card.latestDateIso)}
                                        </span>
                                    </p>
                                </div>
                                {card.history.length >= 2 && <TestSparkline card={card} />}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
};
