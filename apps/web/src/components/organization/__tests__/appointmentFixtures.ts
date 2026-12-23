/**
 * appointmentFixtures.ts — Una cita futura para los tests de las pantallas de citas.
 * @author Frontend Team
 * @since 9.2.0
 */

import type { FutureAppointment } from "@nexia/shared";

export function appointment(over: Partial<FutureAppointment> = {}): FutureAppointment {
    return {
        kind: "session",
        id: 1,
        client_id: 1,
        client_name: "Lia Costa",
        starts_at: "2026-12-29T10:00:00+01:00",
        ends_at: "2026-12-29T11:00:00+01:00",
        has_time: true,
        place: "Sala 2",
        session_type: "training",
        title: null,
        action: null,
        before: null,
        before_ends: null,
        clash: null,
        ...over,
    };
}

export const CLASH: FutureAppointment["clash"] = {
    starts_at: "2026-12-29T10:30:00+01:00",
    ends_at: "2026-12-29T11:30:00+01:00",
    moves_too: false,
};
