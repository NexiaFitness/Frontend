import { describe, expect, it } from "vitest";
import type { TrainingSession } from "../../types/trainingSessions";
import {
    buildAgendaTrainingRowAriaLabel,
    filterAgendaWeekSectionsForView,
    groupAgendaDaysByWeek,
    resolveAthleteSessionDisplayTitle,
    resolveAthleteSessionQualitySubtitle,
    type AgendaWeekSection,
} from "./athleteAgendaViewUtils";

const trainingDay = (dateKey: string, id: number): AgendaWeekSection["days"][number] => ({
    dateKey,
    rows: [
        {
            kind: "training_session",
            session: {
                id,
                session_date: dateKey,
                status: "planned",
            } as TrainingSession,
        },
    ],
});

const appointmentDay = (dateKey: string): AgendaWeekSection["days"][number] => ({
    dateKey,
    rows: [
        {
            kind: "calendar_event",
            event: {
                id: 1,
                event_kind: "appointment",
                starts_at: `${dateKey}T16:00:00+02:00`,
                has_explicit_time: true,
                title: "Consulta",
                is_active: true,
                status: "scheduled",
            },
        },
    ],
});

/** «Hoy» fijo (martes de la semana del 5 de octubre): las etiquetas no dependen del reloj real. */
const TODAY_KEY = "2026-10-06";

describe("filterAgendaWeekSectionsForView", () => {
    it("omite semanas sin días visibles para el filtro Citas", () => {
        const sections = groupAgendaDaysByWeek([
            appointmentDay("2026-10-06"),
            trainingDay("2026-10-14", 2),
            trainingDay("2026-10-21", 3),
        ], TODAY_KEY);

        const filtered = filterAgendaWeekSectionsForView(sections, new Map(), "appointments");

        expect(filtered).toHaveLength(1);
        expect(filtered[0].label).toBe("ESTA SEMANA");
        expect(filtered[0].days.map((d) => d.dateKey)).toEqual(["2026-10-06"]);
    });

    it("omite semanas solo con citas cuando el filtro es Entrenos", () => {
        const sections = groupAgendaDaysByWeek([
            appointmentDay("2026-10-06"),
            trainingDay("2026-10-14", 2),
        ], TODAY_KEY);

        const filtered = filterAgendaWeekSectionsForView(sections, new Map(), "training");

        expect(filtered).toHaveLength(1);
        expect(filtered[0].days[0].dateKey).toBe("2026-10-14");
    });
});

describe("resolveAthleteSessionDisplayTitle", () => {
    it("usa el nombre del entrenador aunque haya cualidad de agenda", () => {
        expect(
            resolveAthleteSessionDisplayTitle({
                session_name: "QA RPE historial 27 dic",
                session_date: "2026-12-29",
                agenda_quality_label: "Fuerza máxima",
            } as TrainingSession)
        ).toBe("QA RPE historial 27 dic");
    });

    it("quita el sufijo de fecha B15 aunque la sesión se haya movido", () => {
        expect(
            resolveAthleteSessionDisplayTitle({
                session_name: "Fuerza máxima · sentadilla · mié 24 jun",
                session_date: "2026-12-08",
                agenda_quality_label: "Fuerza máxima",
            } as TrainingSession)
        ).toBe("Fuerza máxima · sentadilla");
    });

    it("también quita el sufijo si el entrenador lo escribió a mano", () => {
        expect(
            resolveAthleteSessionDisplayTitle({
                session_name: "Pierna A · mar 8 dic",
                session_date: "2026-12-08",
            } as TrainingSession)
        ).toBe("Pierna A");
    });

    it("deja intacto un nombre sin sufijo de fecha B15", () => {
        expect(
            resolveAthleteSessionDisplayTitle({
                session_name: "Pierna A",
                session_date: "2026-12-29",
            } as TrainingSession)
        ).toBe("Pierna A");
    });

    it("cae a la cualidad si no hay nombre", () => {
        expect(
            resolveAthleteSessionDisplayTitle({
                session_name: "  ",
                session_date: "2026-12-29",
                agenda_quality_label: "Fuerza máxima",
            } as TrainingSession)
        ).toBe("Fuerza máxima");
    });

    it("cae a la fecha si no hay nombre ni cualidad", () => {
        expect(
            resolveAthleteSessionDisplayTitle({
                session_name: "",
                session_date: "2026-12-29",
            } as TrainingSession)
        ).toBe("29 dic 2026");
    });
});

describe("resolveAthleteSessionQualitySubtitle", () => {
    it("muestra la cualidad si el título no la dice", () => {
        expect(
            resolveAthleteSessionQualitySubtitle({
                session_name: "Pierna A",
                session_date: "2026-12-29",
                agenda_quality_label: "Fuerza máxima",
            } as TrainingSession)
        ).toBe("Fuerza máxima");
    });

    it("omite la cualidad si el título ya la dice", () => {
        expect(
            resolveAthleteSessionQualitySubtitle({
                session_name: "Fuerza máxima · sentadilla · mié 24 jun",
                session_date: "2026-06-24",
                agenda_quality_label: "Fuerza máxima",
            } as TrainingSession)
        ).toBeNull();
    });
});

describe("buildAgendaTrainingRowAriaLabel", () => {
    it("incluye el nombre visible y la cualidad si el título no la dice", () => {
        expect(
            buildAgendaTrainingRowAriaLabel(
                {
                    session_name: "Pierna A",
                    session_date: "2026-10-07",
                    agenda_quality_label: "Fuerza máxima",
                    agenda_muscle_groups: ["Pecho", "Tríceps"],
                } as TrainingSession,
                "2026-10-07"
            )
        ).toContain("Pierna A");
        expect(
            buildAgendaTrainingRowAriaLabel(
                {
                    session_name: "Pierna A",
                    session_date: "2026-10-07",
                    agenda_quality_label: "Fuerza máxima",
                    agenda_muscle_groups: ["Pecho", "Tríceps"],
                } as TrainingSession,
                "2026-10-07"
            )
        ).toContain("Fuerza máxima");
    });
});
