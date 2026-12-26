/**
 * AppointmentWhenSection.tsx — Día, duración y hora de una cita, y si esa hora está libre.
 * Contexto: Nueva y Editar cita. Las horas libres se tocan; «Otra hora» admite cualquiera.
 * Notas de mantenimiento: «Otra hora» se abre sola cuando no hay horas que ofrecer o la elegida no
 * está entre ellas. El motivo de que no haya horas lo da useTrainerFreeHours.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useId, useState } from "react";
import type { AppointmentFormState } from "@nexia/shared/hooks/scheduling/useAppointmentForm";
import { appointmentClashText } from "@nexia/shared/utils/scheduling/appointmentClash";
import { splitFreeHours } from "@nexia/shared/utils/scheduling/appointmentTimes";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { DatePickerButton, FormField, Input, TimePickerButton } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { AppointmentFieldError } from "./AppointmentFieldError";
import {
    APPOINTMENT_CARD,
    APPOINTMENT_CARD_TITLE,
    APPOINTMENT_COPY,
    APPOINTMENT_DURATIONS,
    APPOINTMENT_DURATION_CHOICES,
    APPOINTMENT_FREE,
    APPOINTMENT_HOURS,
    APPOINTMENT_MUTED,
    APPOINTMENT_OTHER,
    APPOINTMENT_TIME_PICKER,
    APPOINTMENT_TOUCH_CONTROL,
    APPOINTMENT_TOUCH_INPUT,
    appointmentChoiceClass,
    appointmentFreeText,
} from "./appointmentFormPresentation";

interface ChoiceProps {
    isChosen: boolean;
    onChoose: () => void;
    label?: string;
    children: React.ReactNode;
}

const Choice: React.FC<ChoiceProps> = ({ isChosen, onChoose, label, children }) => (
    <Button
        type="button"
        variant="outline"
        size="sm"
        aria-pressed={isChosen}
        aria-label={label}
        className={appointmentChoiceClass(isChosen)}
        onClick={onChoose}
    >
        {children}
    </Button>
);

const DurationField: React.FC<{ form: AppointmentFormState }> = ({ form }) => {
    const inputId = useId();
    const { minutes } = form.draft;
    const isListed = APPOINTMENT_DURATION_CHOICES.some((choice) => choice === minutes);
    const [isOtherOpen, setIsOtherOpen] = useState(!isListed);
    return (
        <FormField label="Duración en minutos" required variant="premium">
            <div role="group" aria-label="Duración en minutos" className={APPOINTMENT_DURATIONS}>
                {APPOINTMENT_DURATION_CHOICES.map((choice) => (
                    <Choice
                        key={choice}
                        label={`${choice} minutos`}
                        isChosen={!isOtherOpen && minutes === choice}
                        onChoose={() => {
                            setIsOtherOpen(false);
                            form.change({ minutes: choice });
                        }}
                    >
                        {choice}
                    </Choice>
                ))}
                <Choice label="Otra duración" isChosen={isOtherOpen} onChoose={() => setIsOtherOpen(true)}>
                    Otra
                </Choice>
            </div>
            {isOtherOpen ? (
                <div className={APPOINTMENT_OTHER}>
                    <Input
                        id={inputId}
                        type="number"
                        size="sm"
                        variant="premium"
                        min={5}
                        step={5}
                        aria-label="Minutos que dura"
                        className={APPOINTMENT_TOUCH_INPUT}
                        value={minutes || ""}
                        onChange={(event) =>
                            form.change({ minutes: Math.max(0, Math.trunc(Number(event.target.value)) || 0) })
                        }
                    />
                </div>
            ) : null}
            <AppointmentFieldError text={form.errors.minutes} />
        </FormField>
    );
};

const HourField: React.FC<{ form: AppointmentFormState }> = ({ form }) => {
    const { draft, freeHours, canReadAgenda } = form;
    const [isOtherAsked, setIsOtherAsked] = useState(false);
    const { slots, notice, isLoading } = freeHours;
    const isOffered = slots.some((slot) => slot.start_time === draft.startTime);
    const isOtherOpen =
        !canReadAgenda || notice != null || isOtherAsked || (!isLoading && draft.startTime !== "" && !isOffered);
    const { morning, afternoon } = splitFreeHours(slots);
    const hasOffer = canReadAgenda && !isLoading && notice == null;
    const choose = (startTime: string) => {
        setIsOtherAsked(false);
        form.change({ startTime });
    };
    const parts = [
        { label: "Horas libres por la mañana", hours: morning },
        { label: "Horas libres por la tarde", hours: afternoon },
    ].filter(({ hours }) => hours.length > 0);

    return (
        <>
            {canReadAgenda ? null : <p className={APPOINTMENT_MUTED}>{APPOINTMENT_COPY.otherAgenda}</p>}
            {isLoading ? (
                <p role="status" className={APPOINTMENT_MUTED}>
                    {APPOINTMENT_COPY.hoursLoading}
                </p>
            ) : null}
            {notice ? (
                <p role="status" className={APPOINTMENT_MUTED}>
                    {notice}
                </p>
            ) : null}
            {hasOffer
                ? parts.map(({ label, hours }) => (
                      <FormField key={label} label={label} variant="premium">
                          <div role="group" aria-label={label} className={APPOINTMENT_HOURS}>
                              {hours.map(({ start_time }) => (
                                  <Choice
                                      key={start_time}
                                      isChosen={start_time === draft.startTime}
                                      onChoose={() => choose(start_time)}
                                  >
                                      {start_time}
                                  </Choice>
                              ))}
                          </div>
                      </FormField>
                  ))
                : null}
            {isOtherOpen ? (
                <FormField label={hasOffer ? "Otra hora" : "Hora de inicio"} required variant="premium">
                    <TimePickerButton
                        label="Elige la hora"
                        aria-label="Hora de inicio"
                        value={draft.startTime}
                        onChange={(startTime) => form.change({ startTime })}
                        className={APPOINTMENT_TIME_PICKER}
                    />
                </FormField>
            ) : hasOffer ? (
                <Button type="button" variant="ghost-primary" size="sm" className={APPOINTMENT_TOUCH_INPUT} onClick={() => setIsOtherAsked(true)}>
                    Otra hora
                </Button>
            ) : null}
            <AppointmentFieldError text={form.errors.startTime} />
        </>
    );
};

/** De la hora que ya tenía la cita solo se habla si choca. */
const HourCheck: React.FC<{ form: AppointmentFormState }> = ({ form }) => {
    const { clash, draft, endTime, isMoved, saveBlock } = form;
    if (saveBlock === "notYet") return <Alert variant="warning">{APPOINTMENT_COPY.doneAhead}</Alert>;
    if (clash.state === "taken") return <Alert variant="warning">{appointmentClashText(clash.clashes)}</Alert>;
    if (clash.state === "idle" || !isMoved) return null;
    if (clash.state === "failed") {
        return (
            <Alert
                variant="warning"
                action={
                    <Button type="button" variant="ghost-primary" size="sm" onClick={clash.retry}>
                        Reintentar
                    </Button>
                }
            >
                {APPOINTMENT_COPY.checkFailed}
            </Alert>
        );
    }
    return (
        <p role="status" className={clash.state === "free" ? APPOINTMENT_FREE : APPOINTMENT_MUTED}>
            {clash.state === "free" ? appointmentFreeText(draft, endTime) : APPOINTMENT_COPY.checking}
        </p>
    );
};

export const AppointmentWhenSection: React.FC<{ form: AppointmentFormState }> = ({ form }) => (
    <section className={APPOINTMENT_CARD} aria-label={APPOINTMENT_COPY.when}>
        <NexiaGlassAccentRim />
        <h2 className={APPOINTMENT_CARD_TITLE}>{APPOINTMENT_COPY.when}</h2>
        <FormField label="Día" required variant="premium" className={APPOINTMENT_TOUCH_CONTROL}>
            <DatePickerButton
                label="Elige el día"
                aria-label="Día de la cita"
                variant="form"
                controlVariant="premium"
                value={form.draft.date}
                onChange={(date) => form.change({ date })}
            />
            <AppointmentFieldError text={form.errors.date} />
        </FormField>
        <DurationField form={form} />
        <HourField form={form} />
        <HourCheck form={form} />
    </section>
);
