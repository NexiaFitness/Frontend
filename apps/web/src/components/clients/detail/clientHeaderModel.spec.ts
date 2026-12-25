/**
 * clientHeaderModel.spec.ts — Meta corta bajo lg; IMC y alta no desaparecen.
 */

import { describe, expect, it } from "vitest";
import { createMockClient } from "@/test-utils/fixtures/clients/clients";
import {
    clientHeaderMetaLine,
    clientHeaderPreferenceSummary,
    clientHeaderPreferences,
} from "./clientHeaderModel";

describe("clientHeaderMetaLine", () => {
    const client = createMockClient({
        edad: 30,
        peso: 80,
        altura: 180,
        imc: 24.7,
        fecha_alta: "2025-01-01",
    });

    it("en compacto deja edad, peso y altura", () => {
        expect(clientHeaderMetaLine(client, undefined, true)).toBe("30 años · 80 kg · 180 cm");
    });

    it("en escritorio conserva IMC y alta", () => {
        const line = clientHeaderMetaLine(client, undefined, false);
        expect(line).toContain("IMC 24.7");
        expect(line).toContain("Alta");
        expect(line).toContain("30 años");
    });
});

describe("clientHeaderPreferences", () => {
    const client = createMockClient({
        imc: 24.7,
        fecha_alta: "2025-01-01",
        objetivo_entrenamiento: "hypertrophy",
        experiencia: "Media",
    });

    it("en compacto mueve IMC y alta a preferencias", () => {
        const labels = clientHeaderPreferences(client, undefined, true).map((row) => row.label);
        expect(labels).toContain("IMC");
        expect(labels).toContain("Alta");
    });

    it("en escritorio no duplica IMC ni alta en preferencias", () => {
        const labels = clientHeaderPreferences(client, undefined, false).map((row) => row.label);
        expect(labels).not.toContain("IMC");
        expect(labels).not.toContain("Alta");
    });

    it("resume objetivo y días para la fila de Resumen", () => {
        const rows = clientHeaderPreferences(
            createMockClient({
                objetivo_entrenamiento: "hypertrophy",
                training_days: ["monday", "thursday", "saturday"],
            }),
            undefined,
            true,
        );
        expect(clientHeaderPreferenceSummary(rows)).toContain("·");
    });
});
