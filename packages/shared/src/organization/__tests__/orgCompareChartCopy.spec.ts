import { describe, expect, it } from "vitest";
import type { OrgCompareRow, OrgCompareWeek } from "../../types/orgCompare";
import {
    ORG_COMPLIANCE_WEEKS_EMPTY,
    ORG_COMPLIANCE_WEEKS_FLOOR,
    ORG_COMPLIANCE_WEEKS_SINGLE,
    complianceLineGap,
    hasComplianceLine,
} from "../orgCompareChartCopy";

function week(due: number | null): OrgCompareWeek {
    return {
        start: "2026-12-14",
        end: "2026-12-20",
        compliance_status: due == null ? "insufficient" : "value",
        compliance_completed: due,
        compliance_due: due,
    };
}

function row(compliance_weeks: OrgCompareWeek[], status: "value" | "insufficient" = "value"): OrgCompareRow {
    return {
        id: 1,
        name: "Alba",
        archived: false,
        active_clients: 10,
        active_delta: "",
        client_change: null,
        compliance_status: status,
        compliance_completed: status === "value" ? 60 : null,
        compliance_due: status === "value" ? 80 : null,
        compliance_delta: "",
        satisfaction_average: null,
        satisfaction_count: null,
        satisfaction_delta: "",
        retention_status: null,
        retention_retained: null,
        retention_base: null,
        retention_delta: "",
        retained_same_trainer: null,
        low_ratings_open_count: 0,
        clients_without_next_session: null,
        compliance_weeks,
        sessions_per_client_status: null,
        sessions_per_client: null,
        sessions_per_client_completed: null,
        sessions_per_client_base: null,
    };
}

describe("complianceLineGap", () => {
    it("dos semanas con datos hacen una línea, aunque haya un hueco", () => {
        const drawn = row([week(8), week(null), week(6)]);
        expect(hasComplianceLine(drawn)).toBe(true);
        expect(complianceLineGap(drawn)).toBeNull();
    });

    it("dice por qué no hay línea", () => {
        expect(complianceLineGap(row([week(8), week(null)]))).toBe(ORG_COMPLIANCE_WEEKS_SINGLE);
        expect(complianceLineGap(row([week(null)]))).toBe(ORG_COMPLIANCE_WEEKS_FLOOR);
        expect(complianceLineGap(row([week(null)], "insufficient"))).toBe(ORG_COMPLIANCE_WEEKS_EMPTY);
    });
});
