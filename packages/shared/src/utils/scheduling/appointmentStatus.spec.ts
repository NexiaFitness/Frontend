/**
 * appointmentStatus.spec.ts — Quitar el selector de estado no quita ninguna acción.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import { SESSION_STATUS, type SessionStatus } from "../../types/scheduling";
import { appointmentActions, appointmentHoldsHour, appointmentStatusHint } from "./appointmentStatus";

const STATES = Object.values(SESSION_STATUS);

function reachable(from: SessionStatus): Set<SessionStatus> {
    const seen = new Set<SessionStatus>([from]);
    const pending = [from];
    while (pending.length > 0) {
        for (const { to } of appointmentActions(pending.pop() as SessionStatus)) {
            if (!seen.has(to)) {
                seen.add(to);
                pending.push(to);
            }
        }
    }
    return seen;
}

describe("acciones de una cita", () => {
    it.each(STATES)("desde %s se llega a todos los estados", (from) => {
        expect([...reachable(from)].sort()).toEqual([...STATES].sort());
    });

    it.each(STATES)("en %s hay como mucho una acción principal y una de cancelar, y nunca a sí mismo", (from) => {
        const actions = appointmentActions(from);
        expect(actions.filter(({ weight }) => weight === "main").length).toBeLessThanOrEqual(1);
        expect(actions.filter(({ weight }) => weight === "cancel").length).toBeLessThanOrEqual(1);
        expect(actions.map(({ to }) => to)).not.toContain(from);
        expect(appointmentStatusHint(from)).toBeTruthy();
    });

    it("una cita por hacer se completa con un solo botón", () => {
        for (const from of [SESSION_STATUS.SCHEDULED, SESSION_STATUS.CONFIRMED]) {
            expect(appointmentActions(from)[0]).toMatchObject({ to: "completed", label: "Marcar como completada" });
        }
    });

    it("solo una cita por hacer ocupa su hora", () => {
        expect(STATES.filter(appointmentHoldsHour)).toEqual(["scheduled", "confirmed"]);
    });
});
