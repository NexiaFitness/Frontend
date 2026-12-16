import { describe, expect, it } from "vitest";
import {
    complianceRatioPercent,
    monthCensusBarMax,
    monthCensusBarWidthPercent,
    portfolioMonthMovementCaption,
    sumLeaveReasonCounts,
} from "../orgStatisticsMath";

describe("orgStatisticsMath", () => {
    it("sums leave reasons", () => {
        expect(sumLeaveReasonCounts([{ count: 2 }, { count: 3 }])).toBe(5);
    });

    it("builds month movement caption", () => {
        expect(
            portfolioMonthMovementCaption([{ joined: 1, left: 0, reactivated: 2 }]),
        ).toBe("1 altas · 2 reactivados");
    });

    it("computes bar max and width", () => {
        const months = [
            { joined: 3, left: 1, reactivated: 0 },
            { joined: 0, left: 5, reactivated: 0 },
        ];
        expect(monthCensusBarMax(months)).toBe(5);
        expect(monthCensusBarWidthPercent(2, 10)).toBe("20%");
        expect(monthCensusBarWidthPercent(1, 10)).toBe("8%");
    });

    it("compliance ratio percent", () => {
        expect(complianceRatioPercent(8, 10)).toBe(80);
        expect(complianceRatioPercent(null, 10)).toBeNull();
    });
});