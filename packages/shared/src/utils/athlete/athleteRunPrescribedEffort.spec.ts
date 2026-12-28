/**
 * athleteRunPrescribedEffort.spec.ts — B-23 pasos 1-2: no copiar pauta; cabecera con escala.
 */

import { describe, expect, it } from "vitest";
import {
    buildAthleteRunPlannedLabel,
    formatPrescribedEffortHeader,
    parsePrescribedEffortFromPlannedLabel,
    prescribedRirForReferenceQuery,
    prescribedRpeForReferenceQuery,
    resolveRunDefaultEffort,
} from "./athleteRunPrescribedEffort";
import { resolveRunLoggerDefaults } from "./runReferenceUtils";
import { buildAthleteRunReferenceQuery } from "./runReferenceUtils";
import type { AthleteFlatExercise } from "../../offline/athleteSessionTypes";

function flat(plannedLabel: string): AthleteFlatExercise {
    return {
        stepKey: "k1",
        blockExerciseId: 1,
        exerciseId: 2,
        name: "Press",
        blockName: "Fuerza",
        groupKind: "single_set",
        setLabel: "S1",
        setIndex: 1,
        totalSetsInSlot: 1,
        plannedLabel,
        plannedWeight: null,
        plannedDurationSeconds: null,
        inputMode: "weight_reps",
        defaultWeight: 0,
        defaultReps: 10,
        restSeconds: 90,
        defaultRpe: 75,
        videoUrl: null,
        loggedSets: 0,
    };
}

describe("resolveRunDefaultEffort", () => {
    it("no copia la pauta: solo el esfuerzo ya guardado", () => {
        expect(resolveRunDefaultEffort(null)).toBeNull();
        expect(resolveRunDefaultEffort(8)).toBe(8);
    });
});

describe("planned label y cabecera", () => {
    it("75 % RM se lee como carga, no como RPE", () => {
        const label = buildAthleteRunPlannedLabel({
            label: "S1",
            plannedReps: "10",
            effortCharacter: "pct_rm",
            effortValue: 75,
        });
        expect(label).toContain("75% RM");
        expect(label).not.toContain("RPE");
        const parsed = parsePrescribedEffortFromPlannedLabel(label);
        expect(formatPrescribedEffortHeader(parsed.character, parsed.value)).toBe(
            "75 % del máximo"
        );
    });

    it("RIR 2 y RPE 8 y pérdida de velocidad tienen etiqueta propia", () => {
        expect(formatPrescribedEffortHeader("rir", 2)).toBe("deja 2 en reserva");
        expect(formatPrescribedEffortHeader("rir", 0)).toBe("no dejes ninguna en reserva");
        expect(formatPrescribedEffortHeader("rpe", 8)).toBe("esfuerzo objetivo 8");
        expect(formatPrescribedEffortHeader("velocity_loss", 20)).toBe(
            "pérdida de velocidad 20 %"
        );
        expect(
            buildAthleteRunPlannedLabel({
                effortCharacter: "velocity_loss",
                effortValue: 20,
            })
        ).toContain("Pérdida vel. 20%");
    });
});

describe("GET reference no manda 75 como RPE", () => {
    it("75 % RM no viaja en prescribed_rpe", () => {
        const query = buildAthleteRunReferenceQuery(1, flat("S1 · 10 reps · 75% RM"));
        expect(query.prescribed_rpe).toBeUndefined();
        expect(query.prescribed_rir).toBeUndefined();
    });

    it("RIR 2 viaja en prescribed_rir", () => {
        const query = buildAthleteRunReferenceQuery(1, flat("S1 · 10 reps · RIR 2"));
        expect(query.prescribed_rir).toBe(2);
        expect(query.prescribed_rpe).toBeUndefined();
    });

    it("RPE 8 viaja en prescribed_rpe", () => {
        const query = buildAthleteRunReferenceQuery(1, flat("S1 · 10 reps · RPE 8"));
        expect(query.prescribed_rpe).toBe(8);
    });
});

describe("logger defaults", () => {
    it("el campo de esfuerzo empieza vacío aunque haya pauta o serie anterior", () => {
        const defaults = resolveRunLoggerDefaults({
            setIndex: 2,
            prescribedReps: 10,
            prescribedRpe: 8,
            plannedWeight: null,
            defaultWeight: 40,
            reference: {
                source: "previous",
                weight_kg: 40,
                reps: 10,
                rpe: 9,
                rounds_completed: null,
                total_seconds: null,
                performed_at: null,
                session_date_label: null,
            },
        });
        expect(defaults.rpe).toBeNull();
        expect(defaults.weight).toBe(40);
        expect(defaults.reps).toBe(10);
    });
});

describe("query helpers", () => {
    it("solo RPE 1-10 y RIR 0-9 salen en el query", () => {
        expect(prescribedRpeForReferenceQuery("pct_rm", 75)).toBeUndefined();
        expect(prescribedRpeForReferenceQuery("rpe", 8)).toBe(8);
        expect(prescribedRirForReferenceQuery("rir", 2)).toBe(2);
    });
});
