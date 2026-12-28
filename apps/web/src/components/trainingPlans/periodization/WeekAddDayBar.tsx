/**
 * WeekAddDayBar.tsx — «Añadir día» al final de una semana en «Ver semanas».
 */

import React, { useState } from "react";

import type { TrainingDateInfo } from "@nexia/shared";

import { Button } from "@/components/ui/buttons";

export const WeekAddDayBar: React.FC<{
    days: readonly TrainingDateInfo[];
    onAdd: (dayOfWeek: number) => void;
}> = ({ days, onAdd }) => {
    const [open, setOpen] = useState(false);
    if (days.length === 0) return null;
    return (
        <div className="pt-1">
            {open ? (
                <div className="flex flex-wrap gap-2">
                    {days.map((day) => (
                        <Button
                            key={day.dayOfWeek}
                            type="button"
                            variant="ghost-primary"
                            size="sm"
                            onClick={() => {
                                onAdd(day.dayOfWeek);
                                setOpen(false);
                            }}
                        >
                            {day.dayName}
                        </Button>
                    ))}
                </div>
            ) : (
                <Button
                    type="button"
                    variant="ghost-primary"
                    size="sm"
                    onClick={() => setOpen(true)}
                >
                    Añadir día
                </Button>
            )}
        </div>
    );
};
