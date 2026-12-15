import { describe, expect, it } from "vitest";
import { parseOrgEvolution } from "./orgEvolution";

const row: Record<string, unknown> = {
    range: "28d",
    start: "2026-11-17",
    end: "2026-12-14",
    series_from: null,
    live: false,
    compares: true,
    closed: true,
    compliance_status: "value",
    compliance_completed: 236,
    compliance_due: 352,
    compliance_delta: "+3.0",
    satisfaction_average: 3.9,
    satisfaction_count: 89,
    satisfaction_delta: "",
    active_clients: 45,
    joined_count: 2,
    reactivated_count: 1,
    left_count: 2,
    census_complete: true,
    census_delta: "+1",
    clients: [{ start: "2026-12-14", end: "2026-12-14", value: 45 }],
    service_weeks: [{ start: "2026-12-08", end: "2026-12-14", value: null, completed: 1, due: 3 }],
    service_months: [{ start: "2026-12-01", end: "2026-12-14", value: 3.9, count: 12 }],
    work_weeks: [{ start: "2026-12-08", end: "2026-12-14", value: 1.2 }],
};

describe("parseOrgEvolution", () => {
    it("keeps a gap as null and rejects a range the screen does not know", () => {
        const parsed = parseOrgEvolution(row);
        expect(parsed?.service_weeks[0]?.value).toBeNull();
        expect(parsed?.clients[0]?.value).toBe(45);
        expect(parseOrgEvolution({ ...row, range: "week" })).toBeNull();
        expect(parseOrgEvolution({ ...row, clients: [{ start: "ayer", end: "ayer", value: 1 }] })).toBeNull();
    });
});
