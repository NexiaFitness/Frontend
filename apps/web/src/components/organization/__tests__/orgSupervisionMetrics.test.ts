/**
 * orgSupervisionMetrics.test.ts — Tonos PD-DIR-01 compartidos (Inicio, centros, tabla).
 */

import { describe, expect, it } from "vitest";
import type { SupervisionQueueItem, SupervisionTrainer } from "@nexia/shared";
import {
    complianceTone,
    homeQueueColumnIds,
    homeQueueShowsCenter,
    queueFactLabel,
    queueTrainer,
    queueViewerTrainerId,
    supervisionAttentionFigure,
    supervisionAttentionTone,
    supervisionComplianceFigure,
} from "../orgSupervisionCopy";

describe("supervisionAttentionTone", () => {
    it("0 atención = success", () => {
        expect(supervisionAttentionTone(0, false)).toBe("success");
        expect(supervisionAttentionTone(0, true)).toBe("success");
    });

    it("con urgente = destructive, si no = warning", () => {
        expect(supervisionAttentionTone(2, true)).toBe("destructive");
        expect(supervisionAttentionTone(2, false)).toBe("warning");
    });
});

describe("supervisionComplianceFigure", () => {
    it("usa bandas 50 % y 80 %", () => {
        expect(complianceTone(0.79)).toBe("warning");
        expect(complianceTone(0.8)).toBe("success");
        expect(
            supervisionComplianceFigure({
                compliance_status: "value",
                compliance_ratio: 0.85,
                compliance_completed: 17,
                compliance_due: 20,
            }).tone,
        ).toBe("success");
    });

    it("sin datos = neutro", () => {
        expect(
            supervisionComplianceFigure({
                compliance_status: "insufficient",
                compliance_ratio: null,
                compliance_completed: 0,
                compliance_due: 2,
            }).tone,
        ).toBe("neutral");
    });
});

function queueItem(partial: Partial<SupervisionQueueItem> = {}): SupervisionQueueItem {
    return {
        client_id: 1,
        nombre: "Ana",
        apellidos: "García",
        code: "NO_PRIMARY",
        severity: "urgent",
        since: null,
        trainer_id: null,
        trainer_nombre: null,
        trainer_apellidos: null,
        home_gym_id: null,
        home_gym_name: null,
        adherence_completed: null,
        adherence_due: null,
        open_rating: null,
        ...partial,
    };
}

const trainer = {
    trainer_id: 9,
    user_id: 90,
    nombre: "Rita",
    apellidos: "Gómez",
    role: "trainer",
    access_all_gyms: false,
    gym_ids: [1],
    active_clients: 2,
    upcoming_sessions_7d: 1,
    clients_without_next_session: 0,
    last_trainer_response_at: null,
} satisfies SupervisionTrainer;

describe("home queue columns", () => {
    const today = new Date(2026, 11, 11);

    it("enseña el centro solo en el inicio de una empresa con varios", () => {
        expect(homeQueueShowsCenter(false, 2)).toBe(true);
        expect(homeQueueShowsCenter(true, 2)).toBe(false);
        expect(homeQueueShowsCenter(false, 1)).toBe(false);
        expect(homeQueueColumnIds(true)).toEqual(["client", "reason", "trainer", "center"]);
        expect(homeQueueColumnIds(false)).toEqual(["client", "reason", "trainer"]);
    });

    it("dice Tú cuando el responsable es quien mira, y Sin asignar si no hay", () => {
        expect(queueViewerTrainerId([trainer], 90)).toBe(9);
        expect(queueViewerTrainerId([trainer], null)).toBeNull();
        expect(queueTrainer(queueItem(), 9)).toEqual({ label: "Sin asignar", kind: "unassigned" });
        expect(
            queueTrainer(
                queueItem({ trainer_id: 9, trainer_nombre: "Rita", trainer_apellidos: "Gómez" }),
                9,
            ),
        ).toEqual({ label: "Tú", kind: "self" });
        expect(
            queueTrainer(
                queueItem({ trainer_id: 9, trainer_nombre: "Rita", trainer_apellidos: "Gómez" }),
                null,
            ).label,
        ).toBe("Rita Gómez");
    });

    it("pone el hecho del motivo elegido junto al chip", () => {
        expect(queueFactLabel(queueItem(), today)).toBeNull();
        expect(
            queueFactLabel(
                queueItem({ code: "NO_UPCOMING_SESSIONS", severity: "attention", since: "2026-12-03" }),
                today,
            ),
        ).toBe("Desde hace 8 días");
        expect(
            queueFactLabel(
                queueItem({
                    code: "LOW_ADHERENCE",
                    severity: "urgent",
                    adherence_completed: 3,
                    adherence_due: 8,
                }),
                today,
            ),
        ).toBe("3 de 8");
        expect(
            queueFactLabel(
                queueItem({
                    code: "LOW_RATING",
                    severity: "attention",
                    since: "2026-12-07",
                    open_rating: 2,
                }),
                today,
            ),
        ).toBe("2 · Desde hace 4 días");
    });
});

describe("supervisionAttentionFigure", () => {
    it("expone valor y tono", () => {
        expect(supervisionAttentionFigure(1, false)).toEqual({ value: "1", tone: "warning" });
    });
});