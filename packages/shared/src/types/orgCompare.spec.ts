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

    it("lee por qué cambian los clientes y cuántos no tienen entrenador", () => {
        const change = {
            status: "value", at_start: 16, at_end: 18, net: 2,
            joined: 0, resumed: 0, assigned: 2, gym_in: 0,
            left: 0, paused: 0, reassigned: 0, without_trainer: 0, gym_out: 0, left_paused: 0,
        };
        const parsed = parseOrgCompare({
            ...payload,
            subject: "trainers",
            clients_without_trainer: 4,
            rows: [{ ...row, client_change: change }],
        });
        expect(parsed?.clients_without_trainer).toBe(4);
        expect(parsed?.rows[0]?.client_change).toEqual(change);
        expect(parseOrgCompare(payload)?.rows[0]?.client_change).toBeNull();
        expect(
            parseOrgCompare({ ...payload, rows: [{ ...row, client_change: { ...change, assigned: -1 } }] }),
        ).toBeNull();
        expect(
            parseOrgCompare({ ...payload, rows: [{ ...row, client_change: { ...change, net: null } }] }),
        ).toBeNull();
    });
});