/**
 * AppointmentHandoverBlock.tsx — Las citas que pasan al nuevo entrenador, dentro del modal que guarda.
 * Contexto: primero las que coinciden con otra, luego las que cambian y al final las que pasan
 * igual. Todo se resuelve en la fila: no se abre un segundo modal.
 * Notas de mantenimiento: al resolver una cita su fila cambia de grupo; el foco va al título del
 * primer grupo para no perderse. Sin citas no pinta nada.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useRef, useState } from "react";
import { appointmentKey, type FutureAppointment } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import type { AppointmentHandover } from "@/hooks/organization/useAppointmentHandover";
import { AppointmentHourEditor } from "./AppointmentHourEditor";
import { AppointmentRow } from "./AppointmentRow";
import {
    APPOINTMENTS_FAILED,
    APPOINTMENTS_READING,
    APPOINTMENTS_RETRY,
    APPOINTMENT_CANCEL,
    APPOINTMENT_CHANGE_HOUR,
    APPOINTMENT_UNDO,
    changeLabel,
    changedTitle,
    clashLabel,
    clashingNotice,
    clashingTitle,
    passingTitle,
    showAllLabel,
    stillClashingLabel,
    whenLabel,
    type HandoverPurpose,
} from "./appointmentHandoverCopy";
import {
    APPOINTMENTS_SHOWN,
    APPOINTMENT_DETAIL,
    APPOINTMENT_GROUP,
    APPOINTMENT_GROUP_TITLE,
    APPOINTMENT_LIST,
} from "./appointmentHandoverPresentation";

interface AppointmentHandoverBlockProps {
    handover: AppointmentHandover;
    purpose: HandoverPurpose;
    /** Sin nombre, las citas vuelven a la agenda de quien lo está haciendo. */
    trainerName: string | null;
    disabled?: boolean;
}

export const AppointmentHandoverBlock: React.FC<AppointmentHandoverBlockProps> = ({
    handover,
    purpose,
    trainerName,
    disabled = false,
}) => {
    const [editing, setEditing] = useState<string | null>(null);
    const [showAll, setShowAll] = useState(false);
    const firstTitle = useRef<HTMLHeadingElement>(null);
    const { clashing, changed, passing } = handover.groups;
    const all = [...clashing, ...changed, ...passing];
    const withName = new Set(all.map((item) => item.client_id)).size > 1;
    const busy = disabled || handover.checkingKey != null;

    if (handover.reading) {
        return (
            <p className={APPOINTMENT_DETAIL} role="status">
                {APPOINTMENTS_READING}
            </p>
        );
    }
    if (handover.failed) {
        return (
            <Alert
                variant="error"
                compact
                title={APPOINTMENTS_FAILED}
                action={
                    <Button type="button" variant="ghost-primary" onClick={handover.refresh}>
                        {APPOINTMENTS_RETRY}
                    </Button>
                }
            />
        );
    }
    if (all.length === 0) return null;

    const settle = async (done: Promise<boolean>) => {
        if (!(await done)) return;
        setEditing(null);
        requestAnimationFrame(() => firstTitle.current?.focus());
    };
    const errorOf = (item: FutureAppointment): string | null => {
        const failed = handover.rowError;
        if (failed?.key !== appointmentKey(item)) return null;
        return failed.clash == null ? failed.message : stillClashingLabel(failed.clash, trainerName);
    };
    const shown = showAll ? passing : passing.slice(0, APPOINTMENTS_SHOWN);

    return (
        <>
            {clashing.length > 0 ? (
                <section className={APPOINTMENT_GROUP}>
                    <h3 ref={firstTitle} tabIndex={-1} className={APPOINTMENT_GROUP_TITLE}>
                        {clashingTitle(clashing.length, trainerName)}
                    </h3>
                    <Alert variant="warning" compact title={clashingNotice(clashing.length, purpose)} />
                    <ul className={APPOINTMENT_LIST}>
                        {clashing.map((item) => {
                            const key = appointmentKey(item);
                            const open = editing === key;
                            return (
                                <AppointmentRow
                                    key={key}
                                    item={item}
                                    withName={withName}
                                    change={item.action === "move" ? changeLabel(item, purpose) : null}
                                    clash={
                                        item.clash == null || errorOf(item) != null
                                            ? null
                                            : clashLabel(item.clash, trainerName)
                                    }
                                    error={errorOf(item)}
                                    actions={
                                        open ? null : (
                                            <>
                                                <Button
                                                    type="button"
                                                    variant="ghost-primary"
                                                    aria-label={`${APPOINTMENT_CHANGE_HOUR}: ${whenLabel(item)}`}
                                                    onClick={() => {
                                                        handover.clearRowError();
                                                        setEditing(key);
                                                    }}
                                                    disabled={busy}
                                                >
                                                    {APPOINTMENT_CHANGE_HOUR}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost-primary"
                                                    aria-label={`${APPOINTMENT_CANCEL}: ${whenLabel(item)}`}
                                                    onClick={() => void settle(handover.cancel(item))}
                                                    disabled={busy}
                                                    isLoading={handover.checkingKey === key}
                                                >
                                                    {APPOINTMENT_CANCEL}
                                                </Button>
                                            </>
                                        )
                                    }
                                >
                                    {open ? (
                                        <AppointmentHourEditor
                                            item={item}
                                            checking={busy}
                                            onBack={() => {
                                                handover.clearRowError();
                                                setEditing(null);
                                            }}
                                            onUse={(day, start) => void settle(handover.move(item, day, start))}
                                        />
                                    ) : null}
                                </AppointmentRow>
                            );
                        })}
                    </ul>
                </section>
            ) : null}
            {changed.length > 0 ? (
                <section className={APPOINTMENT_GROUP}>
                    <h3
                        ref={clashing.length === 0 ? firstTitle : undefined}
                        tabIndex={-1}
                        className={APPOINTMENT_GROUP_TITLE}
                    >
                        {changedTitle(changed.length)}
                    </h3>
                    <ul className={APPOINTMENT_LIST}>
                        {changed.map((item) => (
                            <AppointmentRow
                                key={appointmentKey(item)}
                                item={item}
                                withName={withName}
                                change={changeLabel(item, purpose)}
                                error={errorOf(item)}
                                actions={
                                    <Button
                                        type="button"
                                        variant="ghost-primary"
                                        aria-label={`${APPOINTMENT_UNDO}: ${whenLabel(item)}`}
                                        onClick={() => void settle(handover.undo(item))}
                                        disabled={busy}
                                        isLoading={handover.checkingKey === appointmentKey(item)}
                                    >
                                        {APPOINTMENT_UNDO}
                                    </Button>
                                }
                            />
                        ))}
                    </ul>
                </section>
            ) : null}
            {passing.length > 0 ? (
                <section className={APPOINTMENT_GROUP}>
                    <h3 className={APPOINTMENT_GROUP_TITLE}>{passingTitle(passing.length, trainerName)}</h3>
                    <ul className={APPOINTMENT_LIST}>
                        {shown.map((item) => (
                            <AppointmentRow key={appointmentKey(item)} item={item} withName={withName} />
                        ))}
                    </ul>
                    {shown.length < passing.length ? (
                        <div className="-ml-3">
                            <Button type="button" variant="ghost-primary" onClick={() => setShowAll(true)}>
                                {showAllLabel(passing.length)}
                            </Button>
                        </div>
                    ) : null}
                </section>
            ) : null}
        </>
    );
};
