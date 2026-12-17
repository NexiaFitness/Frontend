import { describe, expect, it } from "vitest";
import {
    buildAthleteBodyMeasurementRows,
    buildAthletePhysicalTestRows,
} from "./athleteProgressBodyRead";

describe("buildAthleteBodyMeasurementRows", () => {
    it("ordena por fecha descendente y formatea métricas", () => {
        const rows = buildAthleteBodyMeasurementRows([
            {
                id: 1,
                client_id: 9,
                fecha_registro: "2026-01-01",
                peso: 70,
                altura: null,
                unidad: null,
                imc: 22,
                body_fat_percentage: 18,
                notas: null,
                created_at: "",
                updated_at: "",
                is_active: true,
            },
            {
                id: 2,
                client_id: 9,
                fecha_registro: "2026-06-01",
                peso: 72,
                altura: null,
                unidad: null,
                imc: null,
                notas: "Bien",
                created_at: "",
                updated_at: "",
                is_active: true,
            },
        ]);
        expect(rows[0].id).toBe(2);
        expect(rows[0].metricLine).toContain("72 kg");
        expect(rows[1].metricLine).toContain("18% grasa");
    });
});

describe("buildAthletePhysicalTestRows", () => {
    it("usa test_name del backend", () => {
        const rows = buildAthletePhysicalTestRows([
            {
                id: 3,
                client_id: 1,
                test_id: 5,
                trainer_id: 2,
                test_date: "2026-03-10",
                value: 12,
                unit: "s",
                is_baseline: false,
                notes: null,
                surface: null,
                conditions: null,
                created_at: "",
                updated_at: "",
                is_active: true,
                test_name: "Sprint 40 m",
            },
        ]);
        expect(rows[0].testName).toBe("Sprint 40 m");
        expect(rows[0].valueLine).toBe("12 s");
    });
});