/**
 * SessionsPageToolbar.tsx — Filtros del listado de sesiones.
 * Contexto: recuentos de estado y búsqueda a la vista; tipo y fechas en hoja bajo lg.
 * Notas de mantenimiento: escritorio conserva la toolbar completa. Los recuentos no se ocultan.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import { Search } from "lucide-react";
import { FormCombobox, DatePickerButton, Input } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { MobileFilterSheet } from "@/components/ui/filters/MobileFilterSheet";
import {
    SESSIONS_PAGE_COPY,
    SESSIONS_PAGE_SEARCH_ICON,
    SESSIONS_PAGE_SEARCH_INPUT,
    SESSIONS_PAGE_SEARCH_WRAP,
    SESSIONS_PAGE_TOOLBAR,
    STATUS_FILTER_OPTIONS,
    sessionsPageFilterChipClass,
    sessionsPageFilterCountClass,
} from "./sessionsPagePresentation";

const SESSION_TYPE_FILTER_OPTIONS = [
    { value: "all", label: "Todos" },
    { value: "strength", label: "Fuerza" },
    { value: "cardio", label: "Cardio" },
    { value: "technique", label: "Técnica" },
    { value: "assessment", label: "Evaluación" },
];

export interface SessionsPageToolbarProps {
    statusFilter: string;
    statusCounts: Record<(typeof STATUS_FILTER_OPTIONS)[number]["value"], number>;
    typeFilter: string;
    dateFrom: string;
    dateTo: string;
    search: string;
    onStatusChange: (value: string) => void;
    onTypeChange: (value: string) => void;
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
    onSearchChange: (value: string) => void;
    onClearSecondary: () => void;
}

export const SessionsPageToolbar: React.FC<SessionsPageToolbarProps> = ({
    statusFilter,
    statusCounts,
    typeFilter,
    dateFrom,
    dateTo,
    search,
    onStatusChange,
    onTypeChange,
    onDateFromChange,
    onDateToChange,
    onSearchChange,
    onClearSecondary,
}) => {
    const secondaryCount =
        (typeFilter !== "all" ? 1 : 0) + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0);

    return (
        <div className={SESSIONS_PAGE_TOOLBAR}>
            <NexiaGlassAccentRim />
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por estado">
                {STATUS_FILTER_OPTIONS.map(({ value, label }) => {
                    const active = statusFilter === value;
                    return (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onStatusChange(value)}
                            className={sessionsPageFilterChipClass(active)}
                            aria-pressed={active}
                        >
                            <span>{label}</span>
                            <span className={sessionsPageFilterCountClass(active)}>{statusCounts[value]}</span>
                        </button>
                    );
                })}
            </div>
            <MobileFilterSheet
                activeCount={secondaryCount}
                onClear={secondaryCount > 0 ? onClearSecondary : undefined}
            >
                <div className="h-9 w-full min-w-0 sm:w-44 sm:min-w-[11rem]">
                    <FormCombobox
                        value={typeFilter}
                        onChange={onTypeChange}
                        options={SESSION_TYPE_FILTER_OPTIONS}
                        placeholder="Todos"
                        size="sm"
                        className="w-full"
                        ariaLabel="Filtrar por tipo de sesión"
                    />
                </div>
                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    <DatePickerButton
                        label="Desde"
                        value={dateFrom}
                        onChange={onDateFromChange}
                        aria-label="Desde"
                    />
                    <span className="text-sm text-muted-foreground">–</span>
                    <DatePickerButton
                        label="Hasta"
                        value={dateTo}
                        onChange={onDateToChange}
                        aria-label="Hasta"
                    />
                </div>
            </MobileFilterSheet>
            <div className={SESSIONS_PAGE_SEARCH_WRAP}>
                <Search className={SESSIONS_PAGE_SEARCH_ICON} aria-hidden />
                <Input
                    type="text"
                    size="sm"
                    placeholder={SESSIONS_PAGE_COPY.searchSessions}
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className={SESSIONS_PAGE_SEARCH_INPUT}
                    aria-label="Buscar sesión o cliente"
                />
            </div>
        </div>
    );
};
