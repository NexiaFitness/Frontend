/**
 * sessionPlannedLoadPrefill.spec.ts — D-BLQ-3: relleno de sliders al cambiar la fecha.
 *
 * @author Frontend Team
 * @since v9.3.0
 */

import { describe, expect, it } from "vitest";

import {
    shouldReapplyPlannedLoadPrefill,
    shouldRestoreSavedPlannedLoad,
} from "./sessionPlannedLoadPrefill";

describe("shouldReapplyPlannedLoadPrefill", () => {
    it("misma fecha: conserva la foto fija", () => {
        expect(shouldReapplyPlannedLoadPrefill(false, "2026-03-09", "2026-03-09")).toBe(false);
    });

    it("fecha cambiada y sliders sin tocar: se rellenan de nuevo", () => {
        expect(shouldReapplyPlannedLoadPrefill(false, "2026-03-09", "2026-03-16")).toBe(true);
    });

    it("fecha cambiada pero el entrenador tocó los sliders: no se pisan", () => {
        expect(shouldReapplyPlannedLoadPrefill(true, "2026-03-09", "2026-03-16")).toBe(false);
    });

    it("sesión aún sin cargar (sin fecha original): no se rellena", () => {
        expect(shouldReapplyPlannedLoadPrefill(false, null, "2026-03-16")).toBe(false);
    });
});

describe("shouldRestoreSavedPlannedLoad", () => {
    it("al volver a la fecha original, repone la foto guardada", () => {
        expect(shouldRestoreSavedPlannedLoad(false, "2026-03-09", "2026-03-09", true)).toBe(true);
    });

    it("en otra fecha no repone lo guardado: toca la carga de ese día", () => {
        expect(shouldRestoreSavedPlannedLoad(false, "2026-03-09", "2026-03-16", true)).toBe(false);
    });

    it("si el entrenador tocó la carga, no pisa lo que dejó", () => {
        expect(shouldRestoreSavedPlannedLoad(true, "2026-03-09", "2026-03-09", true)).toBe(false);
    });

    it("sin carga guardada no hay foto que reponer", () => {
        expect(shouldRestoreSavedPlannedLoad(false, "2026-03-09", "2026-03-09", false)).toBe(false);
    });
});
