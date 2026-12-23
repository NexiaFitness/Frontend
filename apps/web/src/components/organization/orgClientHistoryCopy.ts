/**
 * orgClientHistoryCopy.ts — Etiquetas de hechos de relación (F5).
 */

import type { LeaveReason, OrgClientHistory, OrgClientHistoryEventType } from "@nexia/shared";
import { LEAVE_REASON_OPTIONS, SERVICE_PAUSED_LABEL } from "@/components/clients/clientLeavePresentation";
import type { NexiaTone } from "@/components/ui/tone/tonePresentation";
import { reasonLabel, severityTone } from "./orgSupervisionCopy";

const EVENT_LABELS: Record<OrgClientHistoryEventType, string> = {
    joined: "Alta en la empresa",
    reactivated: "Reactivación",
    left: "Baja",
    gym_changed: "Cambio de centro",
    trainer_changed: "Cambio de entrenador",
    paused: "Pausa del servicio",
    resumed: "Reanudación del servicio",
};

const LEAVE_LABELS = new Map(LEAVE_REASON_OPTIONS.map((item) => [item.value, item.label]));

export function orgClientHistoryEventLabel(type: OrgClientHistoryEventType): string {
    return EVENT_LABELS[type];
}

export function orgClientHistoryEventDetail(event: {
    event_type: OrgClientHistoryEventType;
    left_reason: string | null;
    gym_name: string | null;
    gym_name_from: string | null;
    trainer_name: string | null;
    trainer_name_from: string | null;
}): string {
    switch (event.event_type) {
        case "gym_changed": {
            const from = event.gym_name_from ?? "—";
            const to = event.gym_name ?? "—";
            return `${from} → ${to}`;
        }
        case "reactivated":
            return event.gym_name_from == null ? "" : `${event.gym_name_from} → ${event.gym_name ?? "—"}`;
        case "trainer_changed": {
            const from = event.trainer_name_from ?? "Sin entrenador";
            const to = event.trainer_name ?? "Sin entrenador";
            return `${from} → ${to}`;
        }
        case "left": {
            if (event.left_reason == null) return "";
            const reason = event.left_reason as LeaveReason;
            return LEAVE_LABELS.get(reason) ?? event.left_reason;
        }
        default:
            return "";
    }
}

/** Lo que hay que saber antes de leer nada más. El motivo y su color son los de la lista. */
export function orgClientHistoryStatus(
    history: Pick<OrgClientHistory, "service_status" | "reason">,
): { label: string; tone: NexiaTone } | null {
    if (history.service_status === "left") return { label: "De baja", tone: "neutral" };
    if (history.service_status === "paused") return { label: SERVICE_PAUSED_LABEL, tone: "warning" };
    const { reason } = history;
    return reason == null ? null : { label: reasonLabel(reason.code), tone: severityTone(reason.severity) };
}

export function orgClientHistorySince(since: string | null): string | null {
    return since == null ? null : `desde el ${orgClientHistoryEventDate(since)}`;
}

export function orgClientHistoryEventDate(iso: string, locale: string = "es-ES"): string {
    const day = iso.slice(0, 10);
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
    if (parts == null) return iso;
    const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
    return date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}