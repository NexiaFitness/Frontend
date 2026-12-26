/**
 * sortFatigueAlerts.spec.ts — Una alerta crítica va delante, aunque sea más antigua.
 */

import { describe, expect, it } from "vitest";
import { sortFatigueAlerts } from "./sortFatigueAlerts";
import type { FatigueAlert } from "../types/training";

function alert(
    id: number,
    severity: FatigueAlert["severity"],
    created_at: string,
): FatigueAlert {
    return {
        id,
        client_id: id,
        client_name: `Cliente ${id}`,
        trainer_id: 1,
        fatigue_analysis_id: null,
        alert_type: "recovery_needed",
        severity,
        title: "",
        message: "",
        recommendations: null,
        is_read: false,
        is_resolved: false,
        resolved_at: null,
        resolved_by: null,
        resolution_notes: null,
        created_at,
        updated_at: created_at,
        is_active: true,
    };
}

describe("sortFatigueAlerts", () => {
    it("ordena por gravedad y, a igualdad, por la más reciente, sin tocar la entrada", () => {
        const input = [
            alert(1, "high", "2026-12-26T09:00:00"),
            alert(2, "critical", "2026-12-20T09:00:00"),
            alert(3, "critical", "2026-12-25T09:00:00"),
        ];

        expect(sortFatigueAlerts(input).map((item) => item.id)).toEqual([3, 2, 1]);
        expect(input.map((item) => item.id)).toEqual([1, 2, 3]);
    });
});
