/**
 * sessionFeedbackInvalidationTags.spec.ts — la lista FEEDBACK-${clientId} debe invalidarse.
 */

import { describe, expect, it } from "vitest";
import {
    getCreateSessionFeedbackInvalidationTags,
    getUpdateFeedbackTrainerResponseInvalidationTags,
} from "./sessionFeedbackInvalidationTags";

describe("getCreateSessionFeedbackInvalidationTags", () => {
    it("invalida el informe y la lista de feedback del cliente", () => {
        expect(getCreateSessionFeedbackInvalidationTags(8817, 391)).toEqual([
            { type: "TrainingSession", id: 8817 },
            { type: "TrainingSession", id: "REPORT_8817" },
            { type: "Client", id: 391 },
            { type: "Client", id: "SESSIONS-391" },
            { type: "Client", id: "FEEDBACK" },
            { type: "Client", id: "FEEDBACK-391" },
            { type: "InboxNotification", id: "LIST" },
            { type: "InboxNotification", id: "COUNT" },
            { type: "AthleteWeeklySummary", id: "CURRENT" },
        ]);
    });
});

describe("getUpdateFeedbackTrainerResponseInvalidationTags", () => {
    it("invalida la lista de feedback del cliente", () => {
        expect(getUpdateFeedbackTrainerResponseInvalidationTags(391)).toContainEqual({
            type: "Client",
            id: "FEEDBACK-391",
        });
    });
});
