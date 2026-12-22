/**
 * OrgRangeBar.tsx — El periodo de Estadísticas.
 * Contexto: barra segmentada desde md; en móvil no caben las opciones y se abren en un
 * panel inferior (design/platform/07 §4.6).
 * Notas de mantenimiento: el fin no pasa de ayer. Las opciones las decide rangeOptions.
 * @author Frontend Team
 * @since 2026-12-15
 */

import { useCallback, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { OrgEvolutionRange } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { DatePickerButton } from "@/components/ui/forms/DatePickerButton";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import { TabsBar } from "@/components/ui/tabs/TabsBar";
import {
    ORG_EVOLUTION_FROM,
    ORG_EVOLUTION_RANGE,
    ORG_EVOLUTION_TO,
    type EvolutionRangeOption,
} from "./orgEvolutionCopy";
import {
    ORG_EVOLUTION_DATE,
    ORG_EVOLUTION_DATES,
    ORG_EVOLUTION_RANGE_OPTION,
    ORG_EVOLUTION_RANGE_TRIGGER,
} from "./orgEvolutionPresentation";

export interface OrgRangeBarProps {
    options: EvolutionRangeOption[];
    range: OrgEvolutionRange;
    start: string;
    end: string;
    max: string;
    onRange: (range: OrgEvolutionRange) => void;
    onStart: (value: string) => void;
    onEnd: (value: string) => void;
}

export function OrgRangeBar({ options, range, start, end, max, onRange, onStart, onEnd }: OrgRangeBarProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="hidden md:block">
                <TabsBar
                    ariaLabel={ORG_EVOLUTION_RANGE}
                    items={options}
                    value={range}
                    onChange={(id) => {
                        const next = options.find((item) => item.id === id);
                        if (next != null) onRange(next.id);
                    }}
                />
            </div>
            <RangeSheet options={options} range={range} onRange={onRange} />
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

function RangeSheet({ options, range, onRange }: Pick<OrgRangeBarProps, "options" | "range" | "onRange">) {
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    const current = options.find((item) => item.id === range)?.label ?? "";
    return (
        <div className="md:hidden">
            <Button
                variant="outline-primary"
                className={ORG_EVOLUTION_RANGE_TRIGGER}
                aria-haspopup="dialog"
                aria-label={`${ORG_EVOLUTION_RANGE}: ${current}`}
                onClick={() => setOpen(true)}
            >
                {current}
                <ChevronDown aria-hidden />
            </Button>
            <BottomSheet isOpen={open} onClose={close} title={ORG_EVOLUTION_RANGE}>
                <ul>
                    {options.map((item) => (
                        <li key={item.id}>
                            <Button
                                variant="ghost"
                                className={ORG_EVOLUTION_RANGE_OPTION}
                                aria-pressed={item.id === range}
                                onClick={() => {
                                    onRange(item.id);
                                    close();
                                }}
                            >
                                {item.label}
                                {item.id === range ? <Check aria-hidden className="text-primary" /> : null}
                            </Button>
                        </li>
                    ))}
                </ul>
            </BottomSheet>
        </div>
    );
}
