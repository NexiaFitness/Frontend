/**
 * athleteRunProgressSteps.spec.ts — Regresión findFirstPendingStepIndex / resolución.
 */

import { describe, expect, it } from "vitest";
import type { AthleteRunProgress } from "../../types/athleteRunProgress";
import type { AthleteRunStep } from "./buildAthleteRunSteps";
import {
    canPersistRunStepAfterLocalComplete,
    collectProgressKeysForRunStep,
    findFirstPendingStepIndex,
    isRunStepSavedForUi,
    isRunStepResolved,
    runSessionProgressPercent,
    shouldOfferContinueAthleteRun,
    releasePersistedRunStepTouch,
    shouldSkipRunStepPersist,
    touchRunStepKeysForPersist,
} from "./athleteRunProgressSteps";

function singleStep(stepKey: string): AthleteRunStep {
    return {
        stepKey,
        kind: "single_set",
        groupKind: "straight",
        blockId: 1,
        blockName: "Fuerza",
        groupId: "g1",
        badgeLabel: "S1",
        roundIndex: 1,
        roundTotal: 1,
        slotLabel: "S1",
        exerciseId: 11,
        exerciseName: "Press",
        setLabel: "S1",
        setIndex: 1,
        instruction: "",
        plannedLabel: "8",
        restAfterSeconds: null,
        inputMode: "weight_reps",
        blockExerciseId: 1,
        plannedWeight: 40,
        defaultWeight: 40,
        defaultReps: 8,
        defaultRpe: null,
        loggedSets: 0,
        totalSetsInSlot: 1,
        timeCapMinutes: null,
        intervalSeconds: null,
        plannedDurationSeconds: null,
    };
}

function groupRoundStep(
    groupKind: "superset" | "giant_set" | "dropset",
    roundKey: string,
    slotKeys: string[]
): AthleteRunStep {
    return {
        ...singleStep(roundKey),
        kind: "group_round",
        groupKind,
        slots: slotKeys.map((stepKey, index) => ({
            stepKey,
            slotLabel: groupKind === "dropset" ? (index === 0 ? "MAIN" : `DROP ${index}`) : `A${index + 1}`,
            exerciseId: 11 + index,
            exerciseName: "Press",
            setLabel: groupKind === "dropset" ? (index === 0 ? "MAIN" : `DROP ${index}`) : "R1",
            plannedLabel: "8",
            blockExerciseId: index + 1,
            inputMode: "weight_reps",
            defaultWeight: 0,
            defaultReps: 8,
            defaultRpe: null,
            loggedSets: 0,
        })),
    };
}

function progressPartial(blockId: number, registered: string[], pending: string[]): AthleteRunProgress {
    return {
        training_session_id: 1,
        pending_count: pending.length,
        first_pending_step_key: pending[0] ?? null,
        steps: registered.map((step_key) => ({
            step_key,
            status: "registered" as const,
            kind: "execution" as const,
            session_block_id: blockId,
            block_exercise_id: 1,
            exercise_id: 11,
            group_id: "g",
            weight_kg: 50,
            reps: 8,
            rpe: null,
            duration_seconds: null,
            rounds_completed: null,
            partial_reps: null,
            completed_as_planned: null,
            failure_reason: null,
            timed_mode: null,
            total_seconds: null,
            emom_completed_count: null,
            emom_failed_count: null,
            detail: null,
        })),
        blocks: [
            {
                session_block_id: blockId,
                set_type: "single_set",
                status: "pending",
                expected_step_keys: [...registered, ...pending],
                registered_step_keys: registered,
                not_performed_step_keys: [],
                pending_step_keys: pending,
            },
        ],
    };
}

