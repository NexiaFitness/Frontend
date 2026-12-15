import { describe, expect, it } from "vitest";
import { parseOrgWindow } from "./orgWindow";

const open: Record<string, unknown> = {
    start: "2026-11-17",
    end: "2026-12-14",
    closed: false,
    compliance_status: null,
    compliance_completed: null,
    compliance_due: null,
    satisfaction_average: null,
    satisfaction_count: null,
    active_clients: null,
    joined_count: null,
    reactivated_count: null,
    left_count: null,
    census_complete: false,
};

describe("parseOrgWindow", () => {
    it("keeps an empty window and rejects a zero standing in for it", () => {
        expect(parseOrgWindow(open)?.closed).toBe(false);
        expect(parseOrgWindow(open)?.active_clients).toBeNull();
        expect(parseOrgWindow({ ...open, active_clients: 0, closed: false })?.active_clients).toBe(0);
        expect(parseOrgWindow({ ...open, closed: true })).toBeNull();
        expect(parseOrgWindow({ ...open, end: "14 dic" })).toBeNull();
    });
});
