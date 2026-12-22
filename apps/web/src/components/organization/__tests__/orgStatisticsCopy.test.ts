/**
 * orgStatisticsCopy.test.ts — Cifras de Estadísticas.
 * La retención sin historia no usa la frase larga como valor del KPI.
 */

import { describe, expect, it } from "vitest";
import type { OrgEvolution, OrgPortfolio } from "@nexia/shared";
import { ORG_NO_DATA } from "../organizationPortalPresentation";
import { ORG_WINDOW_COMPLIANCE } from "../orgWindowCopy";
import {
    ORG_STAT_COMPLIANCE_CENTERS,
    ORG_STAT_HISTORY_SINCE,
    ORG_STAT_RETENTION,
    portfolioKpiFigures,
} from "../orgStatisticsCopy";

const portfolio: OrgPortfolio = {
    range: "28d",
    start: "2026-11-23",
    end: "2026-12-20",
    live: false,
    compares: false,
    history_since: "2026-12-21",
    active_at_start: 0,
    active_at_end: 2,
    paused_at_end: 0,
    retention: {
        retained: null,
        base: null,
        status: "no_history",
        ratio: null,
        delta_points: "",
    },
    median_tenure_days: { status: "insufficient", median: null, sample: 0 },
    months: [],
    leave_reasons: [],
    first_session_median_days: { status: "insufficient", median: null, sample: 0 },
    feedback_response_median_hours: { status: "insufficient", median: null, sample: 0 },
    today: {
        inactive_14d: 0,
        joined_without_first_session_7d: 0,
        feedback_unanswered: 0,
        feedback_oldest_hours: null,
    },
};

const evolution: OrgEvolution = {
    range: "28d",
    start: "2026-11-23",
    end: "2026-12-20",
    series_from: null,
    live: false,
    compares: false,
    closed: true,
    compliance_status: "insufficient",
    compliance_completed: null,
    compliance_due: null,
    compliance_delta: "",
    satisfaction_average: null,
    satisfaction_count: null,
    satisfaction_delta: "",
    active_clients: 2,
    joined_count: 0,
    reactivated_count: 0,
    left_count: 0,
    census_complete: false,
    census_delta: "",
    clients: [],
    service_weeks: [],
    service_months: [],
    work_weeks: [],
};

describe("portfolioKpiFigures retention", () => {
    it("keeps Sin datos as the figure and the history date as meta", () => {
        const retention = portfolioKpiFigures(portfolio, evolution).find(
            (figure) => figure.label === ORG_STAT_RETENTION,
        );
        expect(retention?.value).toBe(ORG_NO_DATA);
        expect(retention?.meta).toBe(`${ORG_STAT_HISTORY_SINCE} 21 dic 2026`);
        expect(retention?.value).not.toContain("Datos desde");
    });
});

describe("portfolioKpiFigures compliance tone", () => {
    it("marks a period under 50 percent and keeps the fraction", () => {
        const low = {
            ...evolution,
            compliance_status: "value" as const,
            compliance_completed: 10,
            compliance_due: 30,
        };
        const figure = portfolioKpiFigures(portfolio, low).find(
            (item) => item.label === ORG_WINDOW_COMPLIANCE,
        );
        expect(figure?.value).toContain("33");
        expect(figure?.meta).toBe("10 de 30");
        expect(figure?.tone).toBe("destructive");
    });
});

describe("compliance centers caption", () => {
    it("names centers and leaves satisfaction to the table", () => {
        expect(ORG_STAT_COMPLIANCE_CENTERS).toContain("centro");
        expect(ORG_STAT_COMPLIANCE_CENTERS).not.toMatch(/^Satisfacción/);
    });
});
