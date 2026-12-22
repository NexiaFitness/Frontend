import { describe, expect, it } from "vitest";
import {
    complianceRatioPercent,
    monthCensusBarMax,
    portfolioMonthMovementCaption,
    sumLeaveReasonCounts,
    weekCompliancePercent,
} from "../orgStatisticsMath";

describe("orgStatisticsMath", () => {
    it("sums leave reasons", () => {
        expect(sumLeaveReasonCounts([{ count: 2 }, { count: 3 }])).toBe(5);
    });

    it("builds month movement caption", () => {
        expect(
            portfolioMonthMovementCaption([{ joined: 1, left: 0, reactivated: 2 }]),
        ).toBe("1 alta · 2 vuelven");
        expect(portfolioMonthMovementCaption([{ joined: 2, left: 1, reactivated: 1 }])).toBe(
            "2 altas · 1 baja · 1 vuelve",
        );
        expect(portfolioMonthMovementCaption([])).toBe("Nadie se ha dado de alta ni de baja");
    });

    it("computes bar max", () => {
        const months = [
            { joined: 3, left: 1, reactivated: 0 },
            { joined: 0, left: 5, reactivated: 0 },
        ];
        expect(monthCensusBarMax(months)).toBe(5);
    });

    it("compliance ratio percent", () => {
        expect(complianceRatioPercent(8, 10)).toBe(80);
        expect(complianceRatioPercent(null, 10)).toBeNull();
    });
});

describe("weekCompliancePercent", () => {
    const valueWeek = {
        compliance_status: "value" as const,
        compliance_completed: 8,
        compliance_due: 10,
    };

    it("value 8/10 → 80", () => {
        expect(weekCompliancePercent(valueWeek)).toBe(80);
    });

    it("value 2/3 → 67", () => {
        expect(
            weekCompliancePercent({
                compliance_status: "value",
                compliance_completed: 2,
                compliance_due: 3,
            }),
        ).toBe(67);
    });

    it("insufficient → null", () => {
        expect(weekCompliancePercent({ ...valueWeek, compliance_status: "insufficient" })).toBeNull();
    });

    it("due 0, null o completed null → null", () => {
        expect(weekCompliancePercent({ ...valueWeek, compliance_due: 0 })).toBeNull();
        expect(weekCompliancePercent({ ...valueWeek, compliance_due: null })).toBeNull();
        expect(weekCompliancePercent({ ...valueWeek, compliance_completed: null })).toBeNull();
    });
});