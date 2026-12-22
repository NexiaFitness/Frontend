import { describe, expect, it } from "vitest";
import type { OrgClientChange } from "../../types/orgClientChange";
import {
    clientChangeBreakdown,
    clientChangeHasMovement,
    clientChangeLine,
    clientChangeNeedsBreakdown,
} from "../orgClientChangeCopy";

function change(patch: Partial<OrgClientChange> = {}): OrgClientChange {
    return {
        status: "value",
        at_start: 10,
        at_end: 10,
        net: 0,
        joined: 0,
        resumed: 0,
        assigned: 0,
        gym_in: 0,
        left: 0,
        paused: 0,
        reassigned: 0,
        without_trainer: 0,
        gym_out: 0,
        left_paused: 0,
        ...patch,
    };
}

describe("clientChangeLine", () => {
    it.each([
        [{ net: 2, assigned: 2 }, "+2 · 2 asignados"],
        [{ net: 1, assigned: 1 }, "+1 · 1 asignado"],
        [{ net: -2, reassigned: 2 }, "−2 · 2 reasignados a otro"],
        [{ net: -1, without_trainer: 1 }, "−1 · 1 sin entrenador"],
        [{ net: -2, paused: 2 }, "−2 · 2 en pausa"],
        [{ net: 1, resumed: 1 }, "+1 · 1 vuelve de pausa"],
        [{ net: 2, gym_in: 2 }, "+2 · 2 de otro centro"],
        [{ net: -2, gym_out: 2 }, "−2 · 2 a otro centro"],
        [{ net: 0, joined: 1, left: 1 }, "Igual · 1 alta, 1 baja"],
        [{ net: 0, left_paused: 1 }, "Igual · 1 cliente en pausa se dio de baja"],
        [{ net: 0, left_paused: 2 }, "Igual · 2 clientes en pausa se dieron de baja"],
        [{}, "Sin cambios"],
    ] as [Partial<OrgClientChange>, string][])("%j", (patch, text) => {
        expect(clientChangeLine(change(patch))).toBe(text);
    });

    it("con más de dos causas la fila dice el cambio y el desglose lo explica", () => {
        const many = change({ net: 1, joined: 2, assigned: 1, paused: 2 });
        expect(clientChangeNeedsBreakdown(many)).toBe(true);
        expect(clientChangeLine(many)).toBe("+1");
        expect(clientChangeBreakdown(many)).toBe("+1 · 2 altas, 1 asignado, 2 en pausa");
    });

    it("antes del registro no inventa una línea ni un movimiento", () => {
        const unknown = change({ status: "no_history", at_start: null, net: null });
        expect(clientChangeLine(unknown)).toBeNull();
        expect(clientChangeBreakdown(unknown)).toBeNull();
        expect(clientChangeHasMovement(unknown)).toBe(false);
        expect(clientChangeLine(null)).toBeNull();
        expect(clientChangeHasMovement(change({ left_paused: 1 }))).toBe(true);
    });
});
