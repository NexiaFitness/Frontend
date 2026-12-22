/**
 * orgStatisticsFixtures.ts — Respuestas de Estadísticas para los tests del portal.
 * Contexto: 48 clientes, registro de altas y bajas desde el 21 dic, dos centros.
 * Notas de mantenimiento: sigue los tipos de @nexia/shared; un campo nuevo entra aquí una vez.
 * @author Frontend Team
 * @since 2026-12-22
 */

import type {
    OrgClientChange,
    OrgCompare,
    OrgCompareRow,
    OrgEvolution,
    OrgPortfolio,
} from "@nexia/shared";

export function clientChange(patch: Partial<OrgClientChange> = {}): OrgClientChange {
    return {
        status: "value",
        at_start: 48,
        at_end: 48,
        net: 0,
        joined: 0,
        resumed: 0,
        assigned: 0,
        gym_in: 0,
        left: 0,
        paused: 0,
        reassigned: 0,
        without_trainer: 0,
        gym_out: 0,
        left_paused: 0,
        ...patch,
    };
}

export const noHistory = clientChange({ status: "no_history", at_start: null, net: null });

export function portfolio(patch: Partial<OrgPortfolio> = {}): OrgPortfolio {
    return {
        range: "28d",
        start: "2026-11-24",
        end: "2026-12-21",
        live: true,
        compares: true,
        history_since: "2026-12-21",
        active_at_start: 0,
        active_at_end: 48,
        paused_at_end: 0,
        client_change: noHistory,
        retention: { retained: null, base: null, status: "no_history", ratio: null, delta_points: "" },
        median_tenure_days: { status: "insufficient", median: null, sample: 0 },
        months: [],
        leave_reasons: [],
        first_session_median_days: { status: "insufficient", median: null, sample: 0 },
        feedback_response_median_hours: { status: "insufficient", median: null, sample: 0 },
        today: {
            inactive_14d: 4,
            joined_without_first_session_7d: 0,
            feedback_unanswered: 0,
            feedback_oldest_hours: null,
        },
        ...patch,
    };
}

export function evolution(patch: Partial<OrgEvolution> = {}): OrgEvolution {
    return {
        range: "28d",
        start: "2026-11-24",
        end: "2026-12-21",
        series_from: null,
        live: true,
        compares: true,
        closed: true,
        compliance_status: "value",
        compliance_completed: 46,
        compliance_due: 78,
        compliance_delta: "no_previous_period",
        satisfaction_average: 2.6,
        satisfaction_count: 14,
        satisfaction_delta: "",
        active_clients: 48,
        joined_count: 0,
        reactivated_count: 0,
        left_count: 0,
        census_complete: false,
        census_delta: "",
        clients: [],
        service_weeks: [],
        service_months: [],
        work_weeks: [],
        ...patch,
    };
}

export function compareRow(patch: Partial<OrgCompareRow> = {}): OrgCompareRow {
    return {
        id: 1,
        name: "Centro Norte",
        archived: false,
        active_clients: 18,
        active_delta: "",
        client_change: clientChange({ at_start: 18, at_end: 18 }),
        compliance_status: "value",
        compliance_completed: 80,
        compliance_due: 100,
        compliance_delta: "",
        satisfaction_average: 4.2,
        satisfaction_count: 6,
        satisfaction_delta: "",
        retention_status: "value",
        retention_retained: 10,
        retention_base: 12,
        retention_delta: "",
        retained_same_trainer: null,
        low_ratings_open_count: 0,
        clients_without_next_session: null,
        compliance_weeks: [],
        sessions_per_client_status: "value",
        sessions_per_client: 4.5,
        sessions_per_client_completed: 81,
        sessions_per_client_base: 18,
        ...patch,
    };
}

export function compareTable(patch: Partial<OrgCompare> = {}): OrgCompare {
    return {
        range: "28d",
        start: "2026-11-24",
        end: "2026-12-21",
        subject: "centers",
        live: true,
        compares: true,
        history_since: "2026-11-01",
        clients_without_trainer: null,
        rows: [compareRow(), compareRow({ id: 2, name: "Centro Sur", active_clients: 14 })],
        ...patch,
    };
}
