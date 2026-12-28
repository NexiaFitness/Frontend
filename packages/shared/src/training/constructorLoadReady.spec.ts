/**
 * constructorLoadReady.spec.ts — El constructor no calcula series con el 5 de arranque.
 */

import { describe, expect, it } from "vitest";
import { constructorLoadReady } from "./constructorLoadReady";

const base = {
    loadLoading: false,
    loadTouched: false,
    formVolume: 5,
    formIntensity: 5,
    prefillVolume: 7,
    prefillIntensity: 4,
};

describe("constructorLoadReady", () => {
    it("espera mientras carga el bloque aunque el formulario ya diga 5", () => {
        expect(constructorLoadReady({ ...base, loadLoading: true, prefillVolume: 5, prefillIntensity: 5 })).toBe(false);
    });

    it("no da por buena la cifra de arranque si el bloque pide otro nivel", () => {
        expect(constructorLoadReady(base)).toBe(false);
    });

    it("calcula cuando el formulario ya tiene el nivel del bloque", () => {
        expect(constructorLoadReady({ ...base, formVolume: 7, formIntensity: 4 })).toBe(true);
    });

    it("si el entrenador ha movido la carga, no espera al bloque", () => {
        expect(constructorLoadReady({ ...base, loadTouched: true, loadLoading: true })).toBe(true);
    });

    it("en edición usa la carga guardada aunque no sea la del bloque", () => {
        expect(
            constructorLoadReady({
                ...base,
                formVolume: 6,
                formIntensity: 6,
                savedVolume: 6,
                savedIntensity: 6,
            }),
        ).toBe(true);
    });

    it("al editar, mientras la sesión no ha llegado al formulario, no calcula", () => {
        expect(constructorLoadReady({ ...base, sessionPending: true, formVolume: 7, formIntensity: 4 })).toBe(false);
    });

    it("si al volver a la fecha el formulario sigue con la carga del otro día, espera", () => {
        expect(
            constructorLoadReady({
                ...base,
                formVolume: 4,
                formIntensity: 8,
                savedVolume: 7,
                savedIntensity: 4,
            }),
        ).toBe(false);
    });

    it("si la sesión guardó solo el volumen, el 5 del campo vacío cuenta como foto", () => {
        expect(
            constructorLoadReady({
                ...base,
                formVolume: 6,
                formIntensity: 5,
                savedVolume: 6,
                savedIntensity: 5,
            }),
        ).toBe(true);
    });
});
