/**
 * scheduling.spec.ts — Lo que se lee de una cita nunca es su código interno.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import { conflictCheckState, scheduledSessionTypeLabel, sessionLocationLabel } from "./scheduling";

describe("textos de una cita", () => {
    it("traduce el tipo, y uno desconocido es una cita", () => {
        expect(scheduledSessionTypeLabel("assessment")).toBe("Evaluación");
        expect(scheduledSessionTypeLabel("personal_training")).toBe("Cita");
    });

    it("traduce el lugar y respeta lo escrito a mano", () => {
        expect(sessionLocationLabel("gym")).toBe("Gimnasio");
        expect(sessionLocationLabel("client_home")).toBe("Casa del cliente");
        expect(sessionLocationLabel("Sala 2")).toBe("Sala 2");
    });

    it("una hora que no se pudo comprobar no se da por libre", () => {
        expect(conflictCheckState(null).hasConflict).toBe(true);
        expect(conflictCheckState(0)).toEqual({ hasConflict: false, message: "Tienes esa hora libre." });
        expect(conflictCheckState(1).message).toBe("Ya tienes otra cita a esa hora.");
        expect(conflictCheckState(2).message).toBe("Ya tienes 2 citas a esa hora.");
    });
});