describe("findFirstPendingStepIndex", () => {
    it("devuelve 0 si no hay progress", () => {
        expect(findFirstPendingStepIndex([singleStep("a"), singleStep("b")], null)).toBe(0);
    });

    it("salta paso 0 resuelto y apunta al pendiente (E4 orden B)", () => {
        const steps = [
            singleStep("block-194-single-0-r1-S1-S1-1"),
            singleStep("block-195-dropset-r1-A1-MAIN-1"),
        ];
        const p = progressPartial(194, ["block-194-single-0-r1-S1-S1-1"], ["block-195-dropset-r1-A1-MAIN-1"]);
        expect(findFirstPendingStepIndex(steps, p)).toBe(1);
    });

    it("not_performed cuenta como resuelto", () => {
        const key = "block-190-single-0-r2-S3-S2-2";
        const p: AthleteRunProgress = {
            training_session_id: 1,
            pending_count: 0,
            first_pending_step_key: null,
            steps: [
                {
                    step_key: key,
                    status: "not_performed",
                    kind: "execution",
                    session_block_id: 190,
                    block_exercise_id: 1,
                    exercise_id: 11,
                    group_id: "g",
                    weight_kg: null,
                    reps: null,
                    rpe: null,
                    duration_seconds: null,
                    rounds_completed: null,
                    partial_reps: null,
                    completed_as_planned: null,
                    failure_reason: "not_performed",
                    timed_mode: null,
                    total_seconds: null,
                    emom_completed_count: null,
                    emom_failed_count: null,
                    detail: null,
                },
            ],
            blocks: [],
        };
        expect(isRunStepResolved(singleStep(key), p)).toBe(true);
    });

    it("length si todos resueltos", () => {
        const k = "block-194-single-0-r1-S1-S1-1";
        const steps = [singleStep(k)];
        const p = progressPartial(194, [k], []);
        p.blocks[0].status = "registered";
        expect(findFirstPendingStepIndex(steps, p)).toBe(1);
    });
});

describe("runSessionProgressPercent", () => {
    it("el único paso sin guardar no llena la barra", () => {
        expect(runSessionProgressPercent(0, 1, false)).toBe(0);
    });

    it("el único paso guardado llena la barra", () => {
        expect(runSessionProgressPercent(0, 1, true)).toBe(100);
    });

    it("cuenta solo los pasos anteriores si el actual sigue abierto", () => {
        expect(runSessionProgressPercent(2, 5, false)).toBe(40);
        expect(runSessionProgressPercent(2, 5, true)).toBe(60);
    });
});

describe("shouldOfferContinueAthleteRun", () => {
    const key = "block-194-single-0-r1-S1-S1-1";

    it("no ofrece continuar si aún no hay ningún paso resuelto", () => {
        const steps = [singleStep(key)];
        const p = progressPartial(194, [], [key]);
        expect(shouldOfferContinueAthleteRun(steps, p)).toBe(false);
    });

    it("ofrece continuar si hay un paso registrado y otro pendiente", () => {
        const steps = [singleStep("a"), singleStep("b")];
        const p = progressPartial(194, ["a"], ["b"]);
        expect(shouldOfferContinueAthleteRun(steps, p)).toBe(true);
    });

    it("ofrece continuar si todos los pasos están resueltos y falta cerrar", () => {
        const steps = [singleStep(key)];
        const p = progressPartial(194, [key], []);
        p.blocks[0].status = "registered";
        expect(shouldOfferContinueAthleteRun(steps, p)).toBe(true);
    });
});

