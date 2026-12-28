import { describe, expect, it } from "vitest";
import {
    isFutureSessionDate,
    resolvePerformedOnForAthleteRegistration,
} from "./athleteSessionPerformedOn";

describe("resolvePerformedOnForAthleteRegistration", () => {
    const wed = new Date(2026, 11, 28);

    it("sesión del lunes registrada el miércoles: performed_on lunes, no hoy", () => {
        expect(
            resolvePerformedOnForAthleteRegistration({
                sessionDate: "2026-12-26",
                deviceToday: wed,
            })
        ).toBe("2026-12-26");
    });

    it("sesión futura hecha hoy: performed_on hoy", () => {
        expect(
            resolvePerformedOnForAthleteRegistration({
                sessionDate: "2026-12-30",
                deviceToday: wed,
            })
        ).toBe("2026-12-28");
    });

    it("si el servidor ya tiene performed_on, no reenvía", () => {
        expect(
            resolvePerformedOnForAthleteRegistration({
                sessionDate: "2026-12-26",
                sessionPerformedOn: "2026-12-26",
                deviceToday: wed,
            })
        ).toBeUndefined();
    });
});

describe("isFutureSessionDate", () => {
    it("detecta fecha planificada posterior a hoy", () => {
        expect(
            isFutureSessionDate("2026-12-30", new Date(2026, 11, 28))
        ).toBe(true);
        expect(
            isFutureSessionDate("2026-12-26", new Date(2026, 11, 28))
        ).toBe(false);
    });
});