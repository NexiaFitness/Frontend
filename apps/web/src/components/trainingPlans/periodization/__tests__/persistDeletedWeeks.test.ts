/**
 * persistDeletedWeeks.test.ts — El guardado borra las semanas que ya no están en el borrador.
 */

import { describe, expect, it, vi } from "vitest";

import { persistDeletedWeeks } from "../persistDeletedWeeks";

describe("persistDeletedWeeks", () => {
    it("borra la semana ausente y nunca la semana 1", async () => {
        const deleteWeek = vi.fn(() => ({
            unwrap: () => Promise.resolve(),
        }));
        const deleted = await persistDeletedWeeks(
            526,
            42,
            [{ week_ordinal: 1, label: null, days: [] }],
            {
                plan_period_block_id: 42,
                weeks: [
                    {
                        id: 47,
                        week_ordinal: 1,
                        label: null,
                        days: [],
                    },
                    {
                        id: 48,
                        week_ordinal: 2,
                        label: null,
                        days: [],
                    },
                ],
            },
            deleteWeek,
        );
        expect(deleted).toBe(true);
        expect(deleteWeek).toHaveBeenCalledTimes(1);
        expect(deleteWeek).toHaveBeenCalledWith({
            planId: 526,
            blockId: 42,
            weekId: 48,
        });
    });
});