describe("isRunStepResolved — rondas de grupo", () => {
    const cases: Array<{
        groupKind: "superset" | "giant_set" | "dropset";
        roundKey: string;
        slots: string[];
    }> = [
        {
            groupKind: "superset",
            roundKey: "block-1387-superset-1-round-1",
            slots: [
                "block-1387-superset-1-r1-A1-R1-1",
                "block-1387-superset-1-r1-A2-R1-1",
            ],
        },
        {
            groupKind: "giant_set",
            roundKey: "block-1400-giant_set-1-round-1",
            slots: [
                "block-1400-giant_set-1-r1-A1-R1-1",
                "block-1400-giant_set-1-r1-A2-R1-1",
                "block-1400-giant_set-1-r1-A3-R1-1",
            ],
        },
        {
            groupKind: "dropset",
            roundKey: "block-1401-dropset-round-1",
            slots: [
                "block-1401-dropset-r1-A1-MAIN-1",
                "block-1401-dropset-r1-A1-DROP 1-2",
            ],
        },
    ];

    it.each(cases)(
        "$groupKind: la ronda está resuelta si el servidor tiene los huecos, aunque no exista la clave UI -round-n",
        ({ groupKind, roundKey, slots }) => {
            const step = groupRoundStep(groupKind, roundKey, slots);
            const progress = progressPartial(1, slots, ["block-next"]);
            expect(progress.steps.some((row) => row.step_key === roundKey)).toBe(false);
            expect(isRunStepResolved(step, progress)).toBe(true);
        }
    );

    it.each(cases)(
        "$groupKind: un hueco pendiente deja la ronda sin resolver",
        ({ groupKind, roundKey, slots }) => {
            const step = groupRoundStep(groupKind, roundKey, slots);
            const progress = progressPartial(1, slots.slice(0, -1), [slots[slots.length - 1]]);
            expect(isRunStepResolved(step, progress)).toBe(false);
        }
    );

    it("un bloque cronometrado se resuelve con la clave de catálogo, no con los huecos", () => {
        const step = singleStep("block-1388-amrap-timed-1");
        step.kind = "timed_block";
        step.groupKind = "amrap";
        step.slots = [
            {
                stepKey: "block-1388-amrap-r1-1-1-1",
                slotLabel: "A1",
                exerciseId: 11,
                exerciseName: "Press",
                setLabel: "R1",
                plannedLabel: "8",
                blockExerciseId: 1,
                inputMode: "weight_reps",
                defaultWeight: 0,
                defaultReps: 8,
                defaultRpe: null,
                loggedSets: 0,
            },
        ];
        const progress = progressPartial(1388, ["block-1388-amrap-timed-1"], []);
        expect(isRunStepResolved(step, progress)).toBe(true);
    });

    it("tras una superserie guardada, el retome apunta al paso siguiente", () => {
        const round = groupRoundStep("superset", "block-1387-superset-1-round-1", [
            "block-1387-superset-1-r1-A1-R1-1",
            "block-1387-superset-1-r1-A2-R1-1",
        ]);
        const next = singleStep("block-1388-amrap-timed-1");
        next.kind = "timed_block";
        next.groupKind = "amrap";
        const progress = progressPartial(
            1387,
            [
                "block-1387-superset-1-r1-A1-R1-1",
                "block-1387-superset-1-r1-A2-R1-1",
            ],
            ["block-1388-amrap-timed-1"]
        );
        expect(findFirstPendingStepIndex([round, next], progress)).toBe(1);
        expect(shouldOfferContinueAthleteRun([round, next], progress)).toBe(true);
        expect(shouldSkipRunStepPersist(round, progress, new Set())).toBe(true);
    });
});

describe("collectProgressKeysForRunStep", () => {
    it("incluye slots de group_round", () => {
        const step: AthleteRunStep = {
            ...singleStep("round-1"),
            kind: "group_round",
            groupKind: "dropset",
            slots: [
                {
                    stepKey: "slot-main",
                    slotLabel: "A1",
                    exerciseId: 1,
                    exerciseName: "X",
                    setLabel: "MAIN",
                    plannedLabel: "8",
                    blockExerciseId: 1,
                    inputMode: "weight_reps",
                    defaultWeight: 0,
                    defaultReps: 8,
                    defaultRpe: null,
                    loggedSets: 0,
                },
            ],
        };
        expect(collectProgressKeysForRunStep(step)).toContain("slot-main");
    });
});

