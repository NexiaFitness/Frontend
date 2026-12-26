/**
 * useTrainerAgendaBoard.ts — Mes, día elegido y hoja de resumen de la agenda.
 * Contexto: SchedulingPage. El mes pide las citas; el día las lista; en móvil el toque abre el resumen.
 * Notas de mantenimiento: al cambiar de mes, el día pasa a hoy si cae en ese mes, o al día 1.
 * @author Frontend Team
 * @since 9.3.0
 */

import { useState } from "react";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { madridTodayDateKey } from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";

function dayForMonth(month: Date, todayISO: string): string {
    const monthKey = toLocalISO(month).slice(0, 7);
    return todayISO.startsWith(monthKey) ? todayISO : `${monthKey}-01`;
}

export function useTrainerAgendaBoard() {
    const todayISO = madridTodayDateKey();
    const [currentMonth, setCurrentMonth] = useState(() => new Date(`${todayISO}T00:00:00`));
    const [selectedDay, setSelectedDay] = useState(todayISO);
    const [summarySession, setSummarySession] = useState<ScheduledSession | null>(null);

    const monthKey = toLocalISO(currentMonth).slice(0, 7);

    const changeMonth = (date: Date) => {
        setCurrentMonth(date);
        setSelectedDay(dayForMonth(date, todayISO));
    };

    const selectDay = (dayISO: string) => {
        setSelectedDay(dayISO);
        const [year, month] = dayISO.split("-").map(Number);
        if (toLocalISO(currentMonth).slice(0, 7) !== dayISO.slice(0, 7)) {
            setCurrentMonth(new Date(year, month - 1, 1));
        }
    };

    return {
        todayISO,
        currentMonth,
        selectedDay,
        monthKey,
        summarySession,
        setSummarySession,
        changeMonth,
        selectDay,
    };
}
