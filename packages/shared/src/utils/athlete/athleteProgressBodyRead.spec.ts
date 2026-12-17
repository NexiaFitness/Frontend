import { describe, expect, it } from "vitest";
import type { ClientProgress } from "../../types/progress";
import type { PhysicalTestResultOut } from "../../types/testing";
import {
    buildAthleteBodySnapshot,
    buildAthletePhysicalTestCards,
} from "./athleteProgressBodyRead";

function result(overrides: Partial<PhysicalTestResultOut>): PhysicalTestResultOut {
    return {
        id: 1,
        client_id: 1,
        test_id: 5,
        trainer_id: 2,
        test_date: "2026-03-10",
        value: 10,
        unit: "s",
        is_baseline: false,
        notes: null,
        surface: null,
        conditions: null,
        created_at: "",
        updated_at: "",
        is_active: true,
        test_name: "Sprint 40 m",
        test_category: "speed",
        lower_is_better: true,
        ...overrides,
    };
}

function record(overrides: Partial<ClientProgress>): ClientProgress {
    return {
        id: 1,
        client_id: 9,
        fecha_registro: "2026-01-01",
        peso: null,
        altura: null,
        unidad: null,
        imc: null,
        body_fat_percentage: null,
        notas: null,
        created_at: "",
        updated_at: "",
        is_active: true,
        ...overrides,
    };
}

describe("buildAthletePhysicalTestCards", () => {
    it("agrupa por test y compara con el resultado anterior", () => {
        const cards = buildAthletePhysicalTestCards([
            result({ id: 1, test_date: "2026-01-10", value: 6.2 }),
            result({ id: 2, test_date: "2026-03-10", value: 5.9 }),
            result({
                id: 3,
                test_id: 8,
                test_name: "Cooper",
                test_category: "aerobic",
                lower_is_better: false,
                unit: "m",
                test_date: "2026-02-01",
                value: 2400,
            }),
        ]);
        expect(cards).toHaveLength(2);
        const sprint = cards[0];
        expect(sprint.testName).toBe("Sprint 40 m");
        expect(sprint.latestValue).toBe(5.9);
        expect(sprint.delta).toBe(-0.3);
        expect(sprint.improved).toBe(true);
        expect(sprint.lowerIsBetter).toBe(true);
        expect(sprint.history.map((p) => p.value)).toEqual([6.2, 5.9]);
        expect(cards[1].delta).toBeNull();
        expect(cards[1].improved).toBeNull();
    });

    it("en tests donde más es mejor, bajar es empeorar", () => {
        const [card] = buildAthletePhysicalTestCards([
            result({ id: 1, lower_is_better: false, test_date: "2026-01-01", value: 2500 }),
            result({ id: 2, lower_is_better: false, test_date: "2026-02-01", value: 2400 }),
        ]);
        expect(card.delta).toBe(-100);
        expect(card.improved).toBe(false);
    });

    it("sin cambio no marca mejora ni empeora", () => {
        const [card] = buildAthletePhysicalTestCards([
            result({ id: 1, test_date: "2026-01-01", value: 6 }),
            result({ id: 2, test_date: "2026-02-01", value: 6 }),
        ]);
        expect(card.delta).toBe(0);
        expect(card.improved).toBeNull();
    });

    it("sin resultados devuelve lista vacía", () => {
        expect(buildAthletePhysicalTestCards([])).toEqual([]);
        expect(buildAthletePhysicalTestCards(undefined)).toEqual([]);
    });
});

describe("buildAthleteBodySnapshot", () => {
    it("toma la medición más reciente con alguna métrica", () => {
        const snapshot = buildAthleteBodySnapshot([
            record({ id: 1, fecha_registro: "2026-01-01", peso: 70, imc: 22 }),
            record({ id: 2, fecha_registro: "2026-06-01", peso: 72, body_fat_percentage: 18 }),
            record({ id: 3, fecha_registro: "2026-07-01", notas: "Solo nota" }),
        ]);
        expect(snapshot).toEqual({
            dateIso: "2026-06-01",
            weightKg: 72,
            imc: null,
            bodyFatPercentage: 18,
        });
    });

    it("usa el alta de la ficha si es posterior al historial, como la gráfica", () => {
        const snapshot = buildAthleteBodySnapshot(
            [record({ id: 1, fecha_registro: "2026-10-15", peso: 58, imc: 22.1 })],
            { dateIso: "2026-11-12", weightKg: 57.5, imc: 21.9 },
        );
        expect(snapshot).toEqual({
            dateIso: "2026-11-12",
            weightKg: 57.5,
            imc: 21.9,
            bodyFatPercentage: null,
        });
    });

    it("con la misma fecha gana el registro del historial", () => {
        const snapshot = buildAthleteBodySnapshot(
            [record({ fecha_registro: "2026-11-12", peso: 60, body_fat_percentage: 20 })],
            { dateIso: "2026-11-12", weightKg: 59, imc: 22 },
        );
        expect(snapshot?.weightKg).toBe(60);
        expect(snapshot?.bodyFatPercentage).toBe(20);
    });

    it("solo con alta también hay foto", () => {
        expect(
            buildAthleteBodySnapshot([], { dateIso: "2026-11-12", weightKg: 58, imc: null })
                ?.weightKg,
        ).toBe(58);
    });

    it("sin métricas devuelve null", () => {
        expect(buildAthleteBodySnapshot([record({ notas: "x" })])).toBeNull();
        expect(buildAthleteBodySnapshot(undefined)).toBeNull();
    });
});
