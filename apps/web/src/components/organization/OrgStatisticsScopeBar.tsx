/**
 * OrgStatisticsScopeBar.tsx — Centro y entrenador en la misma franja que el rango (diseño 05).
 * Los filtros acotan KPIs y gráficos; no ocultan las tablas comparativas de equipo.
 */

import { NexiaFilterBar } from "@/components/ui/filters/NexiaFilterBar";
import {
    ORG_CENTER_FILTER_ALL,
    ORG_COLUMN_SITE,
    ORG_TRAINER_FILTER_ALL,
    ORG_TRAINER_FILTER_LABEL,
} from "./organizationPortalPresentation";

export function OrgStatisticsScopeBar({
    showCenter,
    gyms,
    centerId,
    onCenterChange,
    trainers,
    trainerId,
    onTrainerChange,
    onClear,
}: {
    showCenter: boolean;
    gyms: { id: number; name: string }[];
    centerId: string;
    onCenterChange: (value: string) => void;
    trainers: { value: string; label: string }[];
    trainerId: string;
    onTrainerChange: (value: string) => void;
    onClear?: () => void;
}) {
    if (!showCenter && trainers.length === 0) return null;
    const filtersActive = centerId !== "" || trainerId !== "";
    return (
        <NexiaFilterBar
            onClear={filtersActive ? onClear : undefined}
            selects={[
                ...(showCenter
                    ? [
                          {
                              id: "org-stats-center",
                              label: ORG_COLUMN_SITE,
                              value: centerId,
                              onChange: onCenterChange,
                              options: [
                                  { value: "", label: ORG_CENTER_FILTER_ALL },
                                  ...gyms.map((gym) => ({ value: String(gym.id), label: gym.name })),
                              ],
                          },
                      ]
                    : []),
                {
                    id: "org-stats-trainer",
                    label: ORG_TRAINER_FILTER_LABEL,
                    value: trainerId,
                    onChange: onTrainerChange,
                    options: [{ value: "", label: ORG_TRAINER_FILTER_ALL }, ...trainers],
                },
            ]}
        />
    );
}