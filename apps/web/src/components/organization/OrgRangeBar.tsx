/**
 * OrgRangeBar.tsx — Los seis rangos. Entre fechas pide las dos, y el fin no pasa de ayer.
 */

import { TabsBar } from "@/components/ui/tabs/TabsBar";
import { DatePickerButton } from "@/components/ui/forms/DatePickerButton";
import { ORG_EVOLUTION_FROM, ORG_EVOLUTION_RANGES, ORG_EVOLUTION_TO } from "./orgEvolutionCopy";
import { ORG_EVOLUTION_DATE, ORG_EVOLUTION_DATES } from "./orgEvolutionPresentation";
import type { OrgEvolutionRange } from "@nexia/shared";

export function OrgRangeBar({
    range,
    start,
    end,
    max,
    onRange,
    onStart,
    onEnd,
}: {
    range: OrgEvolutionRange;
    start: string;
    end: string;
    max: string;
    onRange: (range: OrgEvolutionRange) => void;
    onStart: (value: string) => void;
    onEnd: (value: string) => void;
}) {
    return (
        <div className="flex flex-col gap-3">
            <TabsBar
                ariaLabel="Rango"
                items={ORG_EVOLUTION_RANGES.map((item) => ({ id: item.id, label: item.label }))}
                value={range}
                onChange={(id) => onRange(id as OrgEvolutionRange)}
            />
            {range === "custom" ? (
                <div className={ORG_EVOLUTION_DATES}>
                    <label className={ORG_EVOLUTION_DATE}>
                        <DatePickerButton
                            variant="form"
                            controlVariant="premium"
                            label={ORG_EVOLUTION_FROM}
                            aria-label={ORG_EVOLUTION_FROM}
                            value={start}
                            max={end || max}
                            onChange={onStart}
                        />
                    </label>
                    <label className={ORG_EVOLUTION_DATE}>
                        <DatePickerButton
                            variant="form"
                            controlVariant="premium"
                            label={ORG_EVOLUTION_TO}
                            aria-label={ORG_EVOLUTION_TO}
                            value={end}
                            min={start || undefined}
                            max={max}
                            onChange={onEnd}
                        />
                    </label>
                </div>
            ) : null}
        </div>
    );
}
