import { describe, expect, it } from "vitest";
import type { OrgCompare } from "../../types/orgCompare";
import {
    ORG_COMPARE_COMPLIANCE_WEEKS_GAP,
    compareComplianceChartEmptyMessage,
} from "../orgCompareChartCopy";

const base: OrgCompare = {
    range: "28d",
    start: "2026-11-24",
    end: "2026-12-21",
    subject: "trainers",
    live: true,
    compares: false,
    history_since: null,
    rows: [],
};

describe("compareComplianceChartEmptyMessage", () => {
    it("explains weekly floor when period has value but no drawable weeks", () => {
        const compare: OrgCompare = {
            ...base,
            rows: [
                {
                    id: 1,
                    name: "Alba",
                    active_clients: 10,
                    active_delta: "",
                    compliance_status: "value",
                    compliance_completed: 60,
                    compliance_due: 80,
                    compliance_delta: "",
                    satisfaction_average: 5,
                    satisfaction_count: 15,
                    satisfaction_delta: "",
                    client_net: "",
                    retention_status: null,
                    retention_retained: null,
                    retention_base: null,
                    retention_delta: "",
                    retained_same_trainer: null,
                    low_ratings_open_count: 0,
                    clients_without_next_session: null,
                    compliance_weeks: [
                        {
                            start: "2026-12-21",
                            end: "2026-12-21",
                            compliance_status: "insufficient",
                            compliance_completed: null,
                            compliance_due: null,
                        },
                    ],
                    sessions_per_client_status: null,
                    sessions_per_client: null,
                    sessions_per_client_completed: null,
                    sessions_per_client_base: null,
                },
            ],
        };
        expect(compareComplianceChartEmptyMessage(compare)).toBe(
            ORG_COMPARE_COMPLIANCE_WEEKS_GAP,
        );
    });
});