/**
 * OrgReleaseClientModal.tsx — Confirmar que un cliente se queda sin entrenador.
 * Contexto: se abre desde la ficha. Dice qué pasa con su plan y con las citas que tiene por delante.
 * Notas de mantenimiento: no es una baja ni cancela nada, por eso el botón no es destructivo.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import type { OrgClientRelease } from "@/hooks/organization/useOrgClientRelease";
import { APPOINTMENTS_FAILED, APPOINTMENTS_READING, releasedBody, releasedTitle } from "./appointmentHandoverCopy";
import { ORG_PORTAL_META } from "./organizationPortalPresentation";
import { ORG_RELEASE_ACTION, releaseBody, releaseTitle } from "./orgTrainerPresentation";

interface OrgReleaseClientModalProps {
    release: OrgClientRelease;
    clientName: string;
    trainerName: string;
}

export const OrgReleaseClientModal: React.FC<OrgReleaseClientModalProps> = ({ release, clientName, trainerName }) => {
    const { ahead } = release;
    const count = ahead.items.length;
    const hasBody = release.error != null || ahead.reading || ahead.failed || count > 0;
    return (
        <NexiaPremiumConfirmModal
            isOpen={release.open}
            onClose={release.close}
            onConfirm={() => void release.confirm()}
            title={releaseTitle(clientName)}
            description={releaseBody(trainerName)}
            confirmLabel={ORG_RELEASE_ACTION}
            confirmVariant="primary"
            confirmDisabled={ahead.reading}
            isLoading={release.sending}
            bodyContent={
                hasBody ? (
                    <div className="flex flex-col gap-3">
                        {release.error != null ? <Alert variant="error" compact title={release.error} /> : null}
                        {ahead.reading ? (
                            <p className={ORG_PORTAL_META} role="status">
                                {APPOINTMENTS_READING}
                            </p>
                        ) : null}
                        {ahead.failed ? <Alert variant="warning" compact title={APPOINTMENTS_FAILED} /> : null}
                        {count > 0 ? (
                            <Alert
                                variant="warning"
                                compact
                                title={releasedTitle(count, 1)}
                                description={releasedBody(count, 1)}
                            />
                        ) : null}
                    </div>
                ) : undefined
            }
        />
    );
};
