import { describe, expect, it } from "vitest";
import { formatConstructorDayLabel } from "./weeklyVolumePanelPresentation";
import {
    buildWeeklyVolumePanelRows,
    formatVolumeRatio,
    mapSessionLoadDraftRowToPanelInput,
    mapWeeklySavedRowToPanelInput,
} from "./weeklyVolumePanelModel";

function pecRow(overrides: Record<string, unknown> = {}) {
    return mapSessionLoadDraftRowToPanelInput({
        muscle_group_id: 1,
        name_es: "Pectorales",
        draft_sets: 5,
        draft_direct: 5,
        draft_indirect: 0,
        daily_target: 5,
        ...overrides,
    });
}

describe("volumen de una sesión: solo el día", () => {
    it("la cifra es lo que suma hoy, con el apoyo a la mitad, sobre lo que hoy se pide", () => {
        const [row] = buildWeeklyVolumePanelRows([pecRow({ draft_sets: 4.5, draft_direct: 3, draft_indirect: 1.5 })], 11);
        expect(formatVolumeRatio(row)).toBe("4,5/5");
        expect(row.status).toBe("pending");
    });

    it("pasarse no es un estado: 12 de 5 está hecho", () => {
        const [row] = buildWeeklyVolumePanelRows([pecRow({ draft_sets: 12, draft_direct: 12 })], 11);
        expect(formatVolumeRatio(row)).toBe("12/5");
        expect(row.status).toBe("reached");
    });

    it("lo que falta en la semana llega del servidor y no cambia el estado de hoy", () => {
        const [row] = buildWeeklyVolumePanelRows([pecRow({ week_shortfall: 6 })], 11);
        expect(row).toMatchObject({ weekShortfall: 6, targetCenter: 11, status: "reached" });
    });

    it("un músculo que hoy no se pide no se juzga ni enseña objetivo semanal", () => {
        const [row] = buildWeeklyVolumePanelRows([pecRow({ daily_target: 0 })], 11);
        expect(formatVolumeRatio(row)).toBe("5 series");
        expect(row).toMatchObject({ targetToday: null, targetCenter: null, status: "no_target" });
    });

    it("un músculo de hoy ya cubierto dice por qué y conserva la semana", () => {
        const covered = { daily_target: 0, today_covered: "other_session_today", week_shortfall: 3 };
        const [empty, extra] = buildWeeklyVolumePanelRows([pecRow({ ...covered, draft_sets: 0 }), pecRow(covered)], 9);
        expect(formatVolumeRatio(empty)).toBe("Ya está en la otra sesión de hoy");
        expect(formatVolumeRatio(extra)).toBe("5 series · Ya está en la otra sesión de hoy");
        expect(empty).toMatchObject({ targetToday: null, targetCenter: 9, weekShortfall: 3, status: "reached" });
    });

    it("un músculo de hoy sin número enseña las series puestas", () => {
        const [row] = buildWeeklyVolumePanelRows(
            [pecRow({ name_es: "Zona media / Core", draft_sets: 0, daily_target: 0, listed_today: true })],
            11,
        );
        expect(row.listedToday).toBe(true);
        expect(formatVolumeRatio(row)).toBe("0 series");
    });

    it("la consulta semanal sí se mide con la semana", () => {
        const saved = mapWeeklySavedRowToPanelInput({ muscle_group_id: 1, name_es: "Pectorales", planned_sets_sum: 6 });
        const [row] = buildWeeklyVolumePanelRows([saved], 11);
        expect(formatVolumeRatio(row)).toBe("6/11 esta semana");
        expect(row.status).toBe("pending");
    });

    it("etiqueta el martes 17 nov 2026", () => {
        expect(formatConstructorDayLabel("2026-11-17")).toBe("mar 17");
    });
});
