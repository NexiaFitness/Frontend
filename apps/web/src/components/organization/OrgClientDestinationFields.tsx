/**
 * OrgClientDestinationFields.tsx — Elegir quién se queda con los clientes, y qué pasa con sus citas.
 * Contexto: mismo cuerpo en «Quitar de la empresa» y «Dejar de entrenar».
 * Notas de mantenimiento: el estado está en useClientDestination. Dejarlos sin entrenador avisa de
 * las citas que quedan por delante, pero no bloquea: un encargado las ve y las cancela.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { Alert } from "@/components/ui/feedback";
import { Checkbox, NexiaSearchPicker } from "@/components/ui/forms";
import type { ClientDestination } from "@/hooks/organization/useClientDestination";
import { AppointmentHandoverBlock } from "./AppointmentHandoverBlock";
import { APPOINTMENTS_FAILED, releasedBody, releasedTitle, type HandoverPurpose } from "./appointmentHandoverCopy";
import {
    ORG_PORTAL_META,
    ORG_REMOVE_DESTINATION,
    ORG_REMOVE_RELEASE,
    ORG_RESPONSIBLE_CHOSEN,
    ORG_RESPONSIBLE_EMPTY,
    ORG_RESPONSIBLE_PICK,
    ORG_RESPONSIBLE_SEARCH,
} from "./organizationPortalPresentation";

interface OrgClientDestinationFieldsProps {
    destination: ClientDestination;
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    purpose: HandoverPurpose;
    disabled: boolean;
}

export const OrgClientDestinationFields: React.FC<OrgClientDestinationFieldsProps> = ({
    destination,
    options,
    unavailable,
    purpose,
    disabled,
}) => {
    const { release, ahead, clientCount } = destination;
    return (
        <>
            <Checkbox
                label={ORG_REMOVE_RELEASE}
                checked={release}
                disabled={disabled}
                onChange={(event) => destination.chooseRelease(event.target.checked)}
            />
            {release ? (
                ahead.items.length > 0 ? (
                    <Alert
                        variant="warning"
                        compact
                        title={releasedTitle(ahead.items.length, clientCount)}
                        description={releasedBody(ahead.items.length, clientCount)}
                    />
                ) : ahead.failed ? (
                    <Alert variant="warning" compact title={APPOINTMENTS_FAILED} />
                ) : null
            ) : (
                <>
                    <div className="flex flex-col gap-2">
                        <p className="text-sm font-medium text-foreground">{ORG_RESPONSIBLE_CHOSEN}</p>
                        <p
                            className={destination.missing ? "text-sm text-destructive" : ORG_PORTAL_META}
                            role={destination.missing ? "alert" : undefined}
                        >
                            {destination.trainerName ?? ORG_REMOVE_DESTINATION}
                        </p>
                        <NexiaSearchPicker
                            title={ORG_RESPONSIBLE_PICK}
                            options={options}
                            unavailable={unavailable}
                            onSelect={destination.chooseTrainer}
                            searchPlaceholder={ORG_RESPONSIBLE_SEARCH}
                            emptyText={ORG_RESPONSIBLE_EMPTY}
                            triggerLabel={ORG_RESPONSIBLE_PICK}
                            disabled={disabled}
                        />
                    </div>
                    <AppointmentHandoverBlock
                        handover={destination.handover}
                        purpose={purpose}
                        trainerName={destination.trainerName}
                        disabled={disabled}
                    />
                </>
            )}
        </>
    );
};
