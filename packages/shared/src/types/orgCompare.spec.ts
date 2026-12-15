import { describe, expect, it } from "vitest";
import { parseOrgCompare } from "./orgCompare";

const payload: Record<string, unknown> = {
    range: "28d",
    start: "2026-11-17",
    end: "2026-12-14",
    subject: "centers",
    live: false,
    compares: true,
    rows: [
        {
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
        },
    ],
};

describe("parseOrgCompare", () => {
    it("keeps a closed center row and rejects a subject the screen does not know", () => {
        expect(parseOrgCompare(payload)?.rows[0]?.name).toBe("Centro Norte");
        expect(parseOrgCompare(payload)?.live).toBe(false);
        expect(parseOrgCompare({ ...payload, subject: "company" })).toBeNull();
        expect(
            parseOrgCompare({
                ...payload,
                rows: [{ ...(payload.rows as object[])[0], compliance_status: "value", compliance_due: null }],
            }),
        ).toBeNull();
    });
});
