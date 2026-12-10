import { describe, expect, it } from "vitest";
import { resolveVisibleGym } from "./resolveVisibleGym";

describe("resolveVisibleGym", () => {
    const gyms = [{ id: 2 }, { id: 5 }];

    it("accepts a visible gym", () => {
        expect(resolveVisibleGym(gyms, 2)).toEqual({ kind: "ok", gym: { id: 2 } });
    });

    it("rejects an unknown gym in the list scope", () => {
        expect(resolveVisibleGym(gyms, 9)).toEqual({ kind: "forbidden" });
    });

    it("rejects invalid ids", () => {
        expect(resolveVisibleGym(gyms, 0)).toEqual({ kind: "not_found" });
    });
});