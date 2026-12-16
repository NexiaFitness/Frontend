import { describe, expect, it } from "vitest";
import { parseOrgCompare } from "./orgCompare";

const row = {
    id: 1,
    name: "Centro Norte",
    active_clients: 18,
    active_delta: "",
    compliance_status: "value",
    compliance_completed: 80,
    compliance_due: 80,
    compliance_delta: "+1.0",
    satisfaction_average: 4.2,
    satisfaction_count: 12,
    satisfaction_delta: "",
    client_net: "+2",
    retention_status: "value",
    retention_retained: 10,
    retention_base: 12,
    retention_delta: "",
    retained_same_trainer: null,
    low_ratings_open_count: 0,
    clients_without_next_session: null,
    compliance_weeks: [],
};

const payload: Record<string, unknown> = {
    range: "28d",
    start: "2026-11-17",
    end: "2026-12-14",
    subject: "centers",
    live: false,
    compares: true,
    history_since: null,
    rows: [row],
};

describe("parseOrgCompare", () => {
    it("keeps a closed center row and rejects a subject the screen does not know", () => {
        expect(parseOrgCompare(payload)?.rows[0]?.name).toBe("Centro Norte");
        expect(parseOrgCompare(payload)?.live).toBe(false);
        expect(parseOrgCompare({ ...payload, subject: "company" })).toBeNull();
        expect(
            parseOrgCompare({
                ...payload,
                rows: [{ ...row, compliance_status: "value", compliance_due: null }],
            }),
        ).toBeNull();
    });
});