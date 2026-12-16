import { describe, expect, it } from "vitest";
import type { OrgCompareRow } from "@nexia/shared";
import {
    ORG_COMPARE_LIVE,
    compareActiveCell,
    compareComplianceCell,
    compareLiveNote,
    comparePeriodNote,
    compareSatisfactionCell,
} from "../orgCompareCopy";

const valued: OrgCompareRow = {
    id: 1,
    name: "Centro Norte",
    active_clients: 18,
    active_delta: "+1",
    compliance_status: "value",
    compliance_completed: 80,
    compliance_due: 100,
    compliance_delta: "+3.0",
    satisfaction_average: 4.2,
    satisfaction_count: 6,
    satisfaction_delta: "-0.2",
    client_net: "+2",
    retention_status: "value",
    retention_retained: 10,
    retention_base: 12,
    retention_delta: "",
    retained_same_trainer: null,
    low_ratings_open_count: 0,
    clients_without_next_session: null,
    compliance_weeks: [],
    sessions_per_client_status: null,
    sessions_per_client: null,
    sessions_per_client_completed: null,
    sessions_per_client_base: null,
};

describe("compare cells", () => {
    it("keeps the sample beside the figure and the change as plain text", () => {
        expect(compareComplianceCell(valued)).toEqual({
            value: "80 %",
            detail: "80 de 100 · +3,0 puntos",
        });
        expect(compareSatisfactionCell(valued).detail).toBe("6 valoraciones · -0,2");
        expect(compareActiveCell(valued).detail).toBe("+1");
    });

    it("says nothing when the change is zero and waits at four ratings", () => {
        const quiet: OrgCompareRow = {
            ...valued,
            active_delta: "",
            compliance_delta: "",
            satisfaction_count: 4,
            satisfaction_delta: "",
        };
        expect(compareActiveCell(quiet).detail).toBeNull();
        expect(compareComplianceCell(quiet).detail).toBe("80 de 100");
        expect(compareSatisfactionCell(quiet).detail).toBe("4 valoraciones");
    });

    it("uses one word under the floor", () => {
        const short: OrgCompareRow = {
            ...valued,
            active_clients: null,
            active_delta: "",
            compliance_status: "insufficient",
            compliance_completed: null,
            compliance_due: null,
            compliance_delta: "",
            satisfaction_average: null,
            satisfaction_count: 2,
            satisfaction_delta: "",
        };
        expect(compareActiveCell(short).value).toBe("Sin datos");
        expect(compareComplianceCell(short).value).toBe("Sin datos");
        expect(compareSatisfactionCell(short).value).toBe("Sin datos");
        expect(compareComplianceCell(short).detail).toBeNull();
    });

    it("names a missing previous window once, in the cell", () => {
        const missing: OrgCompareRow = { ...valued, compliance_delta: "no_previous_period" };
        expect(compareComplianceCell(missing).detail).toContain("Sin periodo anterior");
        expect(compareComplianceCell(missing).detail).not.toContain("puntos");
    });

    it("says the missing window once when every row lacks it", () => {
        const table = {
            range: "3m" as const,
            start: "2026-09-14",
            end: "2026-12-14",
            subject: "centers" as const,
            live: true,
            compares: true,
            history_since: null,
            rows: [
                { ...valued, active_delta: "no_previous_period", compliance_delta: "no_previous_period", satisfaction_delta: "no_previous_period" },
            ],
        };
        expect(comparePeriodNote(table)).toBe("Sin periodo anterior");
        expect(compareComplianceCell(table.rows[0], true).detail).toBe("80 de 100");
        expect(comparePeriodNote({ ...table, rows: [valued] })).toBeNull();
    });

    it("muestra nota de cálculo vivo cuando live es true (F2b: compare siempre vivo en API)", () => {
        const trainers = {
            range: "28d" as const,
            start: "2026-11-17",
            end: "2026-12-14",
            subject: "trainers" as const,
            live: true,
            compares: true,
            history_since: null,
            rows: [],
        };
        expect(compareLiveNote(trainers)).toBe(ORG_COMPARE_LIVE);

        expect(compareLiveNote({ ...trainers, live: false })).toBeNull();
        expect(compareLiveNote({ ...trainers, subject: "centers" })).toBe(ORG_COMPARE_LIVE);
    });
});
