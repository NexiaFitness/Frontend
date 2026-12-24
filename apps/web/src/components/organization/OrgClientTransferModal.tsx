/**
 * OrgClientTransferModal.tsx — Cambiar de centro a uno o varios clientes, o elegir dónde vuelve uno.
 * Contexto: si el entrenador no cubre el centro nuevo, se elige otro en el mismo paso.
 * Notas de mantenimiento: se monta solo mientras está abierto. Las reglas están en planTransfer y
 * el envío en useOrgClientTransfer.
 * @author Frontend Team
 * @since 9.1.0
 */

import React from "react";
import type { TransferPerson } from "@nexia/shared";
import { REACTIVATE_TITLE } from "@/components/clients/clientLeavePresentation";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { FormSelect } from "@/components/ui/forms";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import { useOrgClientTransfer, type OrgTransferKind } from "@/hooks/organization/useOrgClientTransfer";
import { AppointmentHandoverBlock } from "./AppointmentHandoverBlock";
import {
    ORG_REACTIVATE_CHOOSE,
    ORG_TRANSFER_GYM,
    ORG_TRANSFER_GYM_PICK,
    ORG_TRANSFER_LOADING,
    ORG_TRANSFER_TITLE,
    ORG_TRANSFER_TRAINER,
    ORG_TRANSFER_TRAINER_PICK,
    ORG_TRANSFER_UNCHANGED,
    needTrainerGroup,
    nobodyWorksThere,
    originLabel,
    sameGroup,
    transferTitle,
    type TransferGroup,
} from "./orgClientTransferCopy";
import { ORG_INVITE_CANCEL, ORG_PORTAL_META } from "./organizationPortalPresentation";

const FORM_ID = "org-client-transfer-form";
const GROUP = "flex flex-col gap-2 border-t border-border/60 pt-4";

interface OrgClientTransferModalProps {
    kind?: OrgTransferKind;
    people: TransferPerson[];
    onClose: () => void;
    /** Tras guardar. Sin él, se cierra. */
    onDone?: () => void;
}

export const OrgClientTransferModal: React.FC<OrgClientTransferModalProps> = ({
    kind = "transfer",
    people,
    onClose,
    onDone = onClose,
}) => {
    const transfer = useOrgClientTransfer({ kind, people, onDone });
    const { plan, gymName, sending } = transfer;
    const action = kind === "reactivate" ? REACTIVATE_TITLE : ORG_TRANSFER_TITLE;
    const need = plan == null ? null : needTrainerGroup(plan, gymName);
    const same = plan == null ? null : sameGroup(plan, gymName);

    return (
        <NexiaPremiumModal
            isOpen
            onClose={onClose}
            isLoading={sending}
            title={transferTitle(action, people)}
            description={originLabel(transfer.originName, kind === "reactivate")}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="submit" form={FORM_ID} disabled={!transfer.ready} isLoading={sending}>
                        {action}
                    </Button>
                </div>
            }
        >
            <form
                id={FORM_ID}
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    void transfer.submit();
                }}
            >
                {transfer.error != null ? <Alert variant="error" title={transfer.error} compact /> : null}
                {kind === "reactivate" ? <p className={ORG_PORTAL_META}>{ORG_REACTIVATE_CHOOSE}</p> : null}
                <FormSelect
                    label={ORG_TRANSFER_GYM}
                    placeholder={ORG_TRANSFER_GYM_PICK}
                    options={transfer.gyms}
                    value={transfer.gymId == null ? "" : String(transfer.gymId)}
                    onChange={(event) => transfer.chooseGym(event.target.value)}
                    disabled={sending}
                />
                {transfer.reading ? (
                    <p className={ORG_PORTAL_META} role="status">
                        {ORG_TRANSFER_LOADING}
                    </p>
                ) : null}
                {need != null ? (
                    <Group group={need}>
                        {transfer.trainers.length === 0 ? (
                            <Alert variant="warning" title={nobodyWorksThere(gymName)} compact />
                        ) : (
                            <FormSelect
                                aria-label={ORG_TRANSFER_TRAINER}
                                placeholder={ORG_TRANSFER_TRAINER_PICK}
                                options={transfer.trainers}
                                value={transfer.trainerId == null ? "" : String(transfer.trainerId)}
                                onChange={(event) => transfer.chooseTrainer(event.target.value)}
                                disabled={sending}
                            />
                        )}
                    </Group>
                ) : null}
                <AppointmentHandoverBlock
                    handover={transfer.handover}
                    purpose={kind === "reactivate" ? "volver a dar de alta" : "cambiar de centro"}
                    trainerName={transfer.handoverName}
                    disabled={sending}
                />
                {same != null ? <Group group={same} /> : null}
                {plan != null ? <p className={ORG_PORTAL_META}>{ORG_TRANSFER_UNCHANGED}</p> : null}
            </form>
        </NexiaPremiumModal>
    );
};

function Group({ group, children }: { group: TransferGroup; children?: React.ReactNode }) {
    return (
        <section className={GROUP}>
            <h3 className="text-sm font-medium text-foreground">{group.title}</h3>
            {group.lines.map((line) => (
                <p key={line} className={ORG_PORTAL_META}>
                    {line}
                </p>
            ))}
            {children}
        </section>
    );
}
