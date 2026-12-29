import { describe, expect, it } from "vitest";

import { completedSessionPerformedOn } from "./completedSessionPerformedOn";

describe("completedSessionPerformedOn", () => {
    it("devuelve el día real si la sesión está completada y no coincide con el previsto", () => {
        expect(
            completedSessionPerformedOn({
                status: "completed",
                session_date: "2026-12-29",
                performed_on: "2026-12-28",
            }),
        ).toBe("2026-12-28");
    });

    it("no enseña el día si la sesión sigue planificada", () => {
        expect(
            completedSessionPerformedOn({
                status: "planned",
                session_date: "2026-12-29",
                performed_on: "2026-12-28",
            }),
        ).toBeNull();
    });

    it("no enseña el día si la sesión está empezada", () => {
        expect(
            completedSessionPerformedOn({
                status: "in_progress",
                session_date: "2026-12-29",
                performed_on: "2026-12-28",
            }),
        ).toBeNull();
    });

    it("no enseña el día si coincide con el previsto", () => {
        expect(
            completedSessionPerformedOn({
                status: "completed",
                session_date: "2026-12-28",
                performed_on: "2026-12-28",
            }),
        ).toBeNull();
    });
});
