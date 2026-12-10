import { describe, expect, it } from "vitest";
import { formatCenterScopeFraction } from "./centerScopeCount";

describe("formatCenterScopeFraction", () => {
    it("formats active counts", () => {
        expect(formatCenterScopeFraction(3, 10)).toBe("3 de 10");
    });
});