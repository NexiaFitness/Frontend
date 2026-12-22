/**
 * orgClientsColumns.tsx — Columnas de la lista de clientes de la empresa.
 * Contexto: fuera de OrgClientsView. Al elegir clientes, el nombre lleva una casilla.
 * Notas de mantenimiento: la columna Centro solo entra si quien mira ve más de uno.
 * @author Frontend Team
 * @since 9.1.0
 */

import type { SupervisionQueueItem, SupervisionRosterRow } from "@nexia/shared";
import { SERVICE_PAUSED_LABEL } from "@/components/clients/clientLeavePresentation";
import { Badge } from "@/components/ui/Badge";
import type { NexiaDataTableColumn } from "@/components/ui/table";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import type { OrgClientPick } from "@/hooks/organization/useOrgClientPick";
import { ORG_COMPARE_PICK, ORG_COMPARE_PICK_INPUT } from "./orgComparePresentation";
import {
    ORG_CELL_EMPTY,
    ORG_COLUMN_ADHERENCE,
    ORG_COLUMN_LAST_NAME,
    ORG_COLUMN_LAST_SESSION,
    ORG_COLUMN_NAME,
    ORG_COLUMN_NEXT_SESSION,
    ORG_COLUMN_SITE,
    ORG_COLUMN_STATUS,
    ORG_COLUMN_TRAINER,
    ORG_NO_SITE,
    ORG_STATUS_INACTIVE,
    ORG_STATUS_OK,
} from "./organizationPortalPresentation";
import {
    adherenceLabel,
    lastSessionLabel,
    nextSessionLabel,
    personLabel,
    reasonLabel,
    severityTone,
} from "./orgSupervisionCopy";

interface OrgClientsColumnsArg {
    attention: Map<number, SupervisionQueueItem>;
    gyms: { id: number; name: string }[];
    showSite: boolean;
    today: Date;
    pick: OrgClientPick | null;
}

export function orgClientsColumns({
    attention,
    gyms,
    showSite,
    today,
    pick,
}: OrgClientsColumnsArg): NexiaDataTableColumn<SupervisionRosterRow>[] {
    const base: NexiaDataTableColumn<SupervisionRosterRow>[] = [
        {
            id: "nombre",
            header: ORG_COLUMN_NAME,
            priority: 1,
            sortable: true,
            cell: (client) => (pick?.picking ? pickCell(client, pick) : client.nombre),
        },
        {
            id: "apellidos",
            header: ORG_COLUMN_LAST_NAME,
            priority: 1,
            sortable: true,
            cell: (client) => client.apellidos,
        },
        {
            id: "trainer",
            header: ORG_COLUMN_TRAINER,
            priority: 1,
            cell: (client) =>
                client.trainer_id == null ? (
                    <span className="text-muted-foreground">{ORG_CELL_EMPTY}</span>
                ) : (
                    personLabel(client.trainer_nombre ?? "", client.trainer_apellidos ?? "")
                ),
        },
        {
            id: "status",
            header: ORG_COLUMN_STATUS,
            priority: 1,
            cell: (client) => statusCell(client, attention),
        },
        {
            id: "adherence",
            header: ORG_COLUMN_ADHERENCE,
            priority: 2,
            sortable: true,
            cell: (client) =>
                adherenceLabel(
                    client.adherence_status,
                    client.adherence_completed,
                    client.adherence_due,
                    client.adherence_ratio,
                ),
        },
        {
            id: "last",
            header: ORG_COLUMN_LAST_SESSION,
            priority: 2,
            sortable: true,
            cell: (client) => lastSessionLabel(client.last_completed_on, today),
        },
        {
            id: "next",
            header: ORG_COLUMN_NEXT_SESSION,
            priority: 3,
            sortable: true,
            cell: (client) => nextSessionLabel(client.next_session_on, today),
        },
    ];
    if (!showSite) return base;
    return [
        ...base,
        {
            id: "site",
            header: ORG_COLUMN_SITE,
            priority: 3,
            cell: (client) =>
                client.home_gym_name ?? gyms.find((gym) => gym.id === client.home_gym_id)?.name ?? ORG_NO_SITE,
        },
    ];
}

function pickCell(client: SupervisionRosterRow, pick: OrgClientPick) {
    return (
        <label className={ORG_COMPARE_PICK}>
            <input
                type="checkbox"
                className={ORG_COMPARE_PICK_INPUT}
                aria-label={personLabel(client.nombre, client.apellidos)}
                checked={pick.picked.has(client.client_id)}
                onChange={() => pick.toggle(client.client_id)}
            />
            {client.nombre}
        </label>
    );
}

function statusCell(client: SupervisionRosterRow, attention: Map<number, SupervisionQueueItem>) {
    const item = attention.get(client.client_id);
    if (item != null) {
        return <Badge variant={NEXIA_TONE_BADGE_VARIANT[severityTone(item.severity)]}>{reasonLabel(item.code)}</Badge>;
    }
    if (!client.is_active) return ORG_STATUS_INACTIVE;
    if (client.service_status === "paused") {
        return <Badge variant={NEXIA_TONE_BADGE_VARIANT.neutral}>{SERVICE_PAUSED_LABEL}</Badge>;
    }
    return ORG_STATUS_OK;
}
