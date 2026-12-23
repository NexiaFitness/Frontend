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
import { Checkbox } from "@/components/ui/forms";
import type { ClientDestination } from "@/hooks/organization/useClientDestination";
import { AppointmentHandoverBlock } from "./AppointmentHandoverBlock";
import { OrgTrainerPickerField } from "./OrgTrainerPickerField";
import { APPOINTMENTS_FAILED, releasedBody, releasedTitle, type HandoverPurpose } from "./appointmentHandoverCopy";
import { orgDestinationPrompt, orgReleaseLabel } from "./organizationPortalPresentation";
import { ORG_TRAINER_CLIENT_GOES_TO } from "./orgTrainerPresentation";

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
                label={orgReleaseLabel(clientCount)}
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
                    <OrgTrainerPickerField
                        legend={ORG_TRAINER_CLIENT_GOES_TO}
                        options={options}
                        unavailable={unavailable}
                        trainerId={destination.trainerId}
                        prompt={orgDestinationPrompt(clientCount)}
                        disabled={disabled}
                        onChoose={destination.chooseTrainer}
                    />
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
