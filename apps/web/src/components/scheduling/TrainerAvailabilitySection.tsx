/**
 * TrainerAvailabilitySection.tsx — Horario de trabajo del entrenador en la agenda.
 * Contexto: de este horario salen las horas libres de una cita.
 * Notas de mantenimiento: si algo no se guarda, se dice aquí; nunca solo en la consola.
 * @author Frontend Team
 * @since 9.3.0
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/buttons";
import { Input, FormCombobox, FormField, Checkbox } from "@/components/ui/forms";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NexiaSkeletonLine } from "@/components/ui/skeleton";
import { getMutationErrorMessage } from "@nexia/shared";
import {
    useGetTrainerAvailabilityQuery,
    useCreateTrainerAvailabilityMutation,
    useUpdateTrainerAvailabilityMutation,
    useDeleteTrainerAvailabilityMutation,
} from "@nexia/shared/api/schedulingApi";
import {
    APPOINTMENT_END_BEFORE_START,
    appointmentMinutes,
} from "@nexia/shared/utils/scheduling/appointmentTimes";
import type { TrainerAvailabilityOut } from "@nexia/shared/types/scheduling";
import {
    TRAINER_AGENDA_CARD,
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_EMPTY_COPY,
    TRAINER_AGENDA_ERROR,
    TRAINER_AGENDA_FORM,
    TRAINER_AGENDA_FORM_ACTIONS,
    TRAINER_AGENDA_FORM_TIMES,
    TRAINER_AGENDA_LOADING_STACK,
    TRAINER_AGENDA_SECTION_LABEL,
    TRAINER_AGENDA_SKELETON_LINE_NARROW,
    TRAINER_AGENDA_SKELETON_LINE_WIDE,
    TRAINER_AGENDA_SLOT,
    TRAINER_AGENDA_SLOT_ACTIONS,
    TRAINER_AGENDA_SLOT_DATE,
    TRAINER_AGENDA_SLOT_DAY,
    TRAINER_AGENDA_SLOT_LIST,
    TRAINER_AGENDA_SLOT_TIME,
    TRAINER_AGENDA_TOUCH,
    TRAINER_AGENDA_WIDE,
} from "./trainerAgendaPresentation";

const FORM_VARIANT = "premium" as const;

const DAY_NAMES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;

const DAY_OPTIONS = DAY_NAMES.map((name, idx) => ({
    value: idx.toString(),
    label: name,
}));

interface TrainerAvailabilitySectionProps {
    trainerId: number;
}

export const TrainerAvailabilitySection: React.FC<TrainerAvailabilitySectionProps> = ({ trainerId }) => {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);

    const { data: slots = [], isLoading } = useGetTrainerAvailabilityQuery(
        { trainer_id: trainerId, skip: 0, limit: 100 },
        { skip: trainerId <= 0 },
    );

    const [createSlot, { isLoading: isCreating }] = useCreateTrainerAvailabilityMutation();
    const [updateSlot, { isLoading: isUpdating }] = useUpdateTrainerAvailabilityMutation();
    const [deleteSlot, { isLoading: isDeleting }] = useDeleteTrainerAvailabilityMutation();

    const activeSlots = slots.filter((s) => s.is_active);

    const edit = (id: number | null) => {
        setSaveError(null);
        setEditingId(id);
    };

    const add = (open: boolean) => {
        setSaveError(null);
        setShowAddForm(open);
    };

    const endsAfterStart = ({ start_time, end_time }: AddSlotFormValues) => {
        const ok = appointmentMinutes(start_time, end_time) > 0;
        setSaveError(ok ? null : APPOINTMENT_END_BEFORE_START);
        return ok;
    };

    const handleCreate = async (values: AddSlotFormValues) => {
        if (!endsAfterStart(values)) return;
        try {
            await createSlot({
                trainer_id: trainerId,
                day_of_week: values.day_of_week,
                start_time: values.start_time,
                end_time: values.end_time,
                is_recurring: values.is_recurring,
            }).unwrap();
            setShowAddForm(false);
        } catch (err) {
            setSaveError(getMutationErrorMessage(err));
        }
    };

    const handleUpdate = async (id: number, values: AddSlotFormValues) => {
        if (!endsAfterStart(values)) return;
        try {
            await updateSlot({ availabilityId: id, data: values }).unwrap();
            setEditingId(null);
        } catch (err) {
            setSaveError(getMutationErrorMessage(err));
        }
    };

    const handleDelete = async (id: number) => {
        setSaveError(null);
        try {
            await deleteSlot(id).unwrap();
        } catch (err) {
            setSaveError(getMutationErrorMessage(err));
        }
        setDeleteConfirmId(null);
    };

    return (
        <section className={TRAINER_AGENDA_CARD} aria-label={TRAINER_AGENDA_COPY.availability}>
            <NexiaGlassAccentRim />
            <h2 className={TRAINER_AGENDA_SECTION_LABEL}>{TRAINER_AGENDA_COPY.availability}</h2>

            {isLoading ? (
                <div role="status" aria-label={TRAINER_AGENDA_COPY.availabilityLoading} className={TRAINER_AGENDA_LOADING_STACK}>
                    <NexiaSkeletonLine className={TRAINER_AGENDA_SKELETON_LINE_WIDE} />
                    <NexiaSkeletonLine className={TRAINER_AGENDA_SKELETON_LINE_NARROW} />
                </div>
            ) : (
                <>
                    <div className={TRAINER_AGENDA_SLOT_LIST}>
                        {activeSlots.length === 0 ? (
                            <p className={TRAINER_AGENDA_EMPTY_COPY}>{TRAINER_AGENDA_COPY.availabilityEmpty}</p>
                        ) : (
                            activeSlots.map((slot) => (
                                <AvailabilitySlotCard
                                    key={slot.id}
                                    slot={slot}
                                    isEditing={editingId === slot.id}
                                    onStartEdit={() => edit(slot.id)}
                                    onCancelEdit={() => edit(null)}
                                    onSave={(values) => handleUpdate(slot.id, values)}
                                    onDeleteClick={() => setDeleteConfirmId(slot.id)}
                                    isSaving={isUpdating}
                                />
                            ))
                        )}
                    </div>

                    {saveError ? (
                        <Alert variant="error" className={TRAINER_AGENDA_ERROR}>
                            {saveError}
                        </Alert>
                    ) : null}

                    {showAddForm ? (
                        <AddSlotForm onCancel={() => add(false)} onSubmit={handleCreate} isLoading={isCreating} />
                    ) : (
                        <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => add(true)}
                            className={TRAINER_AGENDA_WIDE}
                        >
                            {TRAINER_AGENDA_COPY.addSlot}
                        </Button>
                    )}
                </>
            )}

            {deleteConfirmId ? (
                <NexiaPremiumConfirmModal
                    isOpen
                    onClose={() => setDeleteConfirmId(null)}
                    onConfirm={() => {
                        if (deleteConfirmId) handleDelete(deleteConfirmId);
                    }}
                    isLoading={isDeleting}
                    title={TRAINER_AGENDA_COPY.deleteSlotTitle}
                    description={TRAINER_AGENDA_COPY.deleteSlotBody}
                    confirmLabel={TRAINER_AGENDA_COPY.remove}
                />
            ) : null}
        </section>
    );
};

interface AvailabilitySlotCardProps {
    slot: TrainerAvailabilityOut;
    isEditing: boolean;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSave: (values: {
        day_of_week: number;
        start_time: string;
        end_time: string;
        is_recurring: boolean;
    }) => void;
    onDeleteClick: () => void;
    isSaving: boolean;
}

const AvailabilitySlotCard: React.FC<AvailabilitySlotCardProps> = ({
    slot,
    isEditing,
    onStartEdit,
    onCancelEdit,
    onSave,
    onDeleteClick,
    isSaving,
}) => {
    const [dayOfWeek, setDayOfWeek] = useState(slot.day_of_week);
    const [startTime, setStartTime] = useState(slot.start_time);
    const [endTime, setEndTime] = useState(slot.end_time);
    const [isRecurring, setIsRecurring] = useState(slot.is_recurring);

    const dayName = DAY_NAMES[slot.day_of_week] ?? "?";

    if (isEditing) {
        return (
            <div className={TRAINER_AGENDA_FORM}>
                <FormField label={TRAINER_AGENDA_COPY.day} variant={FORM_VARIANT}>
                    <FormCombobox
                        size="sm"
                        variant={FORM_VARIANT}
                        value={dayOfWeek.toString()}
                        onChange={(next) => setDayOfWeek(parseInt(next, 10))}
                        options={DAY_OPTIONS}
                        ariaLabel={TRAINER_AGENDA_COPY.day}
                    />
                </FormField>
                <div className={TRAINER_AGENDA_FORM_TIMES}>
                    <Input
                        variant={FORM_VARIANT}
                        label={TRAINER_AGENDA_COPY.from}
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        size="sm"
                    />
                    <Input
                        variant={FORM_VARIANT}
                        label={TRAINER_AGENDA_COPY.until}
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        size="sm"
                    />
                </div>
                <Checkbox
                    label={TRAINER_AGENDA_COPY.repeats}
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                />
                <div className={TRAINER_AGENDA_FORM_ACTIONS}>
                    <Button variant="ghost-primary" size="sm" className={TRAINER_AGENDA_TOUCH} onClick={onCancelEdit} disabled={isSaving}>
                        {TRAINER_AGENDA_COPY.cancel}
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        className={TRAINER_AGENDA_TOUCH}
                        onClick={() =>
                            onSave({
                                day_of_week: dayOfWeek,
                                start_time: startTime,
                                end_time: endTime,
                                is_recurring: isRecurring,
                            })
                        }
                        isLoading={isSaving}
                        disabled={isSaving}
                    >
                        {TRAINER_AGENDA_COPY.save}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className={TRAINER_AGENDA_SLOT}>
            <div>
                <span className={TRAINER_AGENDA_SLOT_DAY}>{dayName}</span>
                <span className={TRAINER_AGENDA_SLOT_TIME}>
                    {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                </span>
                {slot.specific_date && !slot.is_recurring ? (
                    <span className={TRAINER_AGENDA_SLOT_DATE}>{slot.specific_date}</span>
                ) : null}
            </div>
            <div className={TRAINER_AGENDA_SLOT_ACTIONS}>
                <Button variant="ghost-primary" size="sm" className={TRAINER_AGENDA_TOUCH} onClick={onStartEdit}>
                    {TRAINER_AGENDA_COPY.edit}
                </Button>
                <Button variant="outline-destructive" size="sm" className={TRAINER_AGENDA_TOUCH} onClick={onDeleteClick}>
                    {TRAINER_AGENDA_COPY.remove}
                </Button>
            </div>
        </div>
    );
};

interface AddSlotFormValues {
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_recurring: boolean;
}

interface AddSlotFormProps {
    onCancel: () => void;
    onSubmit: (values: AddSlotFormValues) => void;
    isLoading: boolean;
}

const AddSlotForm: React.FC<AddSlotFormProps> = ({ onCancel, onSubmit, isLoading }) => {
    const [dayOfWeek, setDayOfWeek] = useState(0);
    const [startTime, setStartTime] = useState("09:00");
    const [endTime, setEndTime] = useState("13:00");
    const [isRecurring, setIsRecurring] = useState(true);

    return (
        <div className={TRAINER_AGENDA_FORM}>
            <FormField label={TRAINER_AGENDA_COPY.day} variant={FORM_VARIANT}>
                <FormCombobox
                    size="sm"
                    variant={FORM_VARIANT}
                    value={dayOfWeek.toString()}
                    onChange={(next) => setDayOfWeek(parseInt(next, 10))}
                    options={DAY_OPTIONS}
                    ariaLabel={TRAINER_AGENDA_COPY.day}
                />
            </FormField>
            <div className={TRAINER_AGENDA_FORM_TIMES}>
                <Input
                    variant={FORM_VARIANT}
                    label={TRAINER_AGENDA_COPY.from}
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    size="sm"
                />
                <Input
                    variant={FORM_VARIANT}
                    label={TRAINER_AGENDA_COPY.until}
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    size="sm"
                />
            </div>
            <Checkbox
                label={TRAINER_AGENDA_COPY.repeats}
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
            />
            <div className={TRAINER_AGENDA_FORM_ACTIONS}>
                <Button variant="ghost-primary" size="sm" className={TRAINER_AGENDA_TOUCH} onClick={onCancel} disabled={isLoading}>
                    {TRAINER_AGENDA_COPY.cancel}
                </Button>
                <Button
                    variant="primary"
                    size="sm"
                    className={TRAINER_AGENDA_TOUCH}
                    onClick={() =>
                        onSubmit({
                            day_of_week: dayOfWeek,
                            start_time: startTime,
                            end_time: endTime,
                            is_recurring: isRecurring,
                        })
                    }
                    isLoading={isLoading}
                    disabled={isLoading}
                >
                    {TRAINER_AGENDA_COPY.add}
                </Button>
            </div>
        </div>
    );
};
