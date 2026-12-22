/**
 * orgCompareCopy.test.ts — Celdas y avisos de la tabla de centros y entrenadores.
 * @author Frontend Team
 * @since 2026-12-15
 */

import { describe, expect, it } from "vitest";
import {
    ORG_COMPARE_FLAT,
    ORG_COMPARE_TRAINER_RETENTION,
    compareActiveCell,
    compareComplianceCell,
    compareMetrics,
    compareNotes,
    compareRetentionCell,
    compareSatisfactionCell,
} from "../orgCompareCopy";
import { clientChange, compareRow, compareTable, noHistory } from "./orgStatisticsFixtures";

describe("compare cells", () => {
    it("cada cifra lleva su base y el cambio como texto", () => {
        expect(compareComplianceCell(compareRow({ compliance_delta: "+3.0" }))).toEqual({
            value: "80 %",
            detail: "80 de 100 · +3,0 puntos",
            tone: "neutral",
        });
        expect(compareSatisfactionCell(compareRow({ satisfaction_delta: "-0.2" })).detail).toBe(
            "6 valoraciones · -0,2",
        );
        expect(compareComplianceCell(compareRow({ compliance_completed: 39 })).tone).toBe("destructive");
        expect(compareSatisfactionCell(compareRow({ satisfaction_average: 2.6 })).tone).toBe("warning");
    });

    it("no escribe que falta el periodo anterior", () => {
        const row = compareRow({
            compliance_delta: "no_previous_period",
            satisfaction_delta: "no_previous_period",
            retention_delta: "no_previous_period",
        });
        expect(compareComplianceCell(row).detail).toBe("80 de 100");
        expect(compareSatisfactionCell(row).detail).toBe("6 valoraciones");
        expect(compareRetentionCell(row).detail).toBe("Siguen 10 de 12");
    });

    it("la retención de un entrenador dice quién sigue con él", () => {
        const row = compareRow({ retention_retained: 12, retention_base: 12, retained_same_trainer: 10 });
        expect(compareRetentionCell(row).detail).toBe("Siguen 12 de 12 · 10 siguen con el mismo entrenador");
        const all = compareRow({ retention_retained: 12, retention_base: 12, retained_same_trainer: 12 });
        expect(compareRetentionCell(all).detail).toBe("Siguen 12 de 12, todos con el mismo entrenador");
    });

    it("bajo el suelo dice Sin datos y nada más", () => {
        const row = compareRow({
            active_clients: null,
            compliance_status: "insufficient",
            compliance_completed: null,
            compliance_due: null,
            satisfaction_average: null,
        });
        expect(compareActiveCell(row, true)).toEqual({ value: "Sin datos", detail: null, tone: "neutral" });
        expect(compareComplianceCell(row)).toEqual({ value: "Sin datos", detail: null, tone: "neutral" });
        expect(compareSatisfactionCell(row).value).toBe("Sin datos");
    });

    it("sin próxima sesión es de hoy: no se divide entre los clientes de ayer, que alguno puede estar en pausa", () => {
        const table = compareTable({ subject: "trainers" });
        const metric = compareMetrics({
            ...table,
            rows: [compareRow({ clients_without_next_session: 10 })],
        }).find((item) => item.id === "without_next");
        expect(metric?.cell(compareRow({ active_clients: 6, clients_without_next_session: 5 })).value).toBe("5");
        expect(metric?.cell(compareRow({ active_clients: 9, clients_without_next_session: 10 })).value).toBe("10");
    });
});

describe("compareNotes", () => {
    it("antes del registro lo dice una vez y quita la columna de retención", () => {
        const row = compareRow({
            client_change: noHistory,
            retention_status: "no_history",
            retention_base: null,
            retention_retained: null,
        });
        const table = compareTable({ history_since: "2026-12-21", rows: [row, { ...row, id: 2 }] });
        expect(compareNotes(table)).toEqual([
            "El cambio de clientes y la retención de 28 días, a partir del 18 ene 2027.",
        ]);
        expect(compareMetrics(table).map((metric) => metric.id)).toEqual(["compliance", "satisfaction"]);
    });

    it("lo que ya dice la tabla de arriba no se repite en la siguiente", () => {
        const row = compareRow({
            client_change: noHistory,
            retention_status: "no_history",
            clients_without_next_session: 0,
        });
        const centers = compareTable({ history_since: "2026-12-21", rows: [row] });
        const trainers = compareTable({ subject: "trainers", history_since: "2026-12-21", rows: [row] });
        const retention =
            "La retención por entrenador, a partir del 22 mar 2027, con 3 meses o más y al menos 8 clientes.";
        expect(compareNotes(trainers)).toEqual([
            "El cambio de clientes de 28 días, a partir del 18 ene 2027.",
            retention,
        ]);
        expect(compareNotes(trainers, centers)).toEqual([retention]);
    });

    it("con Todo no hay fecha: se dice desde cuándo hay registro", () => {
        const row = compareRow({ client_change: noHistory, retention_status: "no_history" });
        const table = compareTable({ range: "all", history_since: "2026-12-21", rows: [row] });
        expect(compareNotes(table)).toEqual([
            "El cambio de clientes y la retención aún no se pueden calcular: registramos altas y bajas desde el 21 dic.",
        ]);
    });

    it("si ninguna fila cambia se dice arriba; si alguna cambia, en su fila", () => {
        expect(compareNotes(compareTable())).toEqual([ORG_COMPARE_FLAT]);
        const moved = compareTable({
            rows: [compareRow({ client_change: clientChange({ net: 2, assigned: 2 }) }), compareRow({ id: 2 })],
        });
        expect(compareNotes(moved)).toEqual([]);
        expect(compareActiveCell(moved.rows[0], true).detail).toBe("+2 · 2 asignados");
        expect(compareActiveCell(moved.rows[1], true).detail).toBe("Sin cambios");
    });

    it("explica por qué un entrenador no tiene retención y qué más falta", () => {
        const row = compareRow({
            client_change: clientChange({ net: 1, joined: 1 }),
            retention_status: "insufficient",
            satisfaction_average: null,
            clients_without_next_session: 0,
        });
        const trainers = compareTable({ subject: "trainers", history_since: "2026-06-01", rows: [row] });
        expect(compareNotes(trainers)).toEqual([
            ORG_COMPARE_TRAINER_RETENTION,
            "Aún no hay datos suficientes de satisfacción.",
        ]);
        expect(compareNotes({ ...trainers, history_since: "2026-11-01" })[0]).toBe(
            "La retención por entrenador, a partir del 2 feb 2027, con 3 meses o más y al menos 8 clientes.",
        );
    });
});