describe("shouldSkipRunStepPersist (M9)", () => {
    it("no re-POST si registered en BE y sin tocar", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        const p = progressPartial(194, [step.stepKey], []);
        expect(shouldSkipRunStepPersist(step, p, new Set())).toBe(true);
        expect(shouldSkipRunStepPersist(step, p, new Set([step.stepKey]))).toBe(false);
    });
});

describe("B2 — persistencia tras edición en mismo paso", () => {
    it("canPersistRunStepAfterLocalComplete permite re-POST tras tocar reps", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        const completed = new Set([step.stepKey]);
        const touched = new Set<string>();
        expect(
            canPersistRunStepAfterLocalComplete(
                step.stepKey,
                step,
                completed,
                touched
            )
        ).toBe(false);
        touchRunStepKeysForPersist(touched, step);
        expect(
            canPersistRunStepAfterLocalComplete(
                step.stepKey,
                step,
                completed,
                touched
            )
        ).toBe(true);
    });

    it("isRunStepSavedForUi oculta acciones hasta editar de nuevo", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        const saved = new Set([step.stepKey]);
        const touched = new Set<string>();
        const progress = progressPartial(194, [step.stepKey], []);
        expect(
            isRunStepSavedForUi(step, step.stepKey, saved, progress, touched)
        ).toBe(true);
        touchRunStepKeysForPersist(touched, step);
        expect(
            isRunStepSavedForUi(step, step.stepKey, saved, progress, touched)
        ).toBe(false);
    });

    it("tras persistir, peso, reps o RPE dejan de ocultar el paso guardado", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        const saved = new Set([step.stepKey]);
        const progress = progressPartial(194, [step.stepKey], []);
        const touched = new Set<string>();
        touchRunStepKeysForPersist(touched, step);
        touched.add(step.stepKey);
        releasePersistedRunStepTouch(touched, step);
        expect(
            isRunStepSavedForUi(step, step.stepKey, saved, progress, touched)
        ).toBe(true);
        expect(touched.size).toBe(0);
    });

    it("un paso guardado en local no cuenta como pendiente aunque el servidor aún no lo tenga", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        const saved = new Set([step.stepKey]);
        const progress = progressPartial(194, [], [step.stepKey]);
        expect(isRunStepSavedForUi(step, step.stepKey, saved, progress, new Set())).toBe(
            true
        );
        expect(progress.pending_count).toBe(1);
    });
});

describe("touchRunStepKeysForPersist (M9 edición guiado)", () => {
    it("reps: marca claves y permite re-POST tras cambio solo repeticiones", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        const p = progressPartial(194, [step.stepKey], []);
        const touched = new Set<string>();
        expect(shouldSkipRunStepPersist(step, p, touched)).toBe(true);
        touchRunStepKeysForPersist(touched, step);
        expect(shouldSkipRunStepPersist(step, p, touched)).toBe(false);
    });

    it("RPE: misma semántica que reps (paso single_set)", () => {
        const step = singleStep("block-194-single-0-r1-S1-S1-1");
        step.defaultRpe = 8;
        const p = progressPartial(194, [step.stepKey], []);
        const touched = new Set<string>();
        touchRunStepKeysForPersist(touched, step);
        expect(shouldSkipRunStepPersist(step, p, touched)).toBe(false);
    });

    it("tiempo (for_time): marca paso timed_block para re-persistir total", () => {
        const step: AthleteRunStep = {
            ...singleStep("block-195-timed-for_time-block"),
            kind: "timed_block",
            groupKind: "for_time",
            forTimeRounds: [{ roundIndex: 1, roundTotal: 4, slots: [] }],
        };
        const p = progressPartial(195, [step.stepKey], []);
        const touched = new Set<string>();
        expect(shouldSkipRunStepPersist(step, p, touched)).toBe(true);
        touchRunStepKeysForPersist(touched, step);
        expect(shouldSkipRunStepPersist(step, p, touched)).toBe(false);
    });
});
